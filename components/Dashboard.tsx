import React from 'react';
import { PracticeSet, MathTopic, GradeLevel, GRADE_LEVELS, User } from '../types';
import { Play, Lock, CheckCircle, BrainCircuit, Timer, Filter, Sparkles } from 'lucide-react';
import { GradeLevelSelector } from './GradeLevelSelector';
import { UserDashboard } from './UserDashboard';

interface DashboardProps {
  sets: PracticeSet[];
  onSelectSet: (set: PracticeSet) => void;
  selectedTopic: MathTopic;
  onSelectTopic: (topic: MathTopic) => void;
  isTimedMode: boolean;
  onToggleTimedMode: (isTimed: boolean) => void;
  selectedGrade: GradeLevel;
  onSelectGrade: (grade: GradeLevel) => void;
  user: User | null;
  totalStars: number;
}

const TOPICS: MathTopic[] = ['All', 'Logic', 'Geometry', 'Arithmetic', 'Combinatorics', 'Word Problem'];

export const Dashboard: React.FC<DashboardProps> = ({
  sets,
  onSelectSet,
  selectedTopic,
  onSelectTopic,
  isTimedMode,
  onToggleTimedMode,
  selectedGrade,
  onSelectGrade,
  user,
  totalStars
}) => {
  const gradeConfig = GRADE_LEVELS.find(g => g.id === selectedGrade)!;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* User Dashboard for logged-in users */}
      {user && (
        <UserDashboard
          user={user}
          sets={sets}
          totalStars={totalStars}
          selectedGrade={selectedGrade}
        />
      )}

      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
          Ready to become a <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-accent-purple">Math Champion?</span>
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Complete these 50 challenging sets to master {gradeConfig.label} Olympiad Math ({gradeConfig.description}).
          Each set contains unique AI-generated problems.
        </p>
      </div>

      {/* Grade Level Selector */}
      <GradeLevelSelector
        selectedGrade={selectedGrade}
        onSelectGrade={onSelectGrade}
      />

      {/* Controls Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 mb-8 flex flex-col md:flex-row items-center justify-between gap-4 sticky top-20 z-40">

        {/* Topic Filter */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-hide">
          <div className="text-gray-400 mr-2 flex-shrink-0">
            <Filter size={20} />
          </div>
          {TOPICS.map(topic => (
            <button
              key={topic}
              onClick={() => onSelectTopic(topic)}
              className={`
                px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all
                ${selectedTopic === topic
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}
              `}
            >
              {topic}
            </button>
          ))}
        </div>

        {/* Timed Mode Toggle */}
        <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl border border-slate-200 w-full md:w-auto justify-center">
          <span className={`text-sm font-bold ${!isTimedMode ? 'text-brand-600' : 'text-gray-400'}`}>Practice</span>
          <button
            onClick={() => onToggleTimedMode(!isTimedMode)}
            className={`
               w-12 h-7 rounded-full transition-colors relative
               ${isTimedMode ? 'bg-accent-orange' : 'bg-gray-300'}
             `}
          >
            <div className={`
               w-5 h-5 bg-white rounded-full absolute top-1 transition-transform shadow-sm
               ${isTimedMode ? 'left-6' : 'left-1'}
             `} />
          </button>
          <span className={`text-sm font-bold flex items-center gap-1 ${isTimedMode ? 'text-accent-orange' : 'text-gray-400'}`}>
            <Timer size={14} /> Timed
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {sets.map((set) => (
          <button
            key={set.id}
            onClick={() => !set.isLocked && onSelectSet(set)}
            disabled={set.isLocked}
            className={`
              relative group flex flex-col p-6 rounded-2xl border-2 text-left transition-all duration-300
              ${set.isLocked
                ? 'bg-gray-50 border-gray-200 cursor-not-allowed opacity-75'
                : 'bg-white border-gray-200 hover:border-brand-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer'}
            `}
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`
                w-12 h-12 rounded-xl flex items-center justify-center text-xl font-display font-bold relative overflow-hidden
                ${set.isLocked ? 'bg-gray-200 text-gray-400' : 'bg-brand-50 text-brand-600 group-hover:bg-brand-600 group-hover:text-white transition-colors'}
              `}>
                {isTimedMode && !set.isLocked && (
                  <div className="absolute inset-0 bg-accent-orange opacity-10 animate-pulse"></div>
                )}
                {set.id}
              </div>
              {set.highScore !== undefined && (
                <div className="flex items-center gap-1 text-yellow-500 bg-yellow-50 px-2 py-1 rounded-md">
                  <CheckCircle size={14} />
                  <span className="text-xs font-bold">{set.highScore}%</span>
                </div>
              )}
            </div>

            <h3 className="text-lg font-bold text-gray-800 mb-1 group-hover:text-brand-700">
              {set.title}
            </h3>
            <p className="text-sm text-gray-500 mb-4 line-clamp-2">
              {selectedTopic !== 'All'
                ? `Practicing ${selectedTopic} problems.`
                : set.description}
            </p>

            <div className="mt-auto flex items-center justify-between text-sm">
              <span className="flex items-center gap-1 text-gray-500 font-medium">
                {selectedTopic !== 'All' ? <Sparkles size={16} className="text-accent-purple" /> : <BrainCircuit size={16} />}
                {set.totalQuestions} Qs
              </span>

              {set.isLocked ? (
                <Lock size={20} className="text-gray-300" />
              ) : (
                <div className={`
                  p-2 rounded-full transition-colors text-white
                  ${isTimedMode
                    ? 'bg-accent-orange shadow-orange-200 shadow-lg group-hover:scale-110'
                    : 'bg-brand-100 text-brand-700 group-hover:bg-brand-600 group-hover:text-white'}
                `}>
                  {isTimedMode ? <Timer size={16} /> : <Play size={16} fill="currentColor" />}
                </div>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
