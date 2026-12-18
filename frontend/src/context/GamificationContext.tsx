import React, { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode } from 'react';
import confetti from 'canvas-confetti';
import { DailyQuest, Achievement } from '../types';
import { INITIAL_DAILY_QUESTS } from '../data/mockData';
import { api } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { useStudy } from './StudyContext';

interface GamificationContextType {
  xp: number;
  level: number;
  xpInCurrentLevel: number;
  xpNeededForNextLevel: number;
  progressPercent: number;
  streak: number;
  dailyGoal: number;
  setDailyGoal: (goal: number) => void;
  dailyQuests: DailyQuest[];
  achievements: Achievement[];
  gainXp: (amount: number, reason: string) => void;
  applyServerXp: (newTotalXp: number, xpEarned: number, reason: string, newStreak?: number) => void;
  refreshDailyQuests: () => Promise<void>;
  refreshAchievements: () => Promise<void>;
  triggerCelebration: () => void;
  incrementQuestProgress: (questId: string, amount?: number) => void;
}

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

const readDailyQuests = (questsKey: string, dateKey: string): DailyQuest[] => {
  try {
    const saved = localStorage.getItem(questsKey);
    if (localStorage.getItem(dateKey) === new Date().toLocaleDateString('en-CA') && saved) {
      return JSON.parse(saved);
    }
  } catch {
    // fallback default
  }
  return INITIAL_DAILY_QUESTS.map(q => ({ ...q, current: 0, completed: false }));
};

