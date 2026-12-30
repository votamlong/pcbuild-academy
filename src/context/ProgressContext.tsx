import React, { createContext, useContext, useEffect, useState } from 'react';
import type { PcLevelId, PcUserProfile } from '../types/pc';
import { checkHealth, getToken, pcApi, setToken } from '../services/api';

const LOCAL_KEY = 'pcbuild_local_progress_v1';

interface LocalState {
  activeLevel: PcLevelId;
  xp: number;
  completedLessons: string[];
  quizScores: Record<string, { score: number; total: number }>;
  labsCompleted: string[];
}

function loadLocal(): LocalState {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        activeLevel: p.activeLevel || 'basic-parts',
        xp: Number(p.xp || 0),
        completedLessons: Array.isArray(p.completedLessons) ? p.completedLessons : [],
        quizScores: p.quizScores || {},
        labsCompleted: Array.isArray(p.labsCompleted) ? p.labsCompleted : [],
      };
    }
  } catch {
    // ignore
  }
  return { activeLevel: 'basic-parts', xp: 0, completedLessons: [], quizScores: {}, labsCompleted: [] };
}

interface ProgressCtx {
  user: PcUserProfile | null;
  liveDb: boolean;
  dbMode: string;
  activeLevel: PcLevelId;
  xp: number;
  completedLessons: string[];
  quizScores: Record<string, { score: number; total: number }>;
  labsCompleted: string[];
  setActiveLevel: (lvl: PcLevelId) => void;
  recordLessonQuiz: (lessonId: string, score: number, total: number, xpGain: number) => Promise<void>;
  recordLabRun: (labId: string) => Promise<void>;
  login: (username: string, password: string) => Promise<PcUserProfile>;
  register: (payload: { username: string; password: string; fullName: string; targetLevel: PcLevelId }) => Promise<PcUserProfile>;
  logout: () => void;
}

const ProgressContext = createContext<ProgressCtx | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [localState, setLocalState] = useState<LocalState>(loadLocal);
  const [user, setUser] = useState<PcUserProfile | null>(null);
  const [liveDb, setLiveDb] = useState(false);
  const [dbMode, setDbMode] = useState('checking');

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(localState));
    } catch {
      // ignore
    }
  }, [localState]);

  useEffect(() => {
    checkHealth().then(async (h) => {
      setLiveDb(h.liveDb);
      setDbMode(h.mode);
      if (h.liveDb && getToken()) {
        try {
          const res = await pcApi.me();
          setUser(res.user);
        } catch {
          setToken(null);
        }
      }
    });
  }, []);

  const activeLevel = user?.targetLevel || localState.activeLevel;
  const xp = user ? user.xp : localState.xp;
  const completedLessons = user ? user.completedLessons : localState.completedLessons;
  const quizScores = user ? user.quizScores : localState.quizScores;
  const labsCompleted = user ? user.labsCompleted : localState.labsCompleted;

  function setActiveLevel(lvl: PcLevelId) {
    setLocalState((prev) => ({ ...prev, activeLevel: lvl }));
    if (liveDb && user) {
      setUser((prev) => (prev ? { ...prev, targetLevel: lvl } : prev));
      pcApi.syncProgress({ targetLevel: lvl }).catch(() => {});
    }
  }

  async function recordLessonQuiz(lessonId: string, score: number, total: number, xpGain: number) {
    const already = localState.completedLessons.includes(lessonId);
    const earned = already ? 0 : xpGain;
    setLocalState((prev) => ({
      ...prev,
      xp: prev.xp + earned,
      completedLessons: already ? prev.completedLessons : [...prev.completedLessons, lessonId],
      quizScores: { ...prev.quizScores, [lessonId]: { score, total } },
    }));

    if (liveDb && user) {
      try {
        const res = await pcApi.syncProgress({
          completeLessonId: lessonId,
          quizScore: score,
          quizTotal: total,
          xpGain,
        });
        setUser(res.user);
      } catch {
        // ignore
      }
    }
  }

  async function recordLabRun(labId: string) {
    const already = localState.labsCompleted.includes(labId);
    setLocalState((prev) => ({
      ...prev,
      xp: already ? prev.xp : prev.xp + 40,
      labsCompleted: already ? prev.labsCompleted : [...prev.labsCompleted, labId],
    }));

    if (liveDb && user) {
      try {
        const res = await pcApi.syncProgress({ labId });
        setUser(res.user);
      } catch {
        // ignore
      }
    }
  }

  async function login(username: string, password: string) {
    const res = await pcApi.login({ username, password });
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }

  async function register(payload: { username: string; password: string; fullName: string; targetLevel: PcLevelId }) {
    const res = await pcApi.register(payload);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }

  function logout() {
    setToken(null);
    setUser(null);
  }

  return (
    <ProgressContext.Provider
      value={{
        user,
        liveDb,
        dbMode,
        activeLevel,
        xp,
        completedLessons,
        quizScores,
        labsCompleted,
        setActiveLevel,
        recordLessonQuiz,
        recordLabRun,
        login,
        register,
        logout,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
