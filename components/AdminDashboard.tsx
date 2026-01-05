import React, { useState, useEffect } from 'react';
import { UserActivity, GradeLevel, GRADE_LEVELS } from '../types';
import { Users, BookOpen, CheckCircle, Clock, ArrowLeft, Shield, Search } from 'lucide-react';

interface AdminDashboardProps {
    onBack: () => void;
    adminEmail: string;
}

// Admin emails whitelist
const ADMIN_EMAILS = [
    'prayash4prit@gmail.com'
];

export const isAdmin = (email: string | undefined): boolean => {
    if (!email) return false;
    return ADMIN_EMAILS.includes(email.toLowerCase());
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBack, adminEmail }) => {
    const [users, setUsers] = useState<UserActivity[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterGrade, setFilterGrade] = useState<GradeLevel | 'all'>('all');

    useEffect(() => {
        fetchUserActivity();
    }, []);

    const fetchUserActivity = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/admin/users');
            if (response.ok) {
                const data = await response.json();
                setUsers(data);
            } else {
                // Fallback to localStorage for demo
                const mockUsers = getMockUsers();
                setUsers(mockUsers);
            }
        } catch (error) {
            console.error('Failed to fetch users:', error);
            const mockUsers = getMockUsers();
            setUsers(mockUsers);
        } finally {
            setLoading(false);
        }
    };

    const getMockUsers = (): UserActivity[] => {
        // Scan localStorage for any user progress
        const mockData: UserActivity[] = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('mathOlympus_progress_') && key !== 'mathOlympus_progress_guest') {
                const email = key.replace('mathOlympus_progress_', '');
                const data = JSON.parse(localStorage.getItem(key) || '{}');
                const completedSets = (data.sets || []).filter((s: any) => s.highScore !== undefined).length;
                mockData.push({
                    email,
                    name: email.split('@')[0],
                    gradeLevel: 'grades-3-4',
                    sessionsCompleted: completedSets,
                    questionsAttempted: completedSets * 5,
                    correctAnswers: Math.floor(completedSets * 3.5),
                    lastActive: new Date().toISOString()
                });
            }
        }
        return mockData;
    };

    const filteredUsers = users.filter(user => {
        const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesGrade = filterGrade === 'all' || user.gradeLevel === filterGrade;
        return matchesSearch && matchesGrade;
    });

    const totalSessions = users.reduce((sum, u) => sum + u.sessionsCompleted, 0);
    const totalQuestions = users.reduce((sum, u) => sum + u.questionsAttempted, 0);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <button
                        onClick={onBack}
                        className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-2"
                    >
                        <ArrowLeft size={20} />
                        Back to Dashboard
                    </button>
                    <h1 className="text-3xl font-display font-bold text-gray-900 flex items-center gap-3">
                        <Shield className="text-brand-600" size={32} />
                        Admin Dashboard
                    </h1>
                    <p className="text-gray-500 mt-1">Logged in as {adminEmail}</p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-100 rounded-xl">
                            <Users className="text-blue-600" size={24} />
                        </div>
                        <span className="text-gray-500 font-medium">Total Users</span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{users.length}</p>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-green-100 rounded-xl">
                            <BookOpen className="text-green-600" size={24} />
                        </div>
                        <span className="text-gray-500 font-medium">Total Sessions</span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{totalSessions}</p>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-purple-100 rounded-xl">
                            <CheckCircle className="text-purple-600" size={24} />
                        </div>
                        <span className="text-gray-500 font-medium">Questions Attempted</span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{totalQuestions}</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl p-4 mb-6 shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                    />
                </div>
                <select
                    value={filterGrade}
                    onChange={(e) => setFilterGrade(e.target.value as GradeLevel | 'all')}
                    className="px-4 py-2 border border-gray-200 rounded-xl focus:border-brand-500 outline-none"
                >
                    <option value="all">All Grades</option>
                    {GRADE_LEVELS.map(g => (
                        <option key={g.id} value={g.id}>{g.label}</option>
                    ))}
                </select>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="text-left px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wide">User</th>
                                <th className="text-left px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wide">Grade Level</th>
                                <th className="text-center px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wide">Sessions</th>
                                <th className="text-center px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wide">Questions</th>
                                <th className="text-center px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wide">Accuracy</th>
                                <th className="text-left px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wide">Last Active</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                                        No users found matching your criteria.
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user, idx) => {
                                    const accuracy = user.questionsAttempted > 0
                                        ? Math.round((user.correctAnswers / user.questionsAttempted) * 100)
                                        : 0;
                                    const gradeLabel = GRADE_LEVELS.find(g => g.id === user.gradeLevel)?.label || user.gradeLevel;

                                    return (
                                        <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    {user.picture ? (
                                                        <img src={user.picture} alt="" className="w-10 h-10 rounded-full" />
                                                    ) : (
                                                        <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold">
                                                            {user.name.charAt(0).toUpperCase()}
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="font-bold text-gray-800">{user.name}</p>
                                                        <p className="text-sm text-gray-500">{user.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="px-3 py-1 bg-brand-50 text-brand-700 rounded-full text-sm font-medium">
                                                    {gradeLabel}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center font-bold text-gray-800">
                                                {user.sessionsCompleted}
                                            </td>
                                            <td className="px-6 py-4 text-center font-bold text-gray-800">
                                                {user.questionsAttempted}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`font-bold ${accuracy >= 70 ? 'text-green-600' : accuracy >= 50 ? 'text-yellow-600' : 'text-red-500'}`}>
                                                    {accuracy}%
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-500 text-sm">
                                                <div className="flex items-center gap-2">
                                                    <Clock size={14} />
                                                    {new Date(user.lastActive).toLocaleDateString()}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
