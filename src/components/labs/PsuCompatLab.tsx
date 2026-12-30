import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert, Zap } from 'lucide-react';
import {
  BOARD_OPTIONS,
  CASE_OPTIONS,
  CPU_OPTIONS,
  GPU_OPTIONS,
  PSU_OPTIONS,
  RAM_OPTIONS,
  checkPcCompatibility,
} from '../../data/pcCatalog';

export default function PsuCompatLab({ onLabComplete }: { onLabComplete?: () => void }) {
  const [cpuId, setCpuId] = useState(CPU_OPTIONS[1].id);
  const [boardId, setBoardId] = useState(BOARD_OPTIONS[1].id);
  const [ramId, setRamId] = useState(RAM_OPTIONS[1].id);
  const [gpuId, setGpuId] = useState(GPU_OPTIONS[1].id);
  const [caseId, setCaseId] = useState(CASE_OPTIONS[1].id);
  const [psuId, setPsuId] = useState(PSU_OPTIONS[1].id);

  const report = useMemo(
    () => checkPcCompatibility({ cpuId, boardId, ramId, gpuId, caseId, psuId }),
    [cpuId, boardId, ramId, gpuId, caseId, psuId],
  );

  const applyPreset = (type: 'office' | 'gaming' | 'error-demo') => {
    if (type === 'office') {
      setCpuId('i3-12100f');
      setBoardId('b760m-d4');
      setRamId('16g-ddr4');
      setGpuId('gtx-1650');
      setCaseId('mini-matx');
      setPsuId('psu-450');
    } else if (type === 'gaming') {
      setCpuId('i5-14400f');
      setBoardId('z790-d5');
      setRamId('32g-ddr5');
      setGpuId('rtx-4070s');
      setCaseId('mid-atx');
      setPsuId('psu-850');
      onLabComplete?.();
    } else {
      // Intentional mismatch demo (Ryzen AM5 on Intel B760M DDR4 + 315mm GPU in 270mm Case!)
      setCpuId('r5-7600');
      setBoardId('b760m-d4');
      setRamId('32g-ddr5');
      setGpuId('rtx-4070s');
      setCaseId('mini-matx');
      setPsuId('psu-450');
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            Kiểm tra Tương thích Linh kiện &amp; Máy tính Nguồn PSU (Wattage)
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Thử phối linh kiện xem có bị lệch Socket CPU, sai chuẩn RAM DDR4/DDR5, cấn kích thước vỏ Case hay thiếu
            nguồn PSU không.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => applyPreset('office')}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold hover:border-sky-500 border border-transparent"
          >
            Mẫu Học tập/Văn phòng
          </button>
          <button
            type="button"
            onClick={() => applyPreset('gaming')}
            className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-xs font-semibold"
          >
            Mẫu Đồ họa &amp; Gaming Chuẩn
          </button>
          <button
            type="button"
            onClick={() => applyPreset('error-demo')}
            className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-300 text-xs font-semibold"
          >
            Thử cấu hình Sai toàn tập
          </button>
        </div>
      </div>

      {/* Part Selectors Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">1. Bộ vi xử lý (CPU)</label>
          <select
            value={cpuId}
            onChange={(e) => {
              setCpuId(e.target.value);
              onLabComplete?.();
            }}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
          >
            {CPU_OPTIONS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} [{c.socket} • {c.tdpW}W]
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">2. Bo mạch chủ (Mainboard)</label>
          <select
            value={boardId}
            onChange={(e) => setBoardId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
          >
            {BOARD_OPTIONS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">3. Bộ nhớ RAM</label>
          <select
            value={ramId}
            onChange={(e) => setRamId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
          >
            {RAM_OPTIONS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">4. Card đồ họa (GPU)</label>
          <select
            value={gpuId}
            onChange={(e) => setGpuId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
          >
            {GPU_OPTIONS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} [{g.tdpW}W]
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">5. Vỏ máy tính (Case)</label>
          <select
            value={caseId}
            onChange={(e) => setCaseId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
          >
            {CASE_OPTIONS.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">6. Bộ nguồn (PSU)</label>
          <select
            value={psuId}
            onChange={(e) => setPsuId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
          >
            {PSU_OPTIONS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Compatibility & Wattage Summary Box */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
          report.compatible
            ? 'border-emerald-500/40 bg-emerald-500/10'
            : 'border-rose-500/40 bg-rose-500/10'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-bold text-sm sm:text-base flex items-center gap-2 text-slate-900 dark:text-white">
            {report.compatible ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                Tương thích 100%! Có thể đặt linh kiện về lắp ngay.
              </>
            ) : (
              <>
                <ShieldAlert className="w-5 h-5 text-rose-500" />
                Phát hiện {report.issues.length} lỗi Xung đột / Không lắp vừa!
              </>
            )}
          </div>

          <div className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-slate-900 text-amber-300">
            Tiêu thụ tối đa: ~{report.estimatedPeakW}W • Nguồn khuyên dùng: ≥{report.recommendedPsuW}W
          </div>
        </div>

        {report.issues.length > 0 && (
          <ul className="space-y-1 text-xs sm:text-sm text-rose-700 dark:text-rose-200">
            {report.issues.map((msg, i) => (
              <li key={i}>• {msg}</li>
            ))}
          </ul>
        )}

        {report.warnings.length > 0 && (
          <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs text-amber-800 dark:text-amber-200 space-y-1">
            {report.warnings.map((w, i) => (
              <div key={i} className="flex items-start gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
