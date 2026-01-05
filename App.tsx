import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { QuizMode } from './components/QuizMode';
import { LoginRequiredModal } from './components/LoginRequiredModal';
import { AdminDashboard, isAdmin } from './components/AdminDashboard';
import { AppState, PracticeSet, MathTopic, QuizConfig, User, GradeLevel } from './types';
import { Medal, ArrowLeft, RotateCcw, Zap } from 'lucide-react';

// Initialize 50 sets of data structure
const INITIAL_SETS: PracticeSet[] = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  title: `Practice Set ${i + 1}`,
  description: i === 0
    ? "Introductory problems covering basic Logic and Arithmetic patterns."
    : i % 5 === 0
      ? "Challenge Set! High difficulty problems designed to test endurance."
      : "Mixed bag of Geometry, Combinatorics, and Word Problems.",
  isLocked: i > 0, // Unlock only first one initially
  totalQuestions: 20,
  highScore: undefined,
  starsEarned: 0
}));

export default function App() {
  const [appState, setAppState] = useState<AppState>(AppState.DASHBOARD);
  const [sets, setSets] = useState<PracticeSet[]>(INITIAL_SETS);
  const [currentSet, setCurrentSet] = useState<PracticeSet | null>(null);
  const [totalStars, setTotalStars] = useState(0);

  // New States for Features
  const [selectedTopic, setSelectedTopic] = useState<MathTopic>('All');
  const [isTimedMode, setIsTimedMode] = useState(false);

  // Load saved user from localStorage for session persistence
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('mathOlympus_user');
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch {
        return null;
      }
    }
    return null;
  });

  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>('grades-3-4');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [pendingSet, setPendingSet] = useState<PracticeSet | null>(null);

  // Load progress based on user
  useEffect(() => {
    // Determine storage key
    const storageKey = user
      ? `mathOlympus_progress_${user.email}`
      : 'mathOlympus_progress_guest';

    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.sets) setSets(parsed.sets);
        if (parsed.stars) setTotalStars(parsed.stars);
      } catch (e) {
        console.error("Failed to parse progress", e);
        // Fallback to initial if corrupt
        setSets(INITIAL_SETS);
        setTotalStars(0);
      }
    } else {
      // If no save exists for this user/guest, reset to defaults
      setSets(INITIAL_SETS);
      setTotalStars(0);
    }
  }, [user]); // Re-run when user changes

  const saveProgress = (newSets: PracticeSet[], newStars: number) => {
    const storageKey = user
      ? `mathOlympus_progress_${user.email}`
      : 'mathOlympus_progress_guest';

    localStorage.setItem(storageKey, JSON.stringify({ sets: newSets, stars: newStars }));
  };

  const handleSelectSet = (set: PracticeSet) => {
    // Require login before starting any quiz
    if (!user) {
      setPendingSet(set);
      setShowLoginModal(true);
      return;
    }
    setCurrentSet(set);
    setAppState(AppState.PRACTICE);
  };

  const handleQuizComplete = (percentage: number) => {
    if (!currentSet) return;

    // Logic to unlock next set if score > 50%
    const nextSetId = currentSet.id + 1;
    let earnedStarsThisRun = 0;
    if (percentage >= 90) earnedStarsThisRun = 3;
    else if (percentage >= 70) earnedStarsThisRun = 2;
    else if (percentage >= 50) earnedStarsThisRun = 1;

    // Bonus for Timed Mode
    if (isTimedMode && percentage >= 60) {
      earnedStarsThisRun += 1;
    }

    let starsAdded = 0;

    // Update sets state
    const updatedSets = sets.map(s => {
      // Update current set score and stars
      if (s.id === currentSet.id) {
        const previousStars = s.starsEarned || 0;
        const newStarsEarned = Math.max(previousStars, earnedStarsThisRun);
        starsAdded = newStarsEarned - previousStars;

        return {
          ...s,
          highScore: Math.max(s.highScore || 0, percentage),
          starsEarned: newStarsEarned
        };
      }
      // Unlock next set
      if (s.id === nextSetId && percentage >= 50) {
        return { ...s, isLocked: false };
      }
      return s;
    });

    const newTotalStars = totalStars + starsAdded;

    setSets(updatedSets);
    setTotalStars(newTotalStars);
    saveProgress(updatedSets, newTotalStars);

    setAppState(AppState.SUMMARY);
  };

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    // Persist user session
    localStorage.setItem('mathOlympus_user', JSON.stringify(loggedInUser));
    setShowLoginModal(false);

    // If there was a pending set, start it now
    if (pendingSet) {
      setCurrentSet(pendingSet);
      setPendingSet(null);
      setAppState(AppState.PRACTICE);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('mathOlympus_user');
  };

  const SummaryView = () => (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-4 animate-fade-in">
      <div className="bg-white p-8 md:p-12 rounded-3xl shadow-xl border-b-4 border-gray-200 text-center max-w-lg w-full">
        <div className={`
          w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6
          ${isTimedMode ? 'bg-orange-100 text-orange-500' : 'bg-yellow-100 text-yellow-500'}
        `}>
          {isTimedMode ? <Zap size={48} fill="currentColor" /> : <Medal size={48} />}
        </div>

        <h2 className="text-3xl font-display font-bold text-gray-900 mb-2">
          {isTimedMode ? 'Challenge Complete!' : 'Set Complete!'}
        </h2>
        <p className="text-gray-500 mb-8">
          {isTimedMode ? 'You raced against the clock!' : 'Great job exercising your brain.'}
        </p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-gray-50 p-4 rounded-2xl">
            <span className="block text-sm text-gray-500 font-bold uppercase">Accuracy</span>
            <span className="text-2xl font-bold text-brand-600">{currentSet?.highScore || 0}%</span>
          </div>
          <div className="bg-gray-50 p-4 rounded-2xl">
            <span className="block text-sm text-gray-500 font-bold uppercase">Status</span>
            <span className="text-2xl font-bold text-green-600">
              {(currentSet?.highScore || 0) >= 50 ? 'Passed' : 'Try Again'}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={() => setAppState(AppState.DASHBOARD)}
            className="w-full py-4 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft size={20} /> Back to Dashboard
          </button>
          <button
            onClick={() => setAppState(AppState.PRACTICE)}
            className="w-full py-4 bg-white border-2 border-brand-100 text-brand-600 rounded-xl font-bold hover:bg-brand-50 transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw size={20} /> Retry Set
          </button>
        </div>
      </div>
    </div>
  );

  const quizConfig: QuizConfig = {
    isTimed: isTimedMode,
    topic: selectedTopic,
    gradeLevel: selectedGrade,
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-900">
      <Header
        totalStars={totalStars}
        user={user}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onAdminClick={() => setAppState(AppState.ADMIN)}
      />

      <main>
        {appState === AppState.DASHBOARD && (
          <Dashboard
            sets={sets}
            onSelectSet={handleSelectSet}
            selectedTopic={selectedTopic}
            onSelectTopic={setSelectedTopic}
            isTimedMode={isTimedMode}
            onToggleTimedMode={setIsTimedMode}
            selectedGrade={selectedGrade}
            onSelectGrade={setSelectedGrade}
            user={user}
            totalStars={totalStars}
          />
        )}

        {appState === AppState.PRACTICE && currentSet && (
          <QuizMode
            set={currentSet}
            config={quizConfig}
            onComplete={handleQuizComplete}
            onExit={() => setAppState(AppState.DASHBOARD)}
          />
        )}

        {appState === AppState.SUMMARY && <SummaryView />}

        {appState === AppState.ADMIN && user && isAdmin(user.email) && (
          <AdminDashboard
            onBack={() => setAppState(AppState.DASHBOARD)}
            adminEmail={user.email}
          />
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 py-8 mt-12 text-center text-gray-400 text-sm">
        <p>© 2026 MathOlympus Powered by CentralParkAI.</p>
        <p className="mt-2">Practicing for Math Kangaroo, MOEMS, and AMC 8.</p>
      </footer>

      {/* Login Required Modal */}
      {showLoginModal && (
        <LoginRequiredModal
          onLogin={handleLogin}
          onClose={() => {
            setShowLoginModal(false);
            setPendingSet(null);
          }}
        />
      )}
    </div>
  );
}