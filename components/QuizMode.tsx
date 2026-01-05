import React, { useState, useEffect, useRef } from 'react';
import { Question, PracticeSet, QuizConfig } from '../types';
import { generateQuestionsForSet } from '../services/gemini';
import { ChevronRight, AlertCircle, Lightbulb, Check, X, BrainCircuit, Timer, Clock, Eye, BarChart2 } from 'lucide-react';

interface QuizModeProps {
  set: PracticeSet;
  config: QuizConfig;
  onComplete: (score: number) => void;
  onExit: () => void;
}

export const QuizMode: React.FC<QuizModeProps> = ({ set, config, onComplete, onExit }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // State for answer lifecycle
  const [isAnswered, setIsAnswered] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({}); // questionId -> isCorrect

  // Timer State
  const [timeLeft, setTimeLeft] = useState(config.isTimed ? (config.timeLimitSeconds || 300) : 0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const loadQuestions = async () => {
      setLoading(true);
      try {
        const shouldGenerate = config.topic !== 'All' || !set.questions || set.questions.length === 0;
        const qs = shouldGenerate
          ? await generateQuestionsForSet(set.id, 20, config.topic, config.gradeLevel)
          : set.questions!;

        setQuestions(qs);

        if (config.isTimed) {
          setTimeLeft(qs.length * 180);
        }

      } catch (e) {
        console.error("Failed to load", e);
      } finally {
        setLoading(false);
      }
    };
    loadQuestions();
  }, [set, config.topic, config.isTimed, config.gradeLevel]);

  useEffect(() => {
    if (config.isTimed && !loading && questions.length > 0 && timeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            handleFinish(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [config.isTimed, loading, questions.length, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleOptionSelect = (option: string) => {
    if (selectedOption || isAnswered) return;
    setSelectedOption(option);
  };

  const checkAnswer = () => {
    if (!selectedOption) return;

    const currentQ = questions[currentQuestionIndex];
    const isCorrect = selectedOption === currentQ.correctAnswer;

    setAnswers(prev => ({ ...prev, [currentQ.id]: isCorrect }));
    if (isCorrect) setScore(prev => prev + 1);

    setIsAnswered(true);

    // In Practice mode (non-timed), auto-show explanation to help learning
    if (!config.isTimed) {
      setShowExplanation(true);
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setShowExplanation(false);
    } else {
      handleFinish();
    }
  };

  const handleFinish = (isTimeout = false) => {
    if (timerRef.current) clearInterval(timerRef.current);
    const finalScore = Object.values(answers).filter(Boolean).length;
    let percentage = Math.round((finalScore / questions.length) * 100);
    onComplete(percentage);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="w-16 h-16 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mb-6"></div>
        <h2 className="text-2xl font-display font-bold text-gray-800 mb-2">Generating Challenges...</h2>
        <p className="text-gray-500 max-w-md">
          Creating {config.topic === 'All' ? 'mixed' : config.topic} problems for you.
        </p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="text-center py-20">
        <AlertCircle size={48} className="mx-auto text-red-500 mb-4" />
        <h3 className="text-xl font-bold text-gray-800">Something went wrong</h3>
        <button onClick={onExit} className="mt-4 px-6 py-2 bg-gray-200 rounded-full font-bold">Back to Dashboard</button>
      </div>
    );
  }

  const currentQ = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 md:py-8">
      {/* Top Bar: Progress & Timer */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex-1">
          <div className="flex justify-between text-sm font-bold text-gray-500 mb-2">
            <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
            <button onClick={onExit} className="text-gray-400 hover:text-gray-600">Quit</button>
          </div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-500 transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {config.isTimed && (
          <div className={`
             flex items-center gap-2 px-4 py-2 rounded-xl font-mono font-bold text-xl shadow-sm border-2
             ${timeLeft < 60 ? 'bg-red-50 text-red-600 border-red-200 animate-pulse' : 'bg-white text-gray-700 border-gray-200'}
           `}>
            <Clock size={20} />
            {formatTime(timeLeft)}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Question Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
              <BrainCircuit size={100} className="text-brand-500" />
            </div>

            <div className="flex gap-3 mb-4 relative z-10">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide flex items-center gap-1 border
                ${currentQ.difficulty === 'Challenging' ? 'bg-red-50 text-red-700 border-red-200' :
                  currentQ.difficulty === 'Hard' ? 'bg-orange-50 text-orange-700 border-orange-200' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
                <BarChart2 size={14} />
                {currentQ.difficulty}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-gray-100 text-gray-600 border border-gray-200">
                {currentQ.topic}
              </span>
            </div>

            <h2 className="text-2xl font-medium text-gray-900 leading-relaxed mb-8 relative z-10">
              {currentQ.text}
            </h2>

            <div className="space-y-3 relative z-10">
              {currentQ.options.map((option, idx) => {
                const isSelected = selectedOption === option;
                const isCorrect = option === currentQ.correctAnswer;

                let optionClass = "border-gray-200 hover:border-brand-400 hover:bg-brand-50";

                // Styling Logic:
                // If answered:
                // - Always highlight correct answer in green.
                // - If selected wrong, highlight selected in red.
                // - Fade others.
                if (isAnswered) {
                  if (isCorrect) {
                    optionClass = "border-green-500 bg-green-50 text-green-900 ring-1 ring-green-500";
                  } else if (isSelected && !isCorrect) {
                    optionClass = "border-red-500 bg-red-50 text-red-900 ring-1 ring-red-500";
                  } else {
                    optionClass = "border-gray-100 opacity-50";
                  }
                } else if (isSelected) {
                  optionClass = "border-brand-600 bg-brand-50 ring-1 ring-brand-600";
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleOptionSelect(option)}
                    disabled={isAnswered}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between group ${optionClass}`}
                  >
                    <span className="font-medium text-lg">{option}</span>
                    {/* Show icons immediately if answered */}
                    {isAnswered && isCorrect && <Check className="text-green-600" size={20} />}
                    {isAnswered && isSelected && !isCorrect && <X className="text-red-600" size={20} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Area */}
          <div className="flex justify-end gap-3">
            {!isAnswered ? (
              <button
                onClick={checkAnswer}
                disabled={!selectedOption}
                className={`
                  px-8 py-4 rounded-2xl font-bold text-lg flex items-center gap-2 shadow-lg transition-all
                  ${!selectedOption
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-brand-600 text-white hover:bg-brand-700 hover:scale-105 shadow-brand-200'}
                `}
              >
                Check Answer
              </button>
            ) : (
              <>
                {!showExplanation && (
                  <button
                    onClick={() => setShowExplanation(true)}
                    className="px-6 py-4 bg-white border-2 border-brand-200 text-brand-700 rounded-2xl font-bold text-lg flex items-center gap-2 hover:bg-brand-50 transition-all"
                  >
                    <Eye size={20} />
                    <span className="hidden sm:inline">Show</span> Explanation
                  </button>
                )}
                <button
                  onClick={isLastQuestion ? () => handleFinish() : nextQuestion}
                  className="px-8 py-4 bg-brand-600 text-white rounded-2xl font-bold text-lg flex items-center gap-2 hover:bg-brand-700 hover:scale-105 shadow-lg shadow-brand-200 transition-all"
                >
                  {isLastQuestion ? 'Finish Set' : 'Next'}
                  <ChevronRight size={24} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Sidebar / Explanation */}
        <div className="lg:col-span-1">
          {showExplanation ? (
            <div className="bg-white rounded-3xl p-6 border-2 border-brand-100 shadow-sm h-full animate-fade-in">
              <div className="flex items-center gap-2 text-brand-700 font-bold mb-4">
                <Lightbulb size={24} className="fill-brand-200" />
                <h3>Explanation</h3>
              </div>
              <div className="prose prose-blue prose-sm text-gray-600">
                <p className="whitespace-pre-line">{currentQ.explanation}</p>
              </div>
              <div className="mt-6 pt-6 border-t border-gray-100">
                <p className="text-xs text-gray-400 font-semibold uppercase">Key Concept</p>
                <p className="text-gray-800 font-bold">{currentQ.topic}</p>
              </div>
            </div>
          ) : (
            <div className="hidden lg:block bg-brand-50 rounded-3xl p-6 border border-brand-100 h-full text-center">
              <div className="h-full flex flex-col items-center justify-center text-brand-300">
                {isAnswered ? (
                  <div className="animate-fade-in">
                    {answers[currentQ.id] ? (
                      <Check size={48} className="mx-auto mb-4 text-green-500" />
                    ) : (
                      <X size={48} className="mx-auto mb-4 text-red-500" />
                    )}
                    <p className="font-display font-bold text-xl text-gray-700 mb-2">
                      {answers[currentQ.id] ? 'Correct!' : 'Incorrect'}
                    </p>
                    <button
                      onClick={() => setShowExplanation(true)}
                      className="text-brand-600 font-bold underline hover:text-brand-800"
                    >
                      See why
                    </button>
                  </div>
                ) : config.isTimed ? (
                  <>
                    <Timer size={48} className="mb-4 opacity-50 animate-pulse" />
                    <p className="font-display font-bold text-xl text-brand-800 opacity-50">Keep moving!<br />Time is ticking.</p>
                  </>
                ) : (
                  <>
                    <BrainCircuit size={48} className="mb-4 opacity-50" />
                    <p className="font-display font-bold text-xl text-brand-800 opacity-50">Solve to reveal<br />the logic</p>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};