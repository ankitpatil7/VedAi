'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAssessmentStore } from '../../../store/useAssessmentStore';
import { ExamPaper } from '../../../components/ExamPaper';
import { useReactToPrint } from 'react-to-print';
import { ArrowLeft, Printer, Eye, EyeOff, RefreshCw, CheckCircle2, ChevronRight, GraduationCap, Home } from 'lucide-react';
import Link from 'next/link';
import { Footer } from '../../../components/Footer';

export default function AssessmentResult() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { currentAssignment, currentPaper, fetchResult, startGeneration } = useAssessmentStore();
  const [showAllAnswers, setShowAllAnswers] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);

  const componentRef = useRef<HTMLDivElement>(null);

  // Trigger react-to-print
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: currentAssignment ? `${currentAssignment.subject}_${currentAssignment.title}_Assessment` : 'VedaAI_Assessment',
  });

  useEffect(() => {
    if (id) {
      fetchResult(id);
    }
  }, [id, fetchResult]);

  const handleRegenerateEntirePaper = async () => {
    if (confirm('Are you sure you want to regenerate the entire exam paper? This will overwrite the current questions.')) {
      setIsRegenerating(true);
      try {
        // We will trigger regeneration by starting a new job, and navigating the user back to the wizard showing the modal progress
        router.push(`/create?resume=${id}`);
      } catch (err) {
        console.error(err);
        alert('Failed to initiate regeneration.');
        setIsRegenerating(false);
      }
    }
  };

  if (!currentAssignment) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
        <RefreshCw className="h-8 w-8 text-violet-400 animate-spin mb-4" />
        <p className="text-xs text-slate-400">Loading assessment details...</p>
      </div>
    );
  }

  return (
    <>
      <main className="min-h-screen bg-slate-950 text-white font-sans pb-16">
      {/* Decorative Spheres */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Control Navigation Header */}
      <div className="border-b border-slate-800 bg-slate-900/30 backdrop-blur-md sticky top-0 z-30 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          
          {/* Left path trail */}
          <div className="flex items-center gap-2 text-xs">
            <Link href="/" className="text-slate-400 hover:text-white transition-colors flex items-center gap-1">
              <Home className="h-3.5 w-3.5" />
              Dashboard
            </Link>
            <ChevronRight className="h-3 w-3 text-slate-600" />
            <span className="text-slate-500 truncate max-w-[150px]">{currentAssignment.title}</span>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-850 transition-all cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Link>

            <button
              onClick={() => setShowAllAnswers(!showAllAnswers)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-850 transition-all cursor-pointer"
            >
              {showAllAnswers ? (
                <>
                  <EyeOff className="h-3.5 w-3.5 text-violet-400" />
                  Hide Answers
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5 text-violet-400" />
                  Reveal Answers
                </>
              )}
            </button>

            <button
              onClick={handleRegenerateEntirePaper}
              disabled={isRegenerating}
              className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-850 disabled:opacity-50 transition-all cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-amber-400 ${isRegenerating ? 'animate-spin' : ''}`} />
              Regenerate Paper
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:from-violet-500 hover:to-purple-500 transition-all cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Download PDF
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* Verification Alert banner */}
        {currentAssignment.status === 'completed' && (
          <div className="mb-6 p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-xs flex items-center gap-3 print:hidden">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <div>
              <span className="font-bold">Assessment Verification Success!</span> VedaAI compiled this exam paper based on your guidelines. Use the toolbar above to save it as a PDF or reveal the answer keys.
            </div>
          </div>
        )}

        {/* Paper Container Ref for Printing */}
        {currentPaper ? (
          <div ref={componentRef} className="print-content">
            <ExamPaper
              assignment={currentAssignment}
              paper={currentPaper}
              showAnswersInitially={showAllAnswers}
            />
          </div>
        ) : (
          <div className="text-center py-20 border border-slate-800 rounded-2xl bg-slate-900/10">
            <RefreshCw className="h-8 w-8 text-violet-400 animate-spin mx-auto mb-4" />
            <h4 className="text-sm font-semibold text-white">Generating paper content...</h4>
            <p className="text-xs text-slate-500 mt-1">If the worker is running, check back shortly or navigate to the wizard to view logs.</p>
          </div>
        )}
      </div>
    </main>
    <Footer />
    </>
  );
}
