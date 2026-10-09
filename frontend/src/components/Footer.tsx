'use client';

import React from 'react';
import Link from 'next/link';
import { Shield, CheckCircle, FileText, ExternalLink } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/80 backdrop-blur-md py-8 mt-auto print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Logo & Platform Info */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm tracking-wider text-white">
                VEDAAI
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-slate-800 text-slate-400 border border-slate-700/50">
                v1.2 Enterprise
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Institutional Examination &amp; Curriculum Assessment Suite.
            </p>
            <p className="text-[11px] text-slate-600 mt-0.5">
              &copy; {new Date().getFullYear()} VedaAI Platform. All rights reserved.
            </p>
          </div>

          {/* System Status & Compliance */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-medium">Systems Operational</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400 text-[11px]">
              <Shield className="h-3 w-3 text-slate-400" />
              <span>FERPA &amp; GDPR Compliant</span>
            </div>
          </div>

          {/* Platform Links */}
          <div className="flex items-center gap-5 text-xs text-slate-400">
            <Link href="/" className="hover:text-white transition-colors">
              Dashboard
            </Link>
            <Link href="/about" className="hover:text-white transition-colors">
              Platform Overview
            </Link>
            <Link href="/create" className="hover:text-white transition-colors">
              Assessment Studio
            </Link>
          </div>

        </div>
      </div>
    </footer>
  );
}

