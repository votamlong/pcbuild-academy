import React, { useState } from 'react';
import { Cloud, KeyRound, LogIn, UserPlus, X } from 'lucide-react';
import { PC_LEVELS } from '../data/levels';
import { useProgress } from '../context/ProgressContext';
import { pcApi } from '../services/api';
import type { PcLevelId } from '../types/pc';

export function AuthModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, liveDb, activeLevel, login, register, logout } = useProgress();
  const [tab, setTab] = useState<'login' | 'register' | 'password'>(user ? 'password' : 'login');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [targetLevel, setTargetLevel] = useState<PcLevelId>(activeLevel);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (!open) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username.trim(), password);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({ username: username.trim(), password, fullName: fullName.trim(), targetLevel });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng ký thất bại.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res = await pcApi.changePassword({ currentPassword, newPassword });
      setNotice(res.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể đổi mật khẩu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Cloud className={`w-5 h-5 ${liveDb ? 'text-emerald-500' : 'text-amber-500'}`} />
            <h2 className="font-bold text-slate-900 dark:text-white">
              {user ? `Tài khoản: ${user.username}` : 'Đồng bộ Cloud Cloudflare D1'}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!liveDb && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300">
              Đang lưu cục bộ (localStorage). Khi mở trên bản live Cloudflare D1, tài khoản &amp; XP đồng bộ giữa mọi máy tính.
            </div>
          )}

          {!user ? (
            <>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-950">
                <button
                  type="button"
                  onClick={() => setTab('login')}
                  className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 ${
                    tab === 'login' ? 'bg-sky-500 text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" /> Đăng nhập
                </button>
                <button
                  type="button"
                  onClick={() => setTab('register')}
                  className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 ${
                    tab === 'register' ? 'bg-sky-500 text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" /> Tạo tài khoản
                </button>
              </div>

              {error && <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500">{error}</div>}

              {tab === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Tên đăng nhập (hocsinh hoặc giaovien)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mật khẩu"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={loading || !liveDb}
                    className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-white font-semibold text-sm"
                  >
                    {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                  </button>
                  <div className="flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setUsername('hocsinh');
                        setPassword('123456');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs"
                    >
                      hocsinh / 123456
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUsername('giaovien');
                        setPassword('123456');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs"
                    >
                      giaovien / 123456
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Họ và tên học sinh"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Tên đăng nhập (vd: minhanh8a)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mật khẩu (>= 4 ký tự)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                  <select
                    value={targetLevel}
                    onChange={(e) => setTargetLevel(e.target.value as PcLevelId)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  >
                    {PC_LEVELS.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.badge} — {l.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    disabled={loading || !liveDb}
                    className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-semibold text-sm"
                  >
                    {loading ? 'Đang tạo...' : 'Đăng ký & Lưu D1'}
                  </button>
                </form>
              )}
            </>
          ) : (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                <p className="font-bold text-sm">{user.fullName}</p>
                <p className="text-slate-500 mt-0.5">
                  {user.role === 'teacher' ? 'Giáo viên' : 'Học sinh'} • {user.xp} XP
                </p>
              </div>
              {error && <div className="p-2.5 rounded-xl bg-rose-500/10 text-xs text-rose-500">{error}</div>}
              {notice && <div className="p-2.5 rounded-xl bg-emerald-500/10 text-xs text-emerald-500">{notice}</div>}
              <form onSubmit={handleChangePassword} className="space-y-2">
                <div className="text-xs font-semibold flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-sky-500" /> Đổi mật khẩu (Đồng bộ D1)
                </div>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Mật khẩu hiện tại"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mật khẩu mới"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
                <button type="submit" disabled={loading} className="w-full py-2 rounded-xl bg-sky-500 text-white text-xs font-bold">
                  Cập nhật mật khẩu
                </button>
              </form>
              <button
                type="button"
                onClick={() => {
                  logout();
                  onClose();
                }}
                className="w-full py-2 rounded-xl border border-rose-500/40 text-rose-500 text-xs font-semibold"
              >
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
