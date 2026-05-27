'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAssessmentStore } from '../store/useAssessmentStore';
import { Sparkles, Plus, Clock, FileText, Trash2, HelpCircle, GraduationCap, CheckCircle2, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Footer } from '../components/Footer';

export default function Dashboard() {
  const [showLoader, setShowLoader] = useState(true);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowLoader(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const { assignments, loadingAssignments, fetchAssignments, deleteAssignment } = useAssessmentStore();

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this assessment?')) {
      try {
        await deleteAssignment(id);
      } catch (err) {
        alert('Failed to delete assignment.');
      }
    }
  };

  // Status badge style helper
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Ready
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold bg-violet-500/10 text-violet-400 border border-violet-500/20 animate-pulse">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-ping" />
            Creating...
          </span>
        );
      case 'queued':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Queued
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
            Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold bg-slate-500/10 text-slate-400 border border-slate-500/20">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
            Draft
          </span>
        );
    }
  };

  // Stats calculation
  const totalCreated = assignments.length;
  const completedCount = assignments.filter((a) => a.status === 'completed').length;
  const totalQuestionsGen = assignments
    .filter((a) => a.status === 'completed')
    .reduce((acc, curr) => acc + curr.numQuestions, 0);

  return (
    <>
      <AnimatePresence>
        {showLoader && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="fixed inset-0 z-50 bg-[#0d0d0d] flex flex-col items-center justify-center gap-4 font-mono select-none"
          >
            {/* Spinning glowing Graduation Cap */}
            <motion.div
              initial={{ scale: 0, rotate: -180, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-violet-600 to-purple-600 shadow-lg border border-violet-500/20 text-white"
            >
              <GraduationCap className="h-9 w-9 text-white" />
            </motion.div>

            {/* Glowing Text */}
            <h1 className="text-sm font-bold text-white tracking-[0.2em] uppercase text-center mt-2">
              Developed by Ankit
            </h1>
            
            {/* Sub Text */}
            <p className="text-[9px] text-slate-500 tracking-[0.15em] uppercase">
              Initializing Assessment Suite
            </p>

            {/* Animated Loading Bar */}
            <div className="w-48 h-[1px] bg-slate-800 relative overflow-hidden mt-2">
              <motion.div
                initial={{ left: '-100%' }}
                animate={{ left: '0%' }}
                transition={{ delay: 0.3, duration: 1.1, ease: 'easeOut' }}
                className="absolute inset-y-0 w-full bg-gradient-to-r from-violet-500 to-purple-500"
                style={{ width: '100%' }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="min-h-screen bg-slate-950 text-white font-sans selection:bg-violet-500 selection:text-white pb-16">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-20 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Navigation / Header */}
        <header className="flex items-center justify-between pb-6 border-b border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-purple-600 shadow-md">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-wider bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                VEDAAI
              </h1>
              <p className="text-[9px] text-slate-500 font-semibold uppercase tracking-widest mt-0.5">
                AI Assessment Suite
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/about"
              className="text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              About Developer
            </Link>
            <Link
              href="/create"
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-950/20 hover:from-violet-500 hover:to-purple-500 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Create Assessment
            </Link>
          </div>
        </header>

        {/* Hero Banner Section */}
        <section className="mt-8 p-6 sm:p-10 rounded-3xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 shadow-xl overflow-hidden relative">
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-violet-600/10 rounded-full blur-[80px]" />
          
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-violet-400 uppercase tracking-widest bg-violet-500/10 px-3 py-1 rounded-full border border-violet-500/20">
              <Sparkles className="h-3 w-3" />
              Empowering Teachers Worldwide
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-4 tracking-tight leading-none">
              Generate curriculum-grade assessments in seconds.
            </h2>
            <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
              Create structured, customizable exam question papers backed by advanced AI models. Specify question types, difficulty ratios, upload course references, and export professional print-ready PDFs.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/create"
                className="rounded-xl bg-white px-5 py-3 text-xs font-bold text-slate-950 hover:bg-slate-100 shadow-md transition-colors"
              >
                Launch Assessment Wizard
              </Link>
              <a
                href="#recent"
                className="rounded-xl border border-slate-800 bg-slate-900/50 px-5 py-3 text-xs font-bold text-slate-300 hover:bg-slate-900 transition-colors"
              >
                View Assessment Logs
              </a>
            </div>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-sm flex items-center gap-4">
            <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Configured</p>
              <h3 className="text-2xl font-bold mt-1 text-white">{totalCreated} Papers</h3>
            </div>
          </div>
          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-sm flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">AI Successful</p>
              <h3 className="text-2xl font-bold mt-1 text-white">{completedCount} Papers</h3>
            </div>
          </div>
          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-sm flex items-center gap-4">
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <HelpCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Questions Generated</p>
              <h3 className="text-2xl font-bold mt-1 text-white">{totalQuestionsGen} Questions</h3>
            </div>
          </div>
        </section>

        {/* Recent Papers History list */}
        <section id="recent" className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-white tracking-tight">Recent Assessments</h3>
              <p className="text-xs text-slate-500 mt-1">Review past configs and download generated exam papers.</p>
            </div>
            <button
              onClick={() => fetchAssignments()}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh list
            </button>
          </div>

          {loadingAssignments ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((skeleton) => (
                <div key={skeleton} className="h-48 rounded-2xl border border-slate-800 bg-slate-900/20 animate-pulse" />
              ))}
            </div>
          ) : assignments.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-slate-800 rounded-3xl bg-slate-900/10">
              <div className="mx-auto w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 mb-4">
                <FileText className="h-6 w-6" />
              </div>
              <h4 className="text-base font-semibold text-white">No assessments found</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">Get started by creating your very first AI assessment paper configurations.</p>
              <Link
                href="/create"
                className="inline-flex mt-4 items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 transition-all cursor-pointer"
              >
                <Plus className="h-4.5 w-4.5" />
                Build first paper
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {assignments.map((assignment) => (
                <Link
                  key={assignment._id}
                  href={assignment.status === 'completed' ? `/result/${assignment._id}` : `/create?resume=${assignment._id}`}
                  className="group relative flex flex-col justify-between p-5 rounded-2xl border border-slate-800 bg-slate-900/30 hover:bg-slate-900/50 hover:border-slate-700/60 transition-all"
                >
                  <div>
                    {/* Header: Status and Delete */}
                    <div className="flex items-center justify-between">
                      {getStatusBadge(assignment.status)}
                      <button
                        onClick={(e) => handleDelete(e, assignment._id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Delete Assessment"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Metadata */}
                    <h4 className="mt-4 font-bold text-white group-hover:text-violet-400 transition-colors line-clamp-1">
                      {assignment.title}
                    </h4>
                    <p className="text-xs text-slate-400 font-semibold mt-1">
                      {assignment.subject}
                    </p>

                    {/* Config counts */}
                    <div className="flex items-center gap-4 mt-4 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5 text-slate-600" />
                        {assignment.numQuestions} Qs
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-600" />
                        {assignment.totalMarks} Marks
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-slate-800/80 pt-3 mt-4 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Created: {new Date(assignment.createdAt).toLocaleDateString()}
                    </span>
                    <span className="font-semibold text-violet-400 group-hover:translate-x-0.5 transition-transform">
                      {assignment.status === 'completed' ? 'View Paper →' : 'Continue Config →'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
    <Footer />
  </>
  );
}
