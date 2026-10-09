'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useAssessmentStore } from '../store/useAssessmentStore';
import {
  Plus,
  Clock,
  FileText,
  Trash2,
  HelpCircle,
  GraduationCap,
  CheckCircle2,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Layers,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { Footer } from '../components/Footer';

export default function Dashboard() {
  const { assignments, loadingAssignments, fetchAssignments, deleteAssignment } = useAssessmentStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'processing' | 'queued'>('all');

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

  // Filtered assignments based on search and status
  const filteredAssignments = useMemo(() => {
    return assignments.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.subject.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [assignments, searchQuery, statusFilter]);

  // Status badge style helper
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-md font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Verified &amp; Ready
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-md font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
            Synthesizing Questions...
          </span>
        );
      case 'queued':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-md font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Queued
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-md font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
            Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-md font-semibold bg-slate-500/10 text-slate-400 border border-slate-700/50">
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
  const totalMarksSum = assignments
    .filter((a) => a.status === 'completed')
    .reduce((acc, curr) => acc + curr.totalMarks, 0);

  return (
    <>
      <main className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-600 selection:text-white pb-20">
        
        {/* Navigation Bar */}
        <header className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            
            {/* Brand Logo & Tag */}
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold shadow-sm">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold tracking-tight text-white">
                    VEDAAI
                  </span>
                  <span className="hidden sm:inline-block text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700/60">
                    Assessment Studio
                  </span>
                </div>
              </div>
            </div>

            {/* Navigation links & Actions */}
            <nav className="flex items-center gap-4 sm:gap-6">
              <Link
                href="/"
                className="text-xs font-semibold text-white border-b-2 border-indigo-500 pb-1"
              >
                Assessments
              </Link>
              <Link
                href="/about"
                className="text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors pb-1"
              >
                Platform Standards
              </Link>
              <Link
                href="/create"
                className="flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all"
              >
                <Plus className="h-4 w-4" />
                <span>New Assessment</span>
              </Link>
            </nav>

          </div>
        </header>

        {/* Content Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          
          {/* Workspace Banner & Control Strip */}
          <section className="rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-slate-950 p-6 sm:p-8 shadow-lg">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-400 bg-indigo-950/60 border border-indigo-800/40 px-2.5 py-0.5 rounded-md">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Curriculum Standards Compliant
                  </span>
                  <span className="text-xs text-slate-500">Academic Session 2026–27</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Examination &amp; Assessment Management
                </h1>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                  Design, calibrate, and export curriculum-grade question papers with deterministic difficulty ratios, marking schemes, and print-ready formats.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/create"
                  className="flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-slate-100 transition-colors shadow-sm"
                >
                  <Plus className="h-4 w-4 text-indigo-600" />
                  Configure Question Paper
                </Link>
                <Link
                  href="/about"
                  className="flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-800/60 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <Layers className="h-4 w-4" />
                  Methodology &amp; Rubrics
                </Link>
              </div>
            </div>
          </section>

          {/* Operational Metrics Grid */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            <div className="p-5 rounded-xl border border-slate-800/90 bg-slate-900/40">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">Total Assessments</span>
                <FileText className="h-4 w-4 text-slate-500" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">{totalCreated}</span>
                <span className="text-xs text-slate-500">configured</span>
              </div>
            </div>

            <div className="p-5 rounded-xl border border-slate-800/90 bg-slate-900/40">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">Verified Papers</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">{completedCount}</span>
                <span className="text-xs text-emerald-500/90 font-medium">ready to export</span>
              </div>
            </div>

            <div className="p-5 rounded-xl border border-slate-800/90 bg-slate-900/40">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">Question Bank Items</span>
                <HelpCircle className="h-4 w-4 text-indigo-400" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">{totalQuestionsGen}</span>
                <span className="text-xs text-slate-500">synthesized</span>
              </div>
            </div>

            <div className="p-5 rounded-xl border border-slate-800/90 bg-slate-900/40">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">Cumulative Marks</span>
                <Clock className="h-4 w-4 text-amber-500" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">{totalMarksSum}</span>
                <span className="text-xs text-slate-500">marks evaluated</span>
              </div>
            </div>
          </section>

          {/* Assessment Table / Grid Header & Search Filters */}
          <section className="mt-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-white tracking-tight">Active Assessments</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Filter by subject, review generation status, or export printable examination copies.
                </p>
              </div>

              {/* Refresh & Count */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => fetchAssignments()}
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-850 transition-colors"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Sync Registry</span>
                </button>
              </div>
            </div>

            {/* Filter bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
              {/* Search box */}
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search by title or subject..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900/60 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Status Filter Tabs */}
              <div className="flex items-center gap-1 self-start sm:self-auto overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                {(['all', 'completed', 'processing', 'queued'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                      statusFilter === status
                        ? 'bg-slate-800 text-white border border-slate-700'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                    }`}
                  >
                    {status === 'completed' ? 'Ready' : status}
                  </button>
                ))}
              </div>
            </div>

            {/* Cards Grid */}
            <div className="mt-6">
              {loadingAssignments ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {[1, 2, 3].map((skeleton) => (
                    <div
                      key={skeleton}
                      className="h-44 rounded-xl border border-slate-800/80 bg-slate-900/30 animate-pulse"
                    />
                  ))}
                </div>
              ) : filteredAssignments.length === 0 ? (
                <div className="text-center py-16 border border-slate-800/80 rounded-2xl bg-slate-900/20">
                  <div className="mx-auto w-12 h-12 rounded-xl bg-slate-800/80 flex items-center justify-center text-slate-400 mb-4">
                    <FileText className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-semibold text-white">No assessments found</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                    {searchQuery || statusFilter !== 'all'
                      ? 'No assessment matches your filter criteria. Try clearing search filters.'
                      : 'Get started by creating your first curriculum-standard question paper.'}
                  </p>
                  <div className="mt-5">
                    <Link
                      href="/create"
                      className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      Create Assessment
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredAssignments.map((assignment) => {
                    const isCompleted = assignment.status === 'completed';
                    const targetHref = isCompleted
                      ? `/result/${assignment._id}`
                      : `/create?resume=${assignment._id}`;

                    return (
                      <div
                        key={assignment._id}
                        className="group flex flex-col justify-between p-5 rounded-xl border border-slate-800/80 bg-slate-900/40 hover:bg-slate-900/70 hover:border-slate-700/80 transition-all shadow-sm"
                      >
                        <div>
                          {/* Card Header: Subject & Status & Actions */}
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-indigo-400 uppercase tracking-wider bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-900/40 truncate max-w-[140px]">
                              {assignment.subject}
                            </span>
                            <div className="flex items-center gap-2">
                              {getStatusBadge(assignment.status)}
                              <button
                                onClick={(e) => handleDelete(e, assignment._id)}
                                className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors"
                                title="Delete Assessment"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Title */}
                          <Link href={targetHref} className="block mt-3">
                            <h3 className="font-bold text-sm text-white group-hover:text-indigo-300 transition-colors line-clamp-1">
                              {assignment.title}
                            </h3>
                          </Link>

                          {/* Metadata row */}
                          <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                            <span className="flex items-center gap-1.5">
                              <FileText className="h-3.5 w-3.5 text-slate-500" />
                              {assignment.numQuestions} Questions
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5 text-slate-500" />
                              {assignment.totalMarks} Total Marks
                            </span>
                          </div>

                          {/* Question types pills */}
                          {assignment.questionTypes && assignment.questionTypes.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-3">
                              {assignment.questionTypes.map((t) => (
                                <span
                                  key={t}
                                  className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-medium"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Card Footer: Date & Action Link */}
                        <div className="border-t border-slate-800/80 pt-3.5 mt-4 flex items-center justify-between text-xs text-slate-400">
                          <span className="flex items-center gap-1 text-[11px] text-slate-500">
                            <Calendar className="h-3 w-3" />
                            {new Date(assignment.createdAt).toLocaleDateString()}
                          </span>

                          <Link
                            href={targetHref}
                            className="inline-flex items-center gap-1 font-semibold text-indigo-400 group-hover:text-indigo-300 transition-colors"
                          >
                            <span>{isCompleted ? 'View Paper' : 'Continue'}</span>
                            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

        </div>
      </main>

      <Footer />
    </>
  );
}
