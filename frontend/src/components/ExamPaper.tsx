'use client';

import React, { useState } from 'react';
import { IAssignment, IGeneratedPaper, IQuestion } from '../store/useAssessmentStore';
import { BookOpen, RefreshCw, Eye, EyeOff, Sparkles, User, Calendar, Award } from 'lucide-react';
import { useAssessmentStore } from '../store/useAssessmentStore';

interface ExamPaperProps {
  assignment: IAssignment;
  paper: IGeneratedPaper;
  showAnswersInitially?: boolean;
}

export const ExamPaper: React.FC<ExamPaperProps> = ({ assignment, paper, showAnswersInitially = false }) => {
  const [showAnswers, setShowAnswers] = useState<Record<string, boolean>>({});
  const [regeneratingIndex, setRegeneratingIndex] = useState<string | null>(null);
  const { regenerateQuestion } = useAssessmentStore();

  const toggleAnswer = (sectionIdx: number, qIdx: number) => {
    const key = `${sectionIdx}-${qIdx}`;
    setShowAnswers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRegenerateQuestion = async (sectionIdx: number, qIdx: number) => {
    const key = `${sectionIdx}-${qIdx}`;
    setRegeneratingIndex(key);
    try {
      await regenerateQuestion(assignment._id, sectionIdx, qIdx);
    } catch (err) {
      console.error(err);
      alert('Failed to regenerate question. Please try again.');
    } finally {
      setRegeneratingIndex(null);
    }
  };

  const getDifficultyColor = (diff: 'easy' | 'medium' | 'hard') => {
    switch (diff) {
      case 'easy':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'medium':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'hard':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-10 shadow-xl print:bg-white print:border-none print:shadow-none print:p-0 print:text-black">
      {/* Print-Only Academic Header */}
      <div className="hidden print:block text-center border-b-2 border-black pb-4 mb-6">
        <h1 className="text-2xl font-bold uppercase tracking-wide">VEDA ACADEMY OF EXCELLENCE</h1>
        <p className="text-xs text-slate-600 mt-1">AI-Powered Academic Assessment System</p>
      </div>

      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-800 print:border-black gap-4">
        <div>
          <span className="text-xs font-semibold text-violet-400 uppercase tracking-wider print:text-slate-600">
            {assignment.subject}
          </span>
          <h2 className="text-2xl font-bold text-white print:text-black mt-1">
            {assignment.title}
          </h2>
          <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-400 print:text-slate-600">
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              Due: {new Date(assignment.dueDate).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5" />
              {assignment.numQuestions} Questions
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-slate-800/40 border border-slate-700/60 p-3 rounded-xl print:border-black print:bg-transparent">
          <Award className="h-5 w-5 text-amber-400 print:text-black" />
          <div>
            <div className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider">Total Marks</div>
            <div className="text-lg font-bold text-white print:text-black leading-none mt-0.5">{assignment.totalMarks} Points</div>
          </div>
        </div>
      </div>

      {/* Student Details Section (Print-Friendly) */}
      <div className="mt-6 border border-dashed border-slate-800 print:border-black p-4 rounded-xl print:bg-transparent">
        <div className="text-xs font-semibold text-slate-400 print:text-black mb-3 flex items-center gap-1.5 uppercase tracking-wide print:hidden">
          <User className="h-3.5 w-3.5" />
          Student Information Fields
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-white print:text-black">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-400 print:text-black min-w-[70px]">Candidate:</span>
            <span className="flex-1 border-b border-dotted border-slate-700 print:border-black h-5" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-400 print:text-black min-w-[55px]">Roll No:</span>
            <span className="flex-1 border-b border-dotted border-slate-700 print:border-black h-5" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-400 print:text-black min-w-[55px]">Section:</span>
            <span className="flex-1 border-b border-dotted border-slate-700 print:border-black h-5" />
          </div>
        </div>
      </div>

      {/* Questions Sections */}
      <div className="mt-8 space-y-8">
        {paper.sections.map((section, secIdx) => (
          <div key={secIdx} className="space-y-4 print:break-inside-avoid">
            {/* Section Banner */}
            <div className="border-l-4 border-violet-500 pl-3 py-1 bg-slate-800/20 print:bg-transparent print:border-black print:pl-2">
              <h3 className="text-base font-bold text-white print:text-black uppercase tracking-wide">
                {section.title}
              </h3>
              <p className="text-xs text-slate-400 print:text-slate-600 mt-0.5 italic">
                {section.instruction}
              </p>
            </div>

            {/* Questions Grid */}
            <div className="space-y-6">
              {section.questions.map((question, qIdx) => {
                const qKey = `${secIdx}-${qIdx}`;
                const isAnswersVisible = showAnswers[qKey] || showAnswersInitially;

                return (
                  <div
                    key={qIdx}
                    className="relative group p-4 rounded-xl border border-slate-800 bg-slate-900/50 hover:border-slate-700/60 print:bg-transparent print:border-none print:p-0 print:my-4 print:break-inside-avoid transition-all"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-start gap-2.5">
                          <span className="font-bold text-slate-300 print:text-black text-sm select-none">
                            Q{qIdx + 1}.
                          </span>
                          <p className="text-sm font-medium text-slate-100 print:text-black leading-relaxed">
                            {question.question}
                          </p>
                        </div>

                        {/* MCQ Options */}
                        {question.options && question.options.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 ml-6">
                            {question.options.map((opt, oIdx) => (
                              <div
                                key={oIdx}
                                className="flex items-center gap-2 rounded-lg bg-slate-850 px-3 py-2 text-xs text-slate-300 border border-slate-800/40 print:border-none print:bg-transparent print:text-black"
                              >
                                <span className="font-bold text-violet-400 print:text-black select-none">
                                  {String.fromCharCode(65 + oIdx)}.
                                </span>
                                <span>{opt}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Action Buttons (Non-print) */}
                        <div className="flex items-center gap-3 mt-4 ml-6 print:hidden">
                          {question.sampleAnswer && (
                            <button
                              onClick={() => toggleAnswer(secIdx, qIdx)}
                              className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400 hover:text-slate-200 transition-colors"
                            >
                              {isAnswersVisible ? (
                                <>
                                  <EyeOff className="h-3.5 w-3.5" />
                                  Hide Answer Key
                                </>
                              ) : (
                                <>
                                  <Eye className="h-3.5 w-3.5" />
                                  Reveal Answer Key
                                </>
                              )}
                            </button>
                          )}
                          <button
                            onClick={() => handleRegenerateQuestion(secIdx, qIdx)}
                            disabled={regeneratingIndex === qKey}
                            className="flex items-center gap-1.5 text-[11px] font-medium text-violet-400 hover:text-violet-300 disabled:text-slate-600 disabled:pointer-events-none transition-colors"
                          >
                            {regeneratingIndex === qKey ? (
                              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <RefreshCw className="h-3.5 w-3.5" />
                            )}
                            Regenerate
                          </button>
                        </div>

                        {/* Sample Answer Block */}
                        {isAnswersVisible && question.sampleAnswer && (
                          <div className="mt-3 ml-6 p-3 rounded-lg border border-slate-800/60 bg-violet-950/20 text-xs text-slate-300 print:text-black print:border-none print:bg-transparent print:p-0 print:mt-1.5">
                            <div className="font-bold text-violet-400 print:text-black mb-1 flex items-center gap-1">
                              <Sparkles className="h-3 w-3" />
                              Model Answer:
                            </div>
                            <p className="leading-relaxed italic">{question.sampleAnswer}</p>
                          </div>
                        )}
                      </div>

                      {/* Marks & Difficulty Badges */}
                      <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 print:text-black">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full border uppercase tracking-wider font-semibold ${getDifficultyColor(
                            question.difficulty
                          )}`}
                        >
                          {question.difficulty}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400 border border-slate-800 bg-slate-900 px-2 py-0.5 rounded-full whitespace-nowrap print:border-black print:bg-transparent print:text-black">
                          {question.marks} Point{question.marks > 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Dotted Line */}
      <div className="mt-12 text-center text-xs text-slate-500 print:text-black border-t border-dashed border-slate-800 pt-6 print:border-black">
        *** End of Examination Paper ***
      </div>
    </div>
  );
};
