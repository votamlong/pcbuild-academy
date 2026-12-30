import { useState } from 'react';
import { AlertCircle, CheckCircle2, Stethoscope, XCircle } from 'lucide-react';
import { TROUBLESHOOT_CASES } from '../../data/pcCatalog';

export default function PcTroubleshootLab({ onLabComplete }: { onLabComplete?: () => void }) {
  const [selectedCaseIdx, setSelectedCaseIdx] = useState(0);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  const current = TROUBLESHOOT_CASES[selectedCaseIdx];
  const picked = current.options.find((o) => o.id === pickedOption) || null;

  const handleSelectOption = (optId: string, isFix: boolean) => {
    setPickedOption(optId);
    if (isFix && !solvedIds.includes(current.id)) {
      const next = [...solvedIds, current.id];
      setSolvedIds(next);
      if (next.length >= 3) {
        onLabComplete?.();
      }
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-amber-500" />
            Xưởng Bắt Bệnh PC Thực chiến (EZ Debug LED &amp; Triệu chứng)
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Đọc triệu chứng + đèn báo lỗi Mainboard để chọn thao tác sửa chính xác nhất (Hoàn thành 3 ca trở lên để nhận
            XP!).
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30">
          Đã sửa: {solvedIds.length}/{TROUBLESHOOT_CASES.length} ca
        </span>
      </div>

      {/* Case Switcher Pills */}
      <div className="flex flex-wrap gap-2">
        {TROUBLESHOOT_CASES.map((c, idx) => {
          const solved = solvedIds.includes(c.id);
          const active = idx === selectedCaseIdx;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedCaseIdx(idx);
                setPickedOption(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                active
                  ? 'border-sky-500 bg-sky-500 text-white'
                  : solved
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
              }`}
            >
              {solved && <CheckCircle2 className="w-3.5 h-3.5" />}
              Ca #{idx + 1}
            </button>
          );
        })}
      </div>

      {/* Diagnostic Scenario Box */}
      <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5 text-white space-y-3">
        <div className="text-base font-bold text-amber-300">{current.title}</div>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{current.symptom}</p>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs font-mono text-rose-300">
          <AlertCircle className="w-4 h-4 text-rose-400" />
          Dấu hiệu quan sát: {current.clueLed}
        </div>
      </div>

      {/* Repair Choices */}
      <div className="space-y-2.5">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Chọn cách xử lý kỹ thuật chính xác:
        </div>
        {current.options.map((opt) => {
          const isPicked = pickedOption === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelectOption(opt.id, opt.isFix)}
              className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition flex items-center justify-between gap-3 ${
                isPicked
                  ? opt.isFix
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-semibold'
                    : 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 hover:border-sky-400 text-slate-800 dark:text-slate-200'
              }`}
            >
              <span>{opt.label}</span>
              {isPicked &&
                (opt.isFix ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                ))}
            </button>
          );
        })}
      </div>

      {picked && (
        <div
          className={`p-3.5 rounded-xl border text-xs sm:text-sm ${
            picked.isFix
              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-800 dark:text-emerald-200'
              : 'bg-amber-500/10 border-amber-500/35 text-amber-800 dark:text-amber-200'
          }`}
        >
          <strong>{picked.isFix ? 'Tuyệt vời! ' : 'Chưa đúng rồi: '}</strong>
          {picked.feedback}
        </div>
      )}
    </div>
  );
}
