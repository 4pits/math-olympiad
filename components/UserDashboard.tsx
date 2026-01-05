import React from 'react';
import { PracticeSet, GradeLevel, GRADE_LEVELS } from '../types';
import { Trophy, Star, Target, TrendingUp, BookOpen, Award, Zap } from 'lucide-react';

interface UserDashboardProps {
    user: { name: string; email: string; picture: string };
    sets: PracticeSet[];
    totalStars: number;
    selectedGrade: GradeLevel;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ user, sets, totalStars, selectedGrade }) => {
    // Calculate stats
    const completedSets = sets.filter(s => s.highScore !== undefined).length;
    const totalSets = sets.length;
    const unlockedSets = sets.filter(s => !s.isLocked).length;

    const averageScore = completedSets > 0
        ? Math.round(sets.filter(s => s.highScore !== undefined).reduce((sum, s) => sum + (s.highScore || 0), 0) / completedSets)
        : 0;

    const perfectSets = sets.filter(s => s.highScore !== undefined && s.highScore >= 90).length;
    const totalQuestions = completedSets * 20; // 20 questions per set

    const gradeLabel = GRADE_LEVELS.find(g => g.id === selectedGrade)?.label || selectedGrade;

    // Get recent activity (last 5 completed sets)
    const recentSets = sets
        .filter(s => s.highScore !== undefined)
        .slice(-5)
        .reverse();

    return (
        <div className="bg-gradient-to-br from-brand-50 to-purple-50 rounded-3xl p-6 mb-8 border border-brand-100">
            {/* User Header */}
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-brand-100">
                <img
                    src={user.picture}
                    alt={user.name}
                    className="w-16 h-16 rounded-full border-4 border-white shadow-lg"
                />
                <div className="flex-1">
                    <h2 className="text-2xl font-display font-bold text-gray-900">
                        Welcome back, {user.name.split(' ')[0]}! 👋
                    </h2>
                    <p className="text-gray-500">
                        Practicing {gradeLabel} • {completedSets} sets completed
                    </p>
                </div>
                <div className="hidden md:flex items-center gap-2 bg-yellow-100 text-yellow-700 px-4 py-2 rounded-full">
                    <Star size={24} className="fill-yellow-500" />
                    <span className="text-2xl font-bold">{totalStars}</span>
                    <span className="text-sm font-semibold">STARS</span>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-2 text-blue-600 mb-2">
                        <Target size={20} />
                        <span className="text-xs font-bold uppercase">Average Score</span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{averageScore}%</p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-2 text-green-600 mb-2">
                        <BookOpen size={20} />
                        <span className="text-xs font-bold uppercase">Questions Done</span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{totalQuestions}</p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-2 text-purple-600 mb-2">
                        <TrendingUp size={20} />
                        <span className="text-xs font-bold uppercase">Progress</span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{completedSets}/{totalSets}</p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-2 text-orange-600 mb-2">
                        <Award size={20} />
                        <span className="text-xs font-bold uppercase">Perfect Sets</span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{perfectSets}</p>
                </div>
            </div>

            {/* Recent Activity */}
            {recentSets.length > 0 && (
                <div>
                    <h3 className="text-sm font-bold text-gray-500 uppercase mb-3 flex items-center gap-2">
                        <Zap size={16} className="text-brand-500" />
                        Recent Activity
                    </h3>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                        {recentSets.map((set) => (
                            <div
                                key={set.id}
                                className="flex-shrink-0 bg-white rounded-xl p-3 border border-gray-100 shadow-sm min-w-[140px]"
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-bold text-gray-400">Set {set.id}</span>
                                    <div className="flex">
                                        {[...Array(set.starsEarned || 0)].map((_, i) => (
                                            <Star key={i} size={12} className="fill-yellow-400 text-yellow-400" />
                                        ))}
                                    </div>
                                </div>
                                <p className={`text-2xl font-bold ${(set.highScore || 0) >= 70 ? 'text-green-600' :
                                        (set.highScore || 0) >= 50 ? 'text-yellow-600' : 'text-red-500'
                                    }`}>
                                    {set.highScore}%
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
