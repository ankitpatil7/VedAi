'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { useAssessmentStore } from '../../store/useAssessmentStore';
import { useSocket } from '../../hooks/useSocket';
import { GenerationModal } from '../../components/GenerationModal';
import { ArrowLeft, Sparkles, FileUp, Calendar, AlertCircle, BookOpen, Layers, CheckSquare } from 'lucide-react';
import Link from 'next/link';
import { Footer } from '../../components/Footer';

// Zod Validation Schema
const schema = zod.object({
  title: zod.string().min(3, 'Title must be at least 3 characters.'),
  subject: zod.string().min(2, 'Subject must be at least 2 characters.'),
  dueDate: zod.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Please specify a valid future due date.',
  }),
  questionTypes: zod.array(zod.string()).min(1, 'Select at least one question type.'),
  numQuestions: zod.number().min(1, 'Must ask at least 1 question.').max(100, 'Maximum 100 questions.'),
  totalMarks: zod.number().min(1, 'Total marks must be positive.').max(1000, 'Maximum 1000 marks.'),
  easy: zod.number().min(0).max(100),
  medium: zod.number().min(0).max(100),
  hard: zod.number().min(0).max(100),
  additionalInstructions: zod.string().optional(),
}).refine((data) => (data.easy + data.medium + data.hard) === 100, {
  message: 'Difficulty distribution percentages must sum to exactly 100%.',
  path: ['easy'], // highlight easy field
});

type FormData = zod.infer<typeof schema>;

function CreateAssignmentForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resumeId = searchParams.get('resume');

  const { createAssignment, startGeneration, currentAssignment, clearProgress } = useAssessmentStore();
  
  // Track the ID of the assignment currently being generated to feed the Socket.IO hook
  const [activeGenerationId, setActiveGenerationId] = useState<string | undefined>(undefined);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  // Hook socket connection when generation is active
  useSocket(activeGenerationId);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      subject: '',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days from now
      questionTypes: ['MCQ', 'Short Answer'],
      numQuestions: 10,
      totalMarks: 50,
      easy: 30,
      medium: 40,
      hard: 30,
      additionalInstructions: '',
    },
  });

  const watchAll = watch();

  // If resuming a draft/queued config
  useEffect(() => {
    if (resumeId) {
      // Clean start state
      clearProgress();
      setActiveGenerationId(resumeId);
    }
  }, [resumeId, clearProgress]);

  // Handle auto-balancing difficulty sliders
  const handleDifficultyChange = (field: 'easy' | 'medium' | 'hard', value: number) => {
    setValue(field, value);
    
    // Auto balance other two fields
    const remaining = 100 - value;
    if (field === 'easy') {
      const medRatio = watchAll.medium / (watchAll.medium + watchAll.hard || 1);
      const newMed = Math.round(remaining * medRatio);
      setValue('medium', newMed);
      setValue('hard', remaining - newMed);
    } else if (field === 'medium') {
      const easyRatio = watchAll.easy / (watchAll.easy + watchAll.hard || 1);
      const newEasy = Math.round(remaining * easyRatio);
      setValue('easy', newEasy);
      setValue('hard', remaining - newEasy);
    } else {
      const easyRatio = watchAll.easy / (watchAll.easy + watchAll.medium || 1);
      const newEasy = Math.round(remaining * easyRatio);
      setValue('easy', newEasy);
      setValue('medium', remaining - newEasy);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const onSubmitForm = async (data: FormData) => {
    try {
      clearProgress();
      
      const payload = new FormData();
      payload.append('title', data.title);
      payload.append('subject', data.subject);
      payload.append('dueDate', data.dueDate);
      payload.append('questionTypes', JSON.stringify(data.questionTypes));
      payload.append('numQuestions', data.numQuestions.toString());
      payload.append('totalMarks', data.totalMarks.toString());
      payload.append('difficultyDistribution', JSON.stringify({
        easy: data.easy,
        medium: data.medium,
        hard: data.hard,
      }));
      if (data.additionalInstructions) {
        payload.append('additionalInstructions', data.additionalInstructions);
      }
      if (uploadedFile) {
        payload.append('file', uploadedFile);
      }

      console.log('Creating assessment config...');
      const created = await createAssignment(payload);
      
      console.log('Triggering background generation for ID:', created._id);
      setActiveGenerationId(created._id);
      await startGeneration(created._id);

    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to submit form configuration.');
    }
  };

  const handleToggleQuestionType = (type: string) => {
    const current = watchAll.questionTypes;
    if (current.includes(type)) {
      if (current.length > 1) {
        setValue('questionTypes', current.filter((t) => t !== type));
      }
    } else {
      setValue('questionTypes', [...current, type]);
    }
  };

  return (
    <>
      <main className="min-h-screen bg-slate-950 text-white font-sans pb-16">
      {/* Decorative Spheres */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-500/5 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Breadcrumb / Back button */}
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center justify-center h-9 w-9 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white">Create New Assessment</h1>
            <p className="text-xs text-slate-500 mt-0.5">VedaAI Assessment Configuration Wizard</p>
          </div>
        </div>

        {/* Double Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          
          {/* Left Column: Form Configuration */}
          <form
            onSubmit={handleSubmit(onSubmitForm)}
            className="lg:col-span-7 space-y-6 bg-slate-900/40 border border-slate-800/80 p-6 sm:p-8 rounded-2xl backdrop-blur-sm"
          >
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
              <Layers className="h-4 w-4 text-violet-400" />
              Assessment Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Title */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Assignment Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Midterm Physics Exam"
                  {...register('title')}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-600 focus:border-violet-500 focus:outline-none transition-colors"
                />
                {errors.title && <span className="text-[10px] text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.title.message}</span>}
              </div>

              {/* Subject */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Subject / Topic *</label>
                <input
                  type="text"
                  placeholder="e.g. Physics - Electromagnetism"
                  {...register('subject')}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-600 focus:border-violet-500 focus:outline-none transition-colors"
                />
                {errors.subject && <span className="text-[10px] text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.subject.message}</span>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Due Date */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Due Date *</label>
                <div className="relative">
                  <input
                    type="date"
                    {...register('dueDate')}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-600 focus:border-violet-500 focus:outline-none transition-colors"
                  />
                </div>
                {errors.dueDate && <span className="text-[10px] text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.dueDate.message}</span>}
              </div>

              {/* Upload Document */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Reference Material (Optional PDF/Text)</label>
                <div className="relative flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-11 border border-slate-800 bg-slate-950 hover:bg-slate-900 rounded-xl cursor-pointer transition-colors px-4">
                    <div className="flex items-center gap-2 text-slate-500 hover:text-slate-400">
                      <FileUp className="h-4 w-4" />
                      <span className="text-xs font-medium truncate max-w-[200px]">
                        {uploadedFile ? uploadedFile.name : 'Upload file (.pdf, .txt)'}
                      </span>
                    </div>
                    <input type="file" accept=".pdf,.txt" onChange={onFileChange} className="hidden" />
                  </label>
                </div>
              </div>
            </div>

            {/* Question Types checkboxes */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-slate-400">Question Types *</label>
              <div className="grid grid-cols-3 gap-3">
                {['MCQ', 'Short Answer', 'Long Answer'].map((type) => {
                  const isChecked = watchAll.questionTypes?.includes(type);
                  return (
                    <button
                      type="button"
                      key={type}
                      onClick={() => handleToggleQuestionType(type)}
                      className={`flex items-center justify-between p-3 rounded-xl border text-xs font-medium transition-all ${
                        isChecked
                          ? 'border-violet-500 bg-violet-600/10 text-white'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <span>{type}</span>
                      <CheckSquare className={`h-4 w-4 ${isChecked ? 'text-violet-400' : 'text-slate-700'}`} />
                    </button>
                  );
                })}
              </div>
              {errors.questionTypes && (
                <span className="text-[10px] text-rose-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.questionTypes.message}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Question Count */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Number of Questions *</label>
                <input
                  type="number"
                  placeholder="e.g. 10"
                  {...register('numQuestions', { valueAsNumber: true })}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-600 focus:border-violet-500 focus:outline-none transition-colors"
                />
                {errors.numQuestions && <span className="text-[10px] text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.numQuestions.message}</span>}
              </div>

              {/* Total Marks */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Total Marks *</label>
                <input
                  type="number"
                  placeholder="e.g. 50"
                  {...register('totalMarks', { valueAsNumber: true })}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-600 focus:border-violet-500 focus:outline-none transition-colors"
                />
                {errors.totalMarks && <span className="text-[10px] text-rose-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.totalMarks.message}</span>}
              </div>
            </div>

            {/* Difficulty Distribution Sliders */}
            <div className="flex flex-col gap-4 bg-slate-950 p-4 rounded-xl border border-slate-850">
              <label className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wide">
                <Layers className="h-3.5 w-3.5 text-violet-400" />
                Difficulty Distribution
              </label>
              
              <div className="space-y-4">
                {/* Easy Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-emerald-400">Easy</span>
                    <span className="text-slate-400">{watchAll.easy}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={watchAll.easy || 0}
                    onChange={(e) => handleDifficultyChange('easy', Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>

                {/* Medium Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-amber-400">Medium</span>
                    <span className="text-slate-400">{watchAll.medium}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={watchAll.medium || 0}
                    onChange={(e) => handleDifficultyChange('medium', Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                </div>

                {/* Hard Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-rose-400">Hard</span>
                    <span className="text-slate-400">{watchAll.hard}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={watchAll.hard || 0}
                    onChange={(e) => handleDifficultyChange('hard', Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-rose-500"
                  />
                </div>
              </div>
              {errors.easy && (
                <span className="text-[10px] text-rose-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.easy.message}
                </span>
              )}
            </div>

            {/* Additional Instructions */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400">Additional instructions for VedaAI</label>
              <textarea
                rows={3}
                placeholder="e.g. Focus on Newtonian physics equations. Avoid thermodynamics concepts."
                {...register('additionalInstructions')}
                className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-600 focus:border-violet-500 focus:outline-none resize-none transition-colors"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full justify-center items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-4 py-3.5 text-xs font-bold text-white shadow-lg shadow-violet-950/20 hover:from-violet-500 hover:to-purple-500 disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer"
            >
              <Sparkles className="h-4.5 w-4.5 animate-pulse" />
              Generate Exam Paper
            </button>
          </form>

          {/* Right Column: Live Configuration Preview */}
          <div className="lg:col-span-5 space-y-6">
            <div className="sticky top-6 p-6 rounded-2xl border border-slate-800 bg-slate-900/20 backdrop-blur-sm space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-violet-400" />
                  Paper Layout Preview
                </h4>
                <span className="text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono uppercase">
                  Real-time Config
                </span>
              </div>

              {/* Assessment Paper Replica Card */}
              <div className="rounded-xl border border-slate-800/80 bg-slate-950 p-5 font-mono text-[11px] text-slate-400 space-y-4 shadow-inner">
                {/* Paper Header */}
                <div className="text-center border-b border-slate-800 pb-3 space-y-1 select-none">
                  <div className="font-bold text-slate-200 tracking-wide text-xs">
                    {watchAll.title || 'UNTITLED ASSESSMENT'}
                  </div>
                  <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                    Subject: {watchAll.subject || 'Not specified'}
                  </div>
                  <div className="text-[9px] text-slate-600">
                    Max Marks: {watchAll.totalMarks || 0} pts | Total Qs: {watchAll.numQuestions || 0}
                  </div>
                </div>

                {/* Candidate fields */}
                <div className="space-y-1.5 text-[10px] text-slate-500">
                  <div>Name: _____________________________________</div>
                  <div>Roll No: __________________________________</div>
                </div>

                {/* Types and difficulty summary preview */}
                <div className="space-y-3 pt-2">
                  <div className="border-t border-slate-850 pt-2 text-[10px] uppercase font-semibold text-slate-500 tracking-wider">
                    Sections Configuration:
                  </div>
                  
                  {watchAll.questionTypes && watchAll.questionTypes.length > 0 ? (
                    <div className="space-y-2">
                      {watchAll.questionTypes.map((type, idx) => (
                        <div key={type} className="flex justify-between items-center text-[10px] bg-slate-900 px-2 py-1.5 rounded border border-slate-800/40">
                          <span className="font-semibold text-slate-300">
                            Section {String.fromCharCode(65 + idx)}: {type}s
                          </span>
                          <span className="text-[9px] text-slate-500">
                            ~{Math.ceil((watchAll.numQuestions || 0) / watchAll.questionTypes.length)} Qs
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-slate-600 italic">No question types selected.</div>
                  )}

                  <div className="border-t border-slate-850 pt-3">
                    <div className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider mb-2">
                      Difficulty Spread:
                    </div>
                    <div className="flex gap-2">
                      <span className="flex-1 text-center py-1 rounded bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20">
                        E: {watchAll.easy}%
                      </span>
                      <span className="flex-1 text-center py-1 rounded bg-amber-500/10 text-amber-400 font-semibold border border-amber-500/20">
                        M: {watchAll.medium}%
                      </span>
                      <span className="flex-1 text-center py-1 rounded bg-rose-500/10 text-rose-400 font-semibold border border-rose-500/20">
                        H: {watchAll.hard}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Socket progress modal overlay */}
      {activeGenerationId && (
        <GenerationModal
          assignmentId={activeGenerationId}
          onClose={() => {
            // Clear current generator ID
            setActiveGenerationId(undefined);
            // Navigate back to history list
            router.push('/');
          }}
        />
      )}
    </main>
    <Footer />
    </>
  );
}

export default function CreateAssignment() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-violet-400"></div>
        <p className="text-xs text-slate-500 mt-4">Loading wizard...</p>
      </div>
    }>
      <CreateAssignmentForm />
    </Suspense>
  );
}
