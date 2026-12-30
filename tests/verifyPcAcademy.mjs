import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { buildSync } from 'esbuild';
import worker from '../worker/index.js';

function createMemoryD1() {
  const sqlite = new DatabaseSync(':memory:');
  return {
    prepare(sql) {
      let bound = [];
      const api = {
        bind(...params) {
          bound = params;
          return api;
        },
        async first() {
          return sqlite.prepare(sql).get(...bound) ?? null;
        },
        async all() {
          return { results: sqlite.prepare(sql).all(...bound) };
        },
        async run() {
          const info = sqlite.prepare(sql).run(...bound);
          return { success: true, meta: { changes: info.changes } };
        },
      };
      return api;
    },
  };
}

async function verifyModules() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pcbuild-test-'));
  try {
    buildSync({
      entryPoints: [
        path.resolve('src/data/levels.ts'),
        path.resolve('src/data/lessons.ts'),
        path.resolve('src/data/pcCatalog.ts'),
      ],
      outdir: tmpDir,
      bundle: true,
      platform: 'node',
      format: 'esm',
    });

    const { PC_LEVELS } = await import(pathToFileURL(path.join(tmpDir, 'levels.js')).href);
    const { PC_LESSONS } = await import(pathToFileURL(path.join(tmpDir, 'lessons.js')).href);
    const {
      getDefaultAssemblyState,
      getCompleteAssemblyState,
      evaluatePcAssembly,
      evaluateWireDrop,
      checkPcCompatibility,
      TROUBLESHOOT_CASES,
    } = await import(pathToFileURL(path.join(tmpDir, 'pcCatalog.js')).href);

    assert.equal(PC_LEVELS.length, 5, 'Phải có đủ 5 cấp độ lắp ráp PC');
    assert.equal(PC_LESSONS.length, 15, 'Phải có đủ 15 bài học');
    for (const lvl of PC_LEVELS) {
      const items = PC_LESSONS.filter((l) => l.levelId === lvl.id);
      assert.equal(items.length, 3, `Mỗi cấp độ phải có 3 bài học (${lvl.id})`);
      for (const l of items) {
        assert.ok(l.sections.length >= 2);
        assert.equal(l.quizzes.length, 3);
      }
    }
    console.log(`[PASS] PC Curriculum check: ${PC_LEVELS.length} levels, ${PC_LESSONS.length} lessons, 45 quizzes verified.`);

    const emptyBoot = evaluatePcAssembly(getDefaultAssemblyState());
    assert.equal(emptyBoot.booted, false);

    const perfectBoot = evaluatePcAssembly(getCompleteAssemblyState());
    assert.equal(perfectBoot.booted, true);
    assert.equal(perfectBoot.score, 100);
    assert.equal(perfectBoot.ezDebugLed, 'NONE');

    const badHdmi = evaluatePcAssembly({ ...getCompleteAssemblyState(), hdmiInGpu: false });
    assert.equal(badHdmi.booted, false);
    assert.equal(badHdmi.ezDebugLed, 'VGA');

    const missingCpuFan = evaluatePcAssembly({ ...getCompleteAssemblyState(), wireCpuFanPlugged: false });
    assert.equal(missingCpuFan.booted, false);

    const missingHdmiCable = evaluatePcAssembly({ ...getCompleteAssemblyState(), hdmiPlugged: false });
    assert.equal(missingHdmiCable.booted, false);
    assert.equal(missingHdmiCable.ezDebugLed, 'VGA');

    assert.equal(evaluateWireDrop('wireCpu8Pin', 'wireGpuPcie').accepted, false);
    assert.equal(evaluateWireDrop('wireCpu8Pin', 'wireCpu8Pin').accepted, true);
    const hdmiMainWarn = evaluateWireDrop('wireHdmi', 'wireHdmiBoard');
    assert.equal(hdmiMainWarn.accepted, true);
    assert.equal(hdmiMainWarn.warning, true);
    assert.equal(evaluateWireDrop('wireHdmi', 'wireHdmiGpu').warning, undefined);

    const badPeel = evaluatePcAssembly({ ...getCompleteAssemblyState(), coolerPeelRemoved: false });
    assert.ok(badPeel.tempC > 90 && !badPeel.booted);

    const badCompat = checkPcCompatibility({
      cpuId: 'i7-14700k',
      boardId: 'b650m-d5',
      ramId: '16g-ddr4',
      gpuId: 'rtx-4070s',
      caseId: 'mini-matx',
      psuId: 'psu-450',
    });
    assert.equal(badCompat.compatible, false);
    assert.ok(badCompat.issues.length >= 4);

    const goodCompat = checkPcCompatibility({
      cpuId: 'i5-14400f',
      boardId: 'z790-d5',
      ramId: '32g-ddr5',
      gpuId: 'rtx-4070s',
      caseId: 'mid-atx',
      psuId: 'psu-850',
    });
    assert.equal(goodCompat.compatible, true);
    assert.equal(TROUBLESHOOT_CASES.length, 6);
    console.log('[PASS] PC 3D Assembly, EZ Debug LED, PSU Compatibility & Troubleshoot checks passed.');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function verifyWorker() {
  const db = createMemoryD1();
  const env = { DB: db, JWT_SECRET: 'pcbuild-test-secret' };

  const call = async (urlPath, method = 'GET', body = null, token = '') => {
    const headers = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await worker.fetch(
      new Request(`https://pcbuild.test${urlPath}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      }),
      env,
    );
    const bytes = new Uint8Array(await res.arrayBuffer());
    const text = new TextDecoder('utf-8', { ignoreBOM: true }).decode(bytes);
    return { status: res.status, text, bytes, json: text.startsWith('{') ? JSON.parse(text) : null };
  };

  const health = await call('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.json.liveDb, true);
  assert.equal(health.json.mode, 'cloudflare-d1');

  const reg = await call('/api/auth/register', 'POST', {
    username: 'nam_lop9',
    password: 'pass123',
    fullName: 'Trần Hải Nam',
    targetLevel: 'cpu-board',
  });
  assert.equal(reg.status, 201);

  const ch = await call(
    '/api/auth/change-password',
    'POST',
    { currentPassword: 'pass123', newPassword: 'newpass456' },
    reg.json.token,
  );
  assert.equal(ch.status, 200);

  const loginNew = await call('/api/auth/login', 'POST', { username: 'nam_lop9', password: 'newpass456' });
  assert.equal(loginNew.status, 200);

  const sync = await call(
    '/api/progress/sync',
    'POST',
    { completeLessonId: 'pc-1-1-trong-ngoai-case', quizScore: 3, quizTotal: 3, xpGain: 70, labId: 'pc-builder-3d' },
    loginNew.json.token,
  );
  assert.equal(sync.status, 200);
  assert.equal(sync.json.user.xp, 110);

  const teacher = await call('/api/auth/login', 'POST', { username: 'giaovien', password: '123456' });
  assert.equal(teacher.status, 200);
  const csv = await call('/api/teacher/export-csv', 'GET', null, teacher.json.token);
  assert.equal(csv.status, 200);
  assert.equal(csv.bytes[0], 0xef);
  assert.equal(csv.bytes[1], 0xbb);
  assert.equal(csv.bytes[2], 0xbf);
  console.log('[PASS] PCBuild Worker D1 Auth, Change Password, Sync & UTF-8 BOM CSV verified.');
}

await verifyModules();
await verifyWorker();
