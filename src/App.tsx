import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ProgressProvider } from './context/ProgressContext';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { CurriculumPage } from './pages/CurriculumPage';
import { WorkshopPage } from './pages/WorkshopPage';
import { TeacherPage } from './pages/TeacherPage';

export default function App() {
  return (
    <ThemeProvider>
      <ProgressProvider>
        <HashRouter>
          <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
            <Navbar />
            <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/bai-hoc" element={<CurriculumPage />} />
                <Route path="/xuong-thuc-hanh" element={<WorkshopPage />} />
                <Route path="/giao-vien" element={<TeacherPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
            <footer className="border-t border-slate-200 dark:border-slate-800 py-5 text-center text-xs text-slate-500">
              PCBuild Academy VN — Hướng dẫn &amp; Lắp ráp Máy tính 3D từ Cơ bản đến Kỹ thuật viên • Cloudflare D1 Live
            </footer>
          </div>
        </HashRouter>
      </ProgressProvider>
    </ThemeProvider>
  );
}
