import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Cpu, Stethoscope, Zap } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import PcBuilder3DLab from '../components/labs/PcBuilder3DLab';
import PsuCompatLab from '../components/labs/PsuCompatLab';
import PcTroubleshootLab from '../components/labs/PcTroubleshootLab';
import type { PcLabType } from '../types/pc';

const LAB_TABS: { id: PcLabType; title: string; sub: string; icon: typeof Cpu }[] = [
  { id: 'pc-builder-3d', title: 'Xưởng Lắp Ráp PC 3D', sub: 'Kéo-thả linh kiện thật & Boot BIOS', icon: Cpu },
  { id: 'psu-compat', title: 'Kiểm tra Tương thích & Nguồn', sub: 'Socket, DDR4/5, Case & Watt PSU', icon: Zap },
  { id: 'troubleshoot', title: 'Xưởng Bắt Bệnh EZ Debug LED', sub: '6 Ca sửa chữa kỹ thuật viên', icon: Stethoscope },
];

export function WorkshopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { labsCompleted, recordLabRun } = useProgress();

  const paramLab = searchParams.get('lab') as PcLabType | null;
  const activeLab: PcLabType = paramLab && LAB_TABS.some((l) => l.id === paramLab) ? paramLab : 'pc-builder-3d';

  useEffect(() => {
    if (!paramLab) setSearchParams({ lab: 'pc-builder-3d' }, { replace: true });
  }, [paramLab, setSearchParams]);

  const onDone = () => void recordLabRun(activeLab);

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Xưởng Thực hành Phần cứng &amp; Lắp ráp Máy tính 3D
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Thực hành kéo-thả từng linh kiện bên trong thùng Case, chỉnh thông số chân cắm thật &amp; nhận +40 XP mỗi xưởng!
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {LAB_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.id === activeLab;
          const done = labsCompleted.includes(tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSearchParams({ lab: tab.id })}
              className={`text-left p-4 rounded-2xl border transition flex items-start justify-between gap-3 ${
                active
                  ? 'border-sky-500 bg-sky-500/10 ring-2 ring-sky-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-400'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-xl ${active ? 'bg-sky-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-sky-500'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white">{tab.title}</div>
                  <div className="text-xs text-slate-500">{tab.sub}</div>
                </div>
              </div>
              {done && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-1" />}
            </button>
          );
        })}
      </div>

      <div>
        {activeLab === 'pc-builder-3d' && <PcBuilder3DLab onLabComplete={onDone} />}
        {activeLab === 'psu-compat' && <PsuCompatLab onLabComplete={onDone} />}
        {activeLab === 'troubleshoot' && <PcTroubleshootLab onLabComplete={onDone} />}
      </div>
    </div>
  );
}
