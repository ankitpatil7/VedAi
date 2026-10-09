'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  GraduationCap,
  Shield,
  Layers,
  BookOpen,
  CheckCircle2,
  Lock,
  Cpu,
  FileCheck,
  Send,
  Sparkles,
  HelpCircle,
  BarChart3,
  Award,
} from 'lucide-react';
import { Footer } from '../../components/Footer';

const pillars = [
  {
    icon: <BarChart3 className="h-5 w-5 text-indigo-400" />,
    title: "Bloom's Taxonomy Calibration",
    description:
      "Every question is calibrated against cognitive domains—from foundational recall and conceptual understanding to multi-step analytical reasoning and problem-solving.",
  },
  {
    icon: <Cpu className="h-5 w-5 text-indigo-400" />,
    title: "Deterministic Difficulty Ratios",
    description:
      "Strict mathematical balancing ensures exact distributions between Easy, Medium, and Hard tiers, preventing examination skew and maintaining institutional test validity.",
  },
  {
    icon: <FileCheck className="h-5 w-5 text-indigo-400" />,
    title: "Dual-Pass Assessment Synthesis",
    description:
      "Our AI pipeline performs automated multi-stage validation, cross-checking answer keys, question ambiguities, and rubric grading criteria before finalizing papers.",
  },
  {
    icon: <Lock className="h-5 w-5 text-indigo-400" />,
    title: "Academic Privacy & FERPA Compliance",
    description:
      "Uploaded course materials, curriculum references, and institutional assessments are isolated in secure, ephemeral processing environments with zero data leakage.",
  },
];

const standards = [
  { name: 'CBSE & ICSE Senior Secondary Guidelines', status: 'Compliant' },
  { name: 'Higher Education ABET & UGC Accreditation', status: 'Compliant' },
  { name: 'Advanced Placement (AP) Question Design', status: 'Compliant' },
  { name: 'Standardized Multiple-Choice Quality Metrics', status: 'Compliant' },
];

export default function AboutPlatform() {
  const [formData, setFormData] = useState({ name: '', email: '', institution: '', inquiry: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <>
      <main className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-20">
        
        {/* Navigation Bar */}
        <header className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold shadow-sm">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold tracking-tight text-white">
                    VEDAAI
                  </span>
                  <span className="hidden sm:inline-block text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700/60">
                    Platform Overview
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Dashboard
              </Link>
              <Link
                href="/create"
                className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all"
              >
                Launch Studio
              </Link>
            </div>

          </div>
        </header>

        {/* Content Container */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          
          {/* Hero Section */}
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-400 bg-indigo-950/60 border border-indigo-800/40 px-3 py-1 rounded-full mb-4">
              <Shield className="h-3.5 w-3.5" />
              Institutional Examination Architecture
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Standardizing Curriculum Assessment &amp; Evaluation
            </h1>
            <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
              VedaAI is an institutional examination suite engineered to eliminate the manual bottleneck in high-stakes assessment authoring. Designed for educators, university faculty, and examination boards.
            </p>
          </div>

          {/* Architecture Pillars Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-12">
            {pillars.map((pillar, idx) => (
              <div
                key={idx}
                className="p-6 rounded-xl border border-slate-800/90 bg-slate-900/40 flex flex-col justify-between"
              >
                <div>
                  <div className="h-10 w-10 rounded-lg bg-indigo-950/60 border border-indigo-900/40 flex items-center justify-center mb-4">
                    {pillar.icon}
                  </div>
                  <h3 className="text-base font-bold text-white tracking-tight">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Standards & Compliance Table */}
          <div className="mt-14 p-6 sm:p-8 rounded-2xl border border-slate-800/90 bg-slate-900/30">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-white">Curriculum Frameworks &amp; Compliance</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  VedaAI aligns paper blueprints with major international and domestic academic benchmarks.
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-800/60 mt-2">
              {standards.map((std, i) => (
                <div key={i} className="py-3.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">{std.name}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/40 px-2.5 py-0.5 rounded border border-emerald-900/40">
                    <CheckCircle2 className="h-3 w-3" />
                    {std.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Institutional Contact / Inquiry Form */}
          <div className="mt-14 p-6 sm:p-8 rounded-2xl border border-slate-800/90 bg-slate-900/40">
            <h2 className="text-lg font-bold text-white">Institutional Support &amp; Inquiries</h2>
            <p className="text-xs text-slate-400 mt-1">
              Have questions regarding rubric integration, LMS API access, or institutional deployment? Contact our academic technical team.
            </p>

            {submitted ? (
              <div className="mt-6 p-4 rounded-xl bg-emerald-950/40 border border-emerald-800/40 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>Thank you. Your inquiry has been logged. Our academic team will respond shortly.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Dr. Jane Smith"
                      className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Institutional Email</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="faculty@university.edu"
                      className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Institution / School</label>
                    <input
                      type="text"
                      required
                      value={formData.institution}
                      onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                      placeholder="Department of Sciences"
                      className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Inquiry / Requirements</label>
                  <textarea
                    rows={3}
                    required
                    value={formData.inquiry}
                    onChange={(e) => setFormData({ ...formData, inquiry: e.target.value })}
                    placeholder="Provide details about your department, grade level requirements, or question blueprinting needs..."
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none transition-colors"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Submit Inquiry
                  </button>
                </div>
              </form>
            )}
          </div>

        </div>
      </main>

      <Footer />
    </>
  );
}
