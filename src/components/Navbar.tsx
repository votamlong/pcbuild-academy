import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Compass, Cpu, Menu, Moon, Sparkles, Sun, UserCheck, Users, Wrench, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useProgress } from '../context/ProgressContext';
import { AuthModal } from './AuthModal';

export function Navbar() {
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { user, liveDb, xp } = useProgress();
  const [authOpen, setAuthOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const navItems = [
    { to: '/', label: 'Lộ trình', icon: Compass },
    { to: '/bai-hoc', label: 'Bài học Phần cứng', icon: BookOpen },
    { to: '/xuong-thuc-hanh', label: 'Xưởng Lắp Ráp 3D', icon: Wrench },
    ...(user?.role === 'teacher' ? [{ to: '/giao-vien', label: 'Quản lý lớp', icon: Users }] : []),
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-emerald-500 flex items-center justify-center text-white shadow-md">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 dark:text-white leading-tight whitespace-nowrap">PCBuild Academy</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 hidden lg:block whitespace-nowrap">
                Lắp ráp 3D • Cơ bản → Kỹ thuật viên
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.to === '/' ? pathname === '/' : pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition ${
                    active
                      ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300 font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                liveDb
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${liveDb ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
              {liveDb ? 'D1 Live' : 'Local Mode'}
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              {xp} XP
            </span>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Đổi giao diện Sáng/Tối"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-600" />}
            </button>

            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs sm:text-sm font-semibold shadow-sm whitespace-nowrap shrink-0"
            >
              <UserCheck className="w-4 h-4" />
              <span className="hidden sm:inline">{user ? user.username : 'Đăng nhập'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenu((v) => !v)}
              aria-label="Mở menu"
              className="md:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800"
            >
              {mobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 px-4 py-3 space-y-1 bg-white dark:bg-slate-950">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenu(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        )}
      </header>
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
