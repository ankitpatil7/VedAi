'use client';

import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAssessmentStore } from '../store/useAssessmentStore';
import { CheckCircle2, AlertCircle, Loader2, Sparkles, XCircle } from 'lucide-react';
import Link from 'next/link';

interface GenerationModalProps {
  assignmentId: string | undefined;
  onClose: () => void;
}

export const GenerationModal: React.FC<GenerationModalProps> = ({ assignmentId, onClose }) => {
  const { generationStatus, generationProgress } = useAssessmentStore();
  const logEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom of logs
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [generationProgress]);

  if (generationStatus === 'idle') return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl"
        >
          {/* Header decoration */}
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 animate-gradient" />

          {/* Close button - visible only on completed or failed */}
          {(generationStatus === 'completed' || generationStatus === 'failed') && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 transition-colors"
            >
              <XCircle className="h-6 w-6" />
            </button>
          )}

          <div className="p-6 sm:p-8 flex flex-col items-center">
            {/* Status Icons */}
            <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-slate-800/50 border border-slate-700">
              {generationStatus === 'waiting' || generationStatus === 'processing' ? (
                <>
                  <Loader2 className="h-10 w-10 text-violet-400 animate-spin" />
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute -top-1 -right-1"
                  >
                    <Sparkles className="h-5 w-5 text-amber-400" />
                  </motion.div>
                </>
              ) : generationStatus === 'completed' ? (
                <CheckCircle2 className="h-12 w-12 text-emerald-400" />
              ) : (
                <AlertCircle className="h-12 w-12 text-rose-500" />
              )}
            </div>

            {/* Title */}
            <h3 className="text-xl font-bold text-white text-center">
              {generationStatus === 'waiting' && 'Queueing Assessment Request...'}
              {generationStatus === 'processing' && 'Creating Your Assessment...'}
              {generationStatus === 'completed' && 'Assessment Generated!'}
              {generationStatus === 'failed' && 'Generation Failed'}
            </h3>
            
            <p className="mt-2 text-sm text-slate-400 text-center max-w-sm">
              {generationStatus === 'waiting' && 'Waiting for background worker resources.'}
              {generationStatus === 'processing' && 'VedaAI is building and structuring your exam paper.'}
              {generationStatus === 'completed' && 'Your assessment has been successfully structured and saved.'}
              {generationStatus === 'failed' && 'An error occurred during AI processing. Please retry.'}
            </p>

            {/* Logs Console */}
            <div className="mt-6 w-full rounded-lg border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-300">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                <span className="text-slate-500 text-[10px] uppercase font-semibold tracking-wider">Console Logs</span>
                <span className="flex h-2 w-2 rounded-full bg-violet-500 animate-pulse" />
              </div>
              
              <div className="h-40 overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800 pr-1 text-left">
                {generationProgress.map((log, idx) => (
                  <motion.div
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={idx}
                    className="flex items-start gap-1.5"
                  >
                    <span className="text-slate-600 select-none">&gt;</span>
                    <span>{log}</span>
                  </motion.div>
                ))}
                {generationProgress.length === 0 && (
                  <div className="text-slate-600 italic">No output received yet.</div>
                )}
                <div ref={logEndRef} />
              </div>
            </div>

            {/* Action Button */}
            <div className="mt-8 w-full">
              {generationStatus === 'completed' ? (
                <Link
                  href={`/result/${assignmentId}`}
                  onClick={onClose}
                  className="flex w-full justify-center items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:from-violet-500 hover:to-purple-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-900 transition-all cursor-pointer text-center"
                >
                  <Sparkles className="h-4 w-4" />
                  View Exam Paper
                </Link>
              ) : generationStatus === 'failed' ? (
                <button
                  onClick={onClose}
                  className="flex w-full justify-center rounded-xl bg-slate-800 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700 focus:outline-none transition-colors"
                >
                  Close & Retry
                </button>
              ) : (
                <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
                  </span>
                  Processing, do not close this window
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
