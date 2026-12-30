import { useCallback, useEffect, useState } from 'react';
import { Download, KeyRound, RefreshCw, ShieldAlert, Users } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { pcApi } from '../services/api';
import { PC_LEVELS } from '../data/levels';
import { PC_LESSONS } from '../data/lessons';
import type { PcUserProfile } from '../types/pc';

export function TeacherPage() {
  const { user, liveDb } = useProgress();
  const [learners, setLearners] = useState<PcUserProfile[]>([]);
  const [levelFilter, setLevelFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const fetchLearners = useCallback(async () => {
    if (!liveDb || user?.role !== 'teacher') return;
    setLoading(true);
    setError('');
    try {
      const res = await pcApi.getLearners(levelFilter);
      setLearners(res.learners);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi tải danh sách.');
    } finally {
      setLoading(false);
    }
  }, [liveDb, user?.role, levelFilter]);

  useEffect(() => {
    void fetchLearners();
  }, [fetchLearners]);

  if (user?.role !== 'teacher') {
    return (
      <div className="max-w-xl mx-auto my-12 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-center space-y-2">
        <ShieldAlert className="w-8 h-8 text-amber-500 mx-auto" />
        <h2 className="font-bold text-lg">Khu vực dành cho Giáo viên</h2>
        <p className="text-sm text-slate-500">
          Vui lòng đăng nhập tài khoản <code>giaovien / 123456</code> khi đang kết nối Cloudflare D1 để xem tiến độ lớp
          &amp; xuất CSV.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-sky-500" /> Bảng theo dõi Học viên (Cloudflare D1 Live)
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm"
          >
            <option value="">Tất cả 5 cấp độ</option>
            {PC_LEVELS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.badge}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void fetchLearners()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-medium"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Làm mới
          </button>
          <button
            type="button"
            onClick={() => void pcApi.downloadCsvReport(levelFilter)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-semibold"
          >
            <Download className="w-4 h-4" /> Xuất CSV UTF-8
          </button>
        </div>
      </div>

      {error && <div className="p-3 rounded-xl bg-rose-500/10 text-xs text-rose-500">{error}</div>}
      {notice && <div className="p-3 rounded-xl bg-emerald-500/10 text-xs text-emerald-500">{notice}</div>}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Tài khoản</th>
              <th className="px-4 py-3">Họ và tên</th>
              <th className="px-4 py-3">Cấp độ</th>
              <th className="px-4 py-3">XP</th>
              <th className="px-4 py-3">Bài học</th>
              <th className="px-4 py-3">Xưởng 3D</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {learners.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 font-mono text-xs text-sky-500">{item.username}</td>
                <td className="px-4 py-3 font-medium">{item.fullName}</td>
                <td className="px-4 py-3 text-xs">{PC_LEVELS.find((l) => l.id === item.targetLevel)?.badge || item.targetLevel}</td>
                <td className="px-4 py-3 font-bold text-amber-500">{item.xp} XP</td>
                <td className="px-4 py-3">
                  {item.completedLessons.length} / {PC_LESSONS.length}
                </td>
                <td className="px-4 py-3">{item.labsCompleted.length} / 3</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await pcApi.resetLearnerPassword(item.id, '123456');
                      setNotice(res.message);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs"
                  >
                    <KeyRound className="w-3 h-3" /> Reset 123456
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
