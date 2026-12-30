import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Cpu,
  Sparkles,
  Stethoscope,
  Wrench,
  Zap,
} from 'lucide-react';
import { PC_LEVELS } from '../data/levels';
import { PC_LESSONS } from '../data/lessons';
import { useProgress } from '../context/ProgressContext';
import type { PcLabType } from '../types/pc';

const LAB_CARDS: { id: PcLabType; title: string; badge: string; desc: string; icon: typeof Cpu }[] = [
  {
    id: 'pc-builder-3d',
    title: 'Xưởng Lắp Ráp PC 3D Thực tế',
    badge: 'Lab 1 • WebGL 3D Kéo thả',
    desc: 'Xoay 360°, tháo kính hông Case, kéo-thả từng linh kiện thật vào trong máy, bấm vào RAM/PSU/GPU chỉnh thông số & Boot BIOS!',
    icon: Cpu,
  },
  {
    id: 'psu-compat',
    title: 'Kiểm tra Tương thích & Tính Nguồn PSU',
    badge: 'Lab 2 • Phối cấu hình',
    desc: 'Chọn CPU, Mainboard, RAM, GPU, Case & Nguồn — tự tính tổng Wattage và cảnh báo ngay nếu lệch Socket hoặc cấn vỏ Case.',
    icon: Zap,
  },
  {
    id: 'troubleshoot',
    title: 'Xưởng Bắt bệnh EZ Debug LED (6 Ca)',
    badge: 'Lab 3 • Kỹ thuật viên',
    desc: 'Đọc đèn báo lỗi [CPU / DRAM / VGA / BOOT] và xử lý các pan bệnh kinh điển: quên bóc seal tản nhiệt, cắm nhầm HDMI, lỏng RAM...',
    icon: Stethoscope,
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { activeLevel, setActiveLevel, completedLessons, labsCompleted, xp } = useProgress();

  const currentLevel = PC_LEVELS.find((l) => l.id === activeLevel) || PC_LEVELS[0];
  const levelLessons = PC_LESSONS.filter((l) => l.levelId === currentLevel.id);

  return (
    <div className="space-y-10 pb-12">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 text-white p-6 sm:p-10 shadow-xl">
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-24 w-72 h-72 rounded-full bg-sky-500/20 blur-3xl pointer-events-none" />

        <div className="relative grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
              <Cpu className="w-3.5 h-3.5" />
              Học Phần cứng &amp; Tự tay Lắp ráp Máy tính 3D từ A–Z
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
              PCBuild Academy — Lắp ráp &amp; Sửa chữa Máy tính Chuyên sâu
            </h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Từ nhận diện từng cổng cắm phía sau thùng máy, giải phẫu Socket CPU, bôi keo tản nhiệt, cắm RAM Dual-Channel,
              phân biệt 8-Pin CPU vs VGA cho tới phối cấu hình chuẩn, bật XMP BIOS &amp; bắt bệnh EZ Debug LED!
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/xuong-thuc-hanh?lab=pc-builder-3d"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition shadow-lg shadow-emerald-500/25"
              >
                <Wrench className="w-4 h-4" />
                Vào Xưởng Lắp Ráp PC 3D Ngay
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={`/bai-hoc?level=${currentLevel.id}`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-sm transition"
              >
                <BookOpen className="w-4 h-4 text-sky-400" />
                Học Lý thuyết ({currentLevel.badge.split('•')[0].trim()})
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-1 gap-3">
            <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4">
              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Điểm kinh nghiệm
              </div>
              <div className="text-2xl font-bold text-amber-400 mt-1">{xp} XP</div>
            </div>
            <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4">
              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-sky-400" /> Bài học hoàn thành
              </div>
              <div className="text-2xl font-bold text-sky-400 mt-1">
                {completedLessons.length} / {PC_LESSONS.length}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4">
              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-emerald-400" /> Xưởng thực hành
              </div>
              <div className="text-2xl font-bold text-emerald-400 mt-1">{labsCompleted.length} / 3</div>
            </div>
          </div>
        </div>
      </section>

      {/* 5-Level Progression Roadmap */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              <Compass className="w-4 h-4" /> Lộ trình 5 Cấp độ (Cơ bản → Kỹ thuật viên)
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              Chọn cấp độ phù hợp để bắt đầu học &amp; lắp ráp
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Đang chọn: <strong className="text-sky-500">{currentLevel.badge}</strong>
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-5">
          {PC_LEVELS.map((lvl) => {
            const selected = lvl.id === activeLevel;
            const totalIn = PC_LESSONS.filter((l) => l.levelId === lvl.id).length;
            const doneIn = PC_LESSONS.filter((l) => l.levelId === lvl.id && completedLessons.includes(l.id)).length;
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setActiveLevel(lvl.id)}
                className={`text-left rounded-2xl p-4 border transition flex flex-col justify-between gap-3 ${
                  selected
                    ? 'border-sky-500 bg-sky-500/10 dark:bg-sky-500/15 shadow-md ring-2 ring-sky-500/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-400'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-bold text-white" style={{ backgroundColor: lvl.color }}>
                      Cấp {lvl.order}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {doneIn}/{totalIn} bài
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">{lvl.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{lvl.audience}</p>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${totalIn ? (doneIn / totalIn) * 100 : 0}%`, backgroundColor: lvl.color }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Level Preview */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white" style={{ backgroundColor: currentLevel.color }}>
              {currentLevel.badge}
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{currentLevel.title}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{currentLevel.subtitle}</p>
            <div className="space-y-2">
              {currentLevel.outcomes.map((o, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{o}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => navigate(`/bai-hoc?level=${currentLevel.id}`)}
                className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs sm:text-sm font-semibold"
              >
                Mở {levelLessons.length} bài học
              </button>
              <button
                type="button"
                onClick={() => navigate(`/xuong-thuc-hanh?lab=${currentLevel.recommendedLab}`)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold"
              >
                Mở Xưởng thực hành
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid gap-3">
            {levelLessons.map((lesson, idx) => {
              const done = completedLessons.includes(lesson.id);
              return (
                <Link
                  key={lesson.id}
                  to={`/bai-hoc?level=${lesson.levelId}&lesson=${lesson.id}`}
                  className="group p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 hover:border-sky-500 transition flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500">
                      <span className="font-mono font-semibold text-sky-500">Bài {idx + 1}</span> • {lesson.durationMinutes}{' '}
                      phút • +{lesson.xpReward} XP
                    </div>
                    <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-sky-500">{lesson.title}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{lesson.summary}</p>
                  </div>
                  <span
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      done ? 'bg-emerald-500/15 text-emerald-500' : 'bg-slate-200/80 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {done ? 'Đã xong' : 'Học ngay'}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Labs Spotlight */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">3 Xưởng Thực hành Lắp ráp &amp; Chẩn đoán Lỗi</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {LAB_CARDS.map((lab) => {
            const Icon = lab.icon;
            return (
              <Link
                key={lab.id}
                to={`/xuong-thuc-hanh?lab=${lab.id}`}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-sky-500 transition flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/10 text-sky-500">
                      {lab.badge}
                    </span>
                    <Icon className="w-5 h-5 text-emerald-500" />
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{lab.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{lab.desc}</p>
                </div>
                <span className="text-xs font-semibold text-sky-500 inline-flex items-center gap-1">
                  Vào thực hành ngay <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