export const GamificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { record } = useStudy();

  const userScope = user ? `${localStorage.getItem('nihongo_quest_token') ? 'db' : 'demo'}:${user.id}` : 'guest';
  const xpKey = `nq_xp_v2:${userScope}`;
  const goalKey = `nq_daily_goal:${userScope}`;
  const questsKey = `nq_daily_quests:${userScope}`;
  const questDateKey = `nq_quest_date:${userScope}`;

  const readXp = useCallback(
    () => Math.max(user?.xp || 0, Number(localStorage.getItem(xpKey) || 0)),
    [user?.xp, xpKey]
  );

  const [xp, setXp] = useState<number>(() => readXp());
  const [streak, setStreak] = useState<number>(user?.streak ?? 0);
  const [dailyGoal, setDailyGoal] = useState<number>(() => {
    const saved = localStorage.getItem(goalKey);
    return saved ? parseInt(saved, 10) || 10 : (user?.daily_goal_words || 10);
  });
  const [dailyQuests, setDailyQuests] = useState<DailyQuest[]>(() => readDailyQuests(questsKey, questDateKey));
  const questsRef = useRef(dailyQuests);
  const xpRef = useRef(xp);
  const [achievements, setAchievements] = useState<Achievement[]>(() => api.gamification.getAchievements());

  const handleSetDailyGoal = useCallback((goal: number) => {
    setDailyGoal(goal);
    localStorage.setItem(goalKey, goal.toString());
  }, [goalKey]);

  const refreshDailyQuests = useCallback(async () => {
    if (!localStorage.getItem('nihongo_quest_token')) return;
    try {
      const serverQuests = await api.quests.getDailyQuests();
      if (Array.isArray(serverQuests) && serverQuests.length > 0) {
        questsRef.current = serverQuests;
        setDailyQuests(serverQuests);
      }
    } catch {
      // Giữ trạng thái hiện tại nếu tạm mất kết nối
    }
  }, []);

  const refreshAchievements = useCallback(async () => {
    try {
      const list = await api.gamification.fetchAchievements();
      setAchievements(list);
    } catch {
      // ignore
    }
  }, []);

  // Đồng bộ với user state khi đổi tài khoản / refreshUser
  useEffect(() => {
    const current = readXp();
    xpRef.current = current;
    setXp(current);
    setStreak(user?.streak ?? 0);

    const savedGoal = localStorage.getItem(goalKey);
    setDailyGoal(savedGoal ? parseInt(savedGoal, 10) || 10 : (user?.daily_goal_words || 10));

    const loadedQuests = readDailyQuests(questsKey, questDateKey);
    questsRef.current = loadedQuests;
    setDailyQuests(loadedQuests);

    let active = true;
    api.gamification.fetchAchievements().then(list => {
      if (active) setAchievements(list);
    }).catch(() => {});

    if (user && localStorage.getItem('nihongo_quest_token')) {
      api.quests.getDailyQuests().then(serverQuests => {
        if (active && Array.isArray(serverQuests) && serverQuests.length > 0) {
          questsRef.current = serverQuests;
          setDailyQuests(serverQuests);
        }
      }).catch(() => {});
    }

    return () => { active = false; };
  }, [user, readXp, goalKey, questsKey, questDateKey]);

  // Lưu quests vào local theo từng tài khoản
  useEffect(() => {
    localStorage.setItem(questsKey, JSON.stringify(dailyQuests));
    localStorage.setItem(questDateKey, new Date().toLocaleDateString('en-CA'));
  }, [dailyQuests, questsKey, questDateKey]);

  // Tính toán level: Mỗi 100 XP là 1 cấp độ
  const level = Math.floor(xp / 100) + 1;
  const xpInCurrentLevel = xp % 100;
  const xpNeededForNextLevel = 100;
  const progressPercent = Math.min(Math.round((xpInCurrentLevel / xpNeededForNextLevel) * 100), 100);

  const triggerCelebration = useCallback(() => {
    confetti({
      particleCount: 30,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#b83a3a', '#d3ad91', '#a8b8ac']
    });
  }, []);

  const gainXp = useCallback((amount: number, reason: string) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    const oldLevel = Math.floor(xpRef.current / 100) + 1;
    const newXp = xpRef.current + amount;
    xpRef.current = newXp;
    const newLevel = Math.floor(newXp / 100) + 1;

    setXp(newXp);
    localStorage.setItem(xpKey, String(newXp));
    if (!/trắc nghiệm bảng chữ cái|ôn tập từ vựng|bài tập ngữ pháp/i.test(reason)) {
      record({ kind: 'activity', title: reason.replace(/!+$/g, '') });
    }

    // Đồng bộ XP về MySQL nếu đã đăng nhập
    if (localStorage.getItem('nihongo_quest_token')) {
      void api.gamification.addXp(amount, reason).then(res => {
        if (res.synced && res.currentXp > xpRef.current) {
          xpRef.current = res.currentXp;
          setXp(res.currentXp);
          localStorage.setItem(xpKey, String(res.currentXp));
        }
      });
    }

    showToast(`+${amount} XP: ${reason}`, 'success');

    if (newLevel > oldLevel) {
      triggerCelebration();
      showToast(`Bạn đã đạt cấp độ ${newLevel}.`, 'info');
    }
  }, [xpKey, record, showToast, triggerCelebration]);

  const applyServerXp = useCallback((newTotalXp: number, xpEarned: number, reason: string, newStreak?: number) => {
    const oldLevel = Math.floor(xpRef.current / 100) + 1;
    const safeTotal = Number.isFinite(newTotalXp) ? Math.max(newTotalXp, xpRef.current) : xpRef.current + Math.max(0, xpEarned);
    xpRef.current = safeTotal;
    const newLevel = Math.floor(safeTotal / 100) + 1;

    setXp(safeTotal);
    localStorage.setItem(xpKey, String(safeTotal));
    if (typeof newStreak === 'number' && Number.isFinite(newStreak)) {
      setStreak(newStreak);
    }

    if (xpEarned > 0) {
      if (!/trắc nghiệm bảng chữ cái|ôn tập từ vựng|bài tập ngữ pháp/i.test(reason)) {
        record({ kind: 'activity', title: reason.replace(/!+$/g, '') });
      }
      showToast(`+${xpEarned} XP: ${reason}`, 'success');
    }

    if (newLevel > oldLevel) {
      triggerCelebration();
      showToast(`Bạn đã đạt cấp độ ${newLevel}.`, 'info');
    }
  }, [xpKey, record, showToast, triggerCelebration]);

  const incrementQuestProgress = useCallback((questId: string, amount: number = 1) => {
    if (localStorage.getItem('nihongo_quest_token')) {
      void refreshDailyQuests();
      return;
    }
    const previous = questsRef.current;
    const quest = previous.find(q => q.id === questId);
    if (!quest || quest.completed) return;
    const current = Math.min(quest.current + amount, quest.target);
    const completed = current >= quest.target;
    const next = previous.map(q => q.id === questId ? { ...q, current, completed } : q);
    questsRef.current = next;
    setDailyQuests(next);
    if (completed) {
      gainXp(quest.xp_reward, `Hoàn thành nhiệm vụ: ${quest.title}`);
      triggerCelebration();
    }
  }, [gainXp, triggerCelebration, refreshDailyQuests]);

  return (
    <GamificationContext.Provider
      value={{
        xp,
        level,
        xpInCurrentLevel,
        xpNeededForNextLevel,
        progressPercent,
        streak,
        dailyGoal,
        setDailyGoal: handleSetDailyGoal,
        dailyQuests,
        achievements,
        gainXp,
        applyServerXp,
        refreshDailyQuests,
        refreshAchievements,
        triggerCelebration,
        incrementQuestProgress
      }}
    >
      {children}
    </GamificationContext.Provider>
  );
};

export const useGamification = () => {
  const context = useContext(GamificationContext);
  if (!context) throw new Error('useGamification must be used within GamificationProvider');
  return context;
};
