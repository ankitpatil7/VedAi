'use client';

import React from 'react';
import Link from 'next/link';
import { Github, Linkedin, Instagram, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-900/80 bg-slate-950/40 backdrop-blur-md py-8 mt-auto print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo & Copyright */}
          <div className="text-center sm:text-left">
            <span className="font-extrabold text-sm tracking-wider bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              VEDAAI
            </span>
            <p className="text-[10px] text-slate-500 mt-1">
              &copy; {new Date().getFullYear()} VedaAI Assessment Suite. All rights reserved.
            </p>
          </div>

          {/* Developer Attribution */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <span>Developed with</span>
            <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500 animate-pulse" />
            <span>by</span>
            <Link
              href="/about"
              className="relative font-bold text-violet-400 hover:text-violet-300 transition-colors group cursor-pointer"
            >
              Ankit
              <span className="absolute bottom-0 left-0 w-full h-[1px] bg-violet-400/40 scale-x-0 group-hover:scale-x-100 transition-transform duration-200" />
            </Link>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-3">
            <a
              href="https://github.com/ankitpatil7"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all text-slate-400 hover:text-white"
              title="GitHub Profile"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href="https://www.linkedin.com/in/its-ankit-patil"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all text-slate-400 hover:text-white"
              title="LinkedIn Profile"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <a
              href="https://www.instagram.com/ankit_offx"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all text-slate-400 hover:text-white"
              title="Instagram Profile"
            >
              <Instagram className="h-4 w-4" />
            </a>
          </div>

        </div>
      </div>
    </footer>
  );
}
