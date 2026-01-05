import React from 'react';
import { GradeLevel, GRADE_LEVELS } from '../types';
import { GraduationCap, ChevronDown } from 'lucide-react';

interface GradeLevelSelectorProps {
    selectedGrade: GradeLevel;
    onSelectGrade: (grade: GradeLevel) => void;
}

export const GradeLevelSelector: React.FC<GradeLevelSelectorProps> = ({
    selectedGrade,
    onSelectGrade
}) => {
    const selectedConfig = GRADE_LEVELS.find(g => g.id === selectedGrade)!;

    return (
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-6 p-4 bg-gradient-to-r from-brand-50 to-purple-50 rounded-2xl border border-brand-100">
            <div className="flex items-center gap-2 text-brand-700">
                <GraduationCap size={24} />
                <span className="font-bold text-sm uppercase tracking-wide">Select Your Level</span>
            </div>

            <div className="relative flex-1 w-full sm:w-auto">
                <select
                    value={selectedGrade}
                    onChange={(e) => onSelectGrade(e.target.value as GradeLevel)}
                    className="w-full sm:w-auto appearance-none bg-white border-2 border-brand-200 rounded-xl px-4 py-3 pr-10 font-bold text-gray-800 cursor-pointer hover:border-brand-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none transition-all"
                >
                    {GRADE_LEVELS.map((grade) => (
                        <option key={grade.id} value={grade.id}>
                            {grade.label} - {grade.description}
                        </option>
                    ))}
                </select>
                <ChevronDown
                    size={20}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-500 pointer-events-none"
                />
            </div>

            <div className="hidden md:block text-sm text-gray-500">
                <span className="font-semibold">{selectedConfig.ageRange}</span>
            </div>
        </div>
    );
};
