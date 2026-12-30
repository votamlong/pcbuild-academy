const VALID_LEVELS = new Set(['basic-parts', 'cpu-board', 'psu-gpu', 'build-match', 'bios-debug']);

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function toBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function toHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hashPassword(password, saltHex) {
  const salt = saltHex || toHex(crypto.getRandomValues(new Uint8Array(16)));
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits'],
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: textEncoder.encode(salt),
      iterations: 60000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );
  const hashHex = toHex(new Uint8Array(derivedBits));
  return `${salt}:${hashHex}`;
}

async function verifyPassword(password, storedHash) {
  const parts = String(storedHash || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const computed = await hashPassword(password, salt);
  return computed === `${salt}:${expectedHex}`;
}

async function getJwtKey(secret) {
  return crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

async function signJwt(payload, env) {
  const secret = env.JWT_SECRET || 'pcbuild-academy-secret-2026';
  const header = toBase64Url(textEncoder.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const body = toBase64Url(
    textEncoder.encode(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 14 })),
  );
  const data = `${header}.${body}`;
  const key = await getJwtKey(secret);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, textEncoder.encode(data)));
  return `${data}.${toBase64Url(sig)}`;
}

async function verifyJwt(token, env) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const secret = env.JWT_SECRET || 'pcbuild-academy-secret-2026';
    const key = await getJwtKey(secret);
    const ok = await crypto.subtle.verify('HMAC', key, fromBase64Url(sig), textEncoder.encode(`${header}.${body}`));
    if (!ok) return null;
    const parsed = JSON.parse(textDecoder.decode(fromBase64Url(body)));
    if (parsed.exp && parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

let schemaReadyPromise = null;

async function ensureSchemaAndSeed(db) {
  if (!db) return;
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await db
        .prepare(
          `CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            full_name TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'student',
            target_level TEXT NOT NULL DEFAULT 'basic-parts',
            xp INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
          )`,
        )
        .run();

      await db
        .prepare(
          `CREATE TABLE IF NOT EXISTS lesson_progress (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            lesson_id TEXT NOT NULL,
            quiz_score INTEGER NOT NULL DEFAULT 0,
            quiz_total INTEGER NOT NULL DEFAULT 3,
            completed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, lesson_id)
          )`,
        )
        .run();

      await db
        .prepare(
          `CREATE TABLE IF NOT EXISTS lab_progress (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            lab_id TEXT NOT NULL,
            completed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, lab_id)
          )`,
        )
        .run();

      const existing = await db.prepare('SELECT COUNT(*) AS cnt FROM users').first();
      if (Number(existing?.cnt || 0) === 0) {
        const defaultPass = await hashPassword('123456');
        const seeds = [
          ['giaovien', defaultPass, 'Thầy Lê Hoàng Minh (Giáo viên Phần cứng)', 'teacher', 'bios-debug', 1400],
          ['hocsinh', defaultPass, 'Nguyễn Bảo Ngọc (Lớp 8A)', 'student', 'basic-parts', 150],
          ['kythuat', defaultPass, 'Trần Gia Huy (CLB Phần cứng THPT)', 'student', 'bios-debug', 620],
        ];
        for (const [username, passHash, fullName, role, targetLevel, xp] of seeds) {
          await db
            .prepare(
              'INSERT OR IGNORE INTO users (username, password_hash, full_name, role, target_level, xp) VALUES (?, ?, ?, ?, ?, ?)',
            )
            .bind(username, passHash, fullName, role, targetLevel, xp)
            .run();
        }
      }
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
}

async function buildUserProfile(db, userRow) {
  const lessonsRes = await db
    .prepare('SELECT lesson_id, quiz_score, quiz_total FROM lesson_progress WHERE user_id = ?')
    .bind(userRow.id)
    .all();
  const labsRes = await db.prepare('SELECT lab_id FROM lab_progress WHERE user_id = ?').bind(userRow.id).all();

  const completedLessons = [];
  const quizScores = {};
  for (const row of lessonsRes?.results || []) {
    completedLessons.push(row.lesson_id);
    quizScores[row.lesson_id] = {
      score: Number(row.quiz_score || 0),
      total: Number(row.quiz_total || 3),
    };
  }
  const labsCompleted = (labsRes?.results || []).map((r) => r.lab_id);

  return {
    id: Number(userRow.id),
    username: userRow.username,
    fullName: userRow.full_name,
    role: userRow.role,
    targetLevel: userRow.target_level,
    xp: Number(userRow.xp || 0),
    completedLessons,
    quizScores,
    labsCompleted,
  };
}

async function authenticateRequest(request, env) {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const payload = await verifyJwt(auth.slice(7).trim(), env);
  if (!payload?.userId) return null;
  return (await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(payload.userId).first()) || null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === '/api/health') {
      const liveDb = Boolean(env.DB);
      if (liveDb) {
        try {
          await ensureSchemaAndSeed(env.DB);
        } catch (err) {
          return jsonResponse({ ok: false, liveDb: false, mode: 'db-error', error: String(err?.message || err) }, 500);
        }
      }
      return jsonResponse({
        ok: true,
        service: 'PCBuild Academy Worker',
        liveDb,
        mode: liveDb ? 'cloudflare-d1' : 'static-fallback',
        timestamp: new Date().toISOString(),
      });
    }

    if (pathname.startsWith('/api/')) {
      if (!env.DB) {
        return jsonResponse({ error: 'Cơ sở dữ liệu Cloudflare D1 chưa được gắn (binding DB).' }, 503);
      }
      await ensureSchemaAndSeed(env.DB);

      try {
        if (pathname === '/api/auth/register' && request.method === 'POST') {
          const body = await request.json().catch(() => ({}));
          const username = String(body.username || '')
            .trim()
            .toLowerCase();
          const password = String(body.password || '');
          const fullName = String(body.fullName || '').trim();
          const targetLevel = VALID_LEVELS.has(body.targetLevel) ? body.targetLevel : 'basic-parts';

          if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
            return jsonResponse({ error: 'Tên đăng nhập 3–32 ký tự (chữ thường, số, ., _, -).' }, 400);
          }
          if (password.length < 4) {
            return jsonResponse({ error: 'Mật khẩu tối thiểu 4 ký tự.' }, 400);
          }
          if (fullName.length < 2) {
            return jsonResponse({ error: 'Vui lòng nhập họ và tên.' }, 400);
          }

          const dup = await env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(username).first();
          if (dup) {
            return jsonResponse({ error: 'Tên đăng nhập đã tồn tại.' }, 409);
          }

          const passHash = await hashPassword(password);
          await env.DB.prepare(
            "INSERT INTO users (username, password_hash, full_name, role, target_level, xp) VALUES (?, ?, ?, 'student', ?, 0)",
          )
            .bind(username, passHash, fullName, targetLevel)
            .run();

          const created = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(username).first();
          const token = await signJwt({ userId: created.id, role: created.role }, env);
          const user = await buildUserProfile(env.DB, created);
          return jsonResponse({ token, user }, 201);
        }

        if (pathname === '/api/auth/login' && request.method === 'POST') {
          const body = await request.json().catch(() => ({}));
          const username = String(body.username || '')
            .trim()
            .toLowerCase();
          const password = String(body.password || '');

          const userRow = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(username).first();
          if (!userRow || !(await verifyPassword(password, userRow.password_hash))) {
            return jsonResponse({ error: 'Sai tên đăng nhập hoặc mật khẩu.' }, 401);
          }

          const token = await signJwt({ userId: userRow.id, role: userRow.role }, env);
          const user = await buildUserProfile(env.DB, userRow);
          return jsonResponse({ token, user });
        }

        if (pathname === '/api/auth/me' && request.method === 'GET') {
          const userRow = await authenticateRequest(request, env);
          if (!userRow) return jsonResponse({ error: 'Phiên đăng nhập không hợp lệ.' }, 401);
          const user = await buildUserProfile(env.DB, userRow);
          return jsonResponse({ user });
        }

        if (pathname === '/api/auth/change-password' && request.method === 'POST') {
          const userRow = await authenticateRequest(request, env);
          if (!userRow) return jsonResponse({ error: 'Vui lòng đăng nhập lại.' }, 401);
          const body = await request.json().catch(() => ({}));
          const currentPassword = String(body.currentPassword || '');
          const newPassword = String(body.newPassword || '');

          if (!(await verifyPassword(currentPassword, userRow.password_hash))) {
            return jsonResponse({ error: 'Mật khẩu hiện tại không đúng.' }, 400);
          }
          if (newPassword.length < 4) {
            return jsonResponse({ error: 'Mật khẩu mới tối thiểu 4 ký tự.' }, 400);
          }

          const newHash = await hashPassword(newPassword);
          await env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(newHash, userRow.id).run();
          return jsonResponse({ message: 'Đổi mật khẩu thành công & đã lưu lên Cloudflare D1.' });
        }

        if (pathname === '/api/progress/sync' && request.method === 'POST') {
          const userRow = await authenticateRequest(request, env);
          if (!userRow) return jsonResponse({ error: 'Cần đăng nhập để đồng bộ tiến độ.' }, 401);

          const body = await request.json().catch(() => ({}));
          let xpToAdd = 0;

          if (body.targetLevel && VALID_LEVELS.has(body.targetLevel)) {
            await env.DB.prepare('UPDATE users SET target_level = ? WHERE id = ?')
              .bind(body.targetLevel, userRow.id)
              .run();
          }

          if (body.completeLessonId) {
            const lessonId = String(body.completeLessonId).slice(0, 80);
            const score = Math.max(0, Number(body.quizScore || 0));
            const total = Math.max(1, Number(body.quizTotal || 3));
            const xpGain = Math.max(0, Math.min(200, Number(body.xpGain || 50)));

            const existingLesson = await env.DB.prepare(
              'SELECT id FROM lesson_progress WHERE user_id = ? AND lesson_id = ?',
            )
              .bind(userRow.id, lessonId)
              .first();

            if (!existingLesson) xpToAdd += xpGain;

            await env.DB.prepare(
              `INSERT INTO lesson_progress (user_id, lesson_id, quiz_score, quiz_total)
               VALUES (?, ?, ?, ?)
               ON CONFLICT(user_id, lesson_id) DO UPDATE SET
                 quiz_score = MAX(lesson_progress.quiz_score, excluded.quiz_score),
                 quiz_total = excluded.quiz_total,
                 completed_at = CURRENT_TIMESTAMP`,
            )
              .bind(userRow.id, lessonId, score, total)
              .run();
          }

          if (body.labId) {
            const labId = String(body.labId).slice(0, 80);
            const existingLab = await env.DB.prepare('SELECT id FROM lab_progress WHERE user_id = ? AND lab_id = ?')
              .bind(userRow.id, labId)
              .first();

            if (!existingLab) {
              xpToAdd += 40;
              await env.DB.prepare('INSERT INTO lab_progress (user_id, lab_id) VALUES (?, ?)')
                .bind(userRow.id, labId)
                .run();
            }
          }

          if (xpToAdd > 0) {
            await env.DB.prepare('UPDATE users SET xp = xp + ? WHERE id = ?').bind(xpToAdd, userRow.id).run();
          }

          const updated = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userRow.id).first();
          const user = await buildUserProfile(env.DB, updated);
          return jsonResponse({ user });
        }

        if (pathname === '/api/teacher/learners' && request.method === 'GET') {
          const userRow = await authenticateRequest(request, env);
          if (!userRow || userRow.role !== 'teacher') {
            return jsonResponse({ error: 'Chỉ giáo viên mới xem được danh sách học viên.' }, 403);
          }

          const levelFilter = url.searchParams.get('level') || '';
          const rowsRes = VALID_LEVELS.has(levelFilter)
            ? await env.DB.prepare(
                "SELECT * FROM users WHERE role = 'student' AND target_level = ? ORDER BY xp DESC, id ASC",
              )
                .bind(levelFilter)
                .all()
            : await env.DB.prepare("SELECT * FROM users WHERE role = 'student' ORDER BY xp DESC, id ASC").all();

          const learners = [];
          for (const row of rowsRes?.results || []) {
            learners.push(await buildUserProfile(env.DB, row));
          }
          return jsonResponse({ learners });
        }

        const resetMatch = pathname.match(/^\/api\/teacher\/learners\/(\d+)\/reset-password$/);
        if (resetMatch && request.method === 'POST') {
          const userRow = await authenticateRequest(request, env);
          if (!userRow || userRow.role !== 'teacher') {
            return jsonResponse({ error: 'Không có quyền.' }, 403);
          }
          const learnerId = Number(resetMatch[1]);
          const body = await request.json().catch(() => ({}));
          const newPassword = String(body.newPassword || '123456');
          const target = await env.DB.prepare("SELECT id, username FROM users WHERE id = ? AND role = 'student'")
            .bind(learnerId)
            .first();
          if (!target) return jsonResponse({ error: 'Không tìm thấy học viên.' }, 404);
          const newHash = await hashPassword(newPassword);
          await env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(newHash, learnerId).run();
          return jsonResponse({ message: `Đã đặt lại mật khẩu cho ${target.username}.` });
        }

        if (pathname === '/api/teacher/export-csv' && request.method === 'GET') {
          const userRow = await authenticateRequest(request, env);
          if (!userRow || userRow.role !== 'teacher') {
            return jsonResponse({ error: 'Không có quyền.' }, 403);
          }

          const levelFilter = url.searchParams.get('level') || '';
          const rowsRes = VALID_LEVELS.has(levelFilter)
            ? await env.DB.prepare(
                "SELECT * FROM users WHERE role = 'student' AND target_level = ? ORDER BY xp DESC, id ASC",
              )
                .bind(levelFilter)
                .all()
            : await env.DB.prepare("SELECT * FROM users WHERE role = 'student' ORDER BY xp DESC, id ASC").all();

          const lines = ['ID,Tai khoan,Ho ten,Cap do,Diem XP,So bai hoc,So xuong thuc hanh'];
          for (const row of rowsRes?.results || []) {
            const p = await buildUserProfile(env.DB, row);
            const escapedName = `"${String(p.fullName).replace(/"/g, '""')}"`;
            lines.push([p.id, p.username, escapedName, p.targetLevel, p.xp, p.completedLessons.length, p.labsCompleted.length].join(','));
          }

          return new Response(`\uFEFF${lines.join('\r\n')}`, {
            status: 200,
            headers: {
              'Content-Type': 'text/csv; charset=utf-8',
              'Content-Disposition': 'attachment; filename="Bao-cao-PCBuild-Academy.csv"',
            },
          });
        }

        return jsonResponse({ error: 'Không tìm thấy endpoint API.' }, 404);
      } catch (err) {
        return jsonResponse({ error: err?.message || 'Lỗi Worker.' }, 500);
      }
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('PCBuild Academy Worker running.', { status: 200 });
  },
};
