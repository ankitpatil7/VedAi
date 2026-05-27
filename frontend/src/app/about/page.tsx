'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Github, Linkedin, Instagram, Mail, Send, Award, BookOpen, User, CheckCircle2, AlertCircle, Loader2, GraduationCap, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Footer } from '../../components/Footer';
import { ThreeDBackground } from '../../components/ThreeDBackground';

const achievements = [
  { event: "GSA'26", organizer: "Google", role: "Lead'26", recognition: "Ambassador" },
  { event: "CopyRight Patent", organizer: "Govt of India", role: "Utility", recognition: "Grant" },
  { event: "Innovent'26", organizer: "SobasIIC", role: "Finalist", recognition: "CashReward" },
  { event: "Elite Coders", organizer: "OpenSource", role: "Mentor", recognition: "Contributer" },
  { event: "IGNITE i2i", organizer: "COEP PUNE", role: "TOP Place (THOUSANDS+)", recognition: "FIVE FIGURE FUNDING" },
  { event: "HACKTOBERFEST", organizer: "GLOBAL", role: "SUPERCONTRBUTER", recognition: "OPEN SOURCE" },
  { event: "ROTARY'23 RYLA", organizer: "ROTARY INTERNATIONAL", role: "Winner (20,000+ teams)", recognition: "ELITE SOP" },
  { event: "ADVITYA'24", organizer: "KARNATAK HUBLI TECHFEST", role: "1st Place-ROBOWAR", recognition: "$109 USD" },
  { event: "UDAAN", organizer: "IIC-Govt INDIA", role: "1st-Winner", recognition: "Top 0.1%" },
  { event: "INNOVENT", organizer: "SOBUS IIC COUNCIL", role: "Top 10 Finalist (100+ teams)", recognition: "Finalist" },
  { event: "GMRT-TIRF", organizer: "GLOBAL", role: "Finalist (10L+ participants)", recognition: "Finalist" },
  { event: "LEETCODE 488 WCONTEST", organizer: "GLOBAL", role: "1903 RANK", recognition: "Top RANK" },
  { event: "OSCI'25", organizer: "GLOBAL", role: "CONTRBUTER", recognition: "OPEN SOURCE" },
  { event: "OSCG'26", organizer: "GLOBAL", role: "LEAD", recognition: "OPEN SOURCE" },
  { event: "GSSoC'25", organizer: "NATIONAL", role: "CONTRIBUTER", recognition: "OPEN SOURCE" },
];

const stories = [
  { src: '/story/story1.jpg', title: 'SVKM NMIMS Competition - Dhule City News', category: 'MEDIA RELEASE' },
  { src: '/story/story2.jpg', title: 'Udaan Innovation & Business Idea Competition - Punya Nagari News', category: 'MEDIA RELEASE' },
  { src: '/story/story3.jpg', title: 'Rotary RYLA stage speech and felicitation', category: 'ACHIEVEMENT' },
  { src: '/story/story4.jpg', title: 'Udaan Business Idea 1st Prize - Lokmat News', category: 'MEDIA RELEASE' },
  { src: '/story/story5.jpg', title: 'Certificate Presentation with Director', category: 'RECOGNITION' },
  { src: '/story/story6.jpg', title: 'Podium Inspiration: Ankit Patil & Dr. APJ Abdul Kalam', category: 'INSPIRATION' },
];

export default function AboutDeveloper() {
  const [showLoader, setShowLoader] = useState(true);

  // 3D Tilt Card States
  const [tiltX, setTiltX] = useState(0);
  const [tiltY, setTiltY] = useState(0);

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const box = card.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    // Limit tilt to 12 degrees max
    setTiltX(-y / (box.height / 2) * 12);
    setTiltY(x / (box.width / 2) * 12);
  };

  const handleCardMouseLeave = () => {
    setTiltX(0);
    setTiltY(0);
  };
  
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setShowLoader(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [storyProgress, setStoryProgress] = useState(0);
  const [hoverSide, setHoverSide] = useState<'left' | 'right' | null>(null);

  React.useEffect(() => {
    if (isPaused) return;

    const interval = 50; // Update progress every 50ms
    const totalDuration = 5000; // 5 seconds per slide
    const increment = (interval / totalDuration) * 100; // Increment percentage

    const timer = setInterval(() => {
      setStoryProgress((prev) => {
        if (prev >= 100) {
          setActiveStoryIndex((prevIndex) => (prevIndex + 1) % stories.length);
          return 0;
        }
        return prev + increment;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [isPaused]);

  const handleNextStory = () => {
    setActiveStoryIndex((prev) => (prev + 1) % stories.length);
    setStoryProgress(0);
  };

  const handlePrevStory = () => {
    setActiveStoryIndex((prev) => (prev - 1 + stories.length) % stories.length);
    setStoryProgress(0);
  };

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      setError('All fields are required.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`${API_BASE_URL}/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to send message.');
      }

      setSuccess('Your message was successfully sent to ankitgpatil.official@gmail.com!');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Load Fonts */}
      <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Orbitron:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
      
      {/* Custom Stylesheet overrides inspired by codecraze3-fetchai */}
      <style dangerouslySetInnerHTML={{ __html: `
        .about-page-container {
          font-family: 'Space Grotesk', sans-serif !important;
        }
        .about-page-container h1, 
        .about-page-container h2, 
        .about-page-container h3,
        .about-page-container .font-header {
          font-family: 'Orbitron', sans-serif !important;
          letter-spacing: 0.08em;
        }
        .about-page-container code, 
        .about-page-container .font-mono,
        .about-page-container table {
          font-family: 'JetBrains Mono', monospace !important;
        }
      `}} />

      <div className="about-page-container">
      <AnimatePresence>
        {showLoader && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="fixed inset-0 z-50 bg-[#0d0d0d] flex flex-col items-center justify-center gap-4 font-mono select-none"
          >
            {/* Spinning Tux/Penguin Icon */}
            <motion.div
              initial={{ scale: 0, rotate: -180, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="text-[#f4a020]"
            >
              <svg className="h-16 w-16 fill-current" viewBox="0 0 24 24">
                <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4.5A2,2 0 0,1 14,6.5A2,2 0 0,1 12,8.5A2,2 0 0,1 10,6.5A2,2 0 0,1 12,4.5M12,19C9.24,19 7,16.76 7,14C7,11.5 8.9,9.5 11.25,9.08C10.75,9.83 10.5,10.68 10.5,11.5C10.5,13.98 12.52,16 15,16C15.82,16 16.67,15.75 17.42,15.25C17,17.6 15,19 12,19Z" />
              </svg>
            </motion.div>

            {/* Glowing Text */}
            <h1 className="text-[10px] font-bold text-[#f4a020] tracking-[3px] uppercase text-center mt-2">
              Ankit Patil
            </h1>
            
            {/* Sub Text */}
            <p className="text-[9px] text-[#555555] tracking-[1px] uppercase">
              Initializing System...
            </p>

            {/* Animated Loading Bar */}
            <div className="w-[200px] h-[1px] bg-[#333333] relative overflow-hidden mt-2">
              <motion.div
                initial={{ left: '-100%' }}
                animate={{ left: '0%' }}
                transition={{ delay: 0.3, duration: 1.4, ease: 'easeOut' }}
                className="absolute inset-y-0 w-full bg-[#f4a020]"
                style={{ width: '100%' }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="min-h-screen bg-slate-950 text-white font-sans pb-16 relative overflow-hidden">
      {/* 3D Animated Interactive Particle Background */}
      <ThreeDBackground />

      {/* Decorative Spheres */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 left-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Header Breadcrumb */}
        <div className="flex items-center gap-4 border-b border-slate-900 pb-6">
          <Link
            href="/"
            className="flex items-center justify-center h-9 w-9 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white font-header">About the Developer</h1>
            <p className="text-xs text-slate-500 mt-0.5 font-mono">Meet the Creator of VedaAI</p>
          </div>
        </div>

        {/* Double Column Profile + Contact Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-10 items-start">
          
          {/* Left Column: Glassmorphic Profile Card */}
          <div
            onMouseMove={handleCardMouseMove}
            onMouseLeave={handleCardMouseLeave}
            style={{
              transform: `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(0)`,
              transformStyle: 'preserve-3d',
              transition: 'transform 0.15s cubic-bezier(0.25, 1, 0.5, 1)',
            }}
            className="lg:col-span-5 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden flex flex-col items-center text-center shadow-xl group/card"
          >
            {/* Background design */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500" />
            
            {/* Avatar Frame */}
            <div 
              style={{ transform: 'translateZ(40px)' }}
              className="relative w-40 h-40 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-lg mt-4 group transition-transform duration-300"
            >
              <Image
                src="/ankit_photo.jpg"
                alt="Ankit Patil"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                priority
              />
            </div>

            {/* Profile Info */}
            <h2 style={{ transform: 'translateZ(30px)' }} className="text-2xl font-bold text-white mt-6 tracking-tight transition-transform font-header bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Ankit Patil</h2>

            {/* Quick Metadata Details */}
            <div className="w-full mt-6 grid grid-cols-2 gap-3 text-left">
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-850 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-cyan-400" />
                <div>
                  <div className="text-[9px] uppercase font-semibold text-slate-500">Institution</div>
                  <div className="text-xs font-bold text-white">RCPIT</div>
                </div>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-850 flex items-center gap-2">
                <User className="h-4 w-4 text-emerald-400" />
                <div>
                  <div className="text-[9px] uppercase font-semibold text-slate-500">Age</div>
                  <div className="text-xs font-bold text-white">19 Years</div>
                </div>
              </div>
            </div>

            {/* Social Buttons & Metrics */}
            <div className="mt-8 w-full border-t border-slate-800/80 pt-6">
              <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-4 text-center">Connect & Metrics</div>
              <div className="grid grid-cols-1 gap-3 w-full">
                
                {/* GitHub Card */}
                <a
                  href="https://github.com/ankitpatil7"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/80 border border-slate-850 hover:border-cyan-500/50 hover:bg-slate-900/60 transition-all text-slate-300 hover:text-white group relative overflow-hidden"
                  style={{ transform: 'translateZ(20px)' }}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 group-hover:text-white transition-colors">
                      <Github className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                      <div className="text-[11px] font-bold">GitHub</div>
                      <div className="text-[9px] text-slate-500 font-mono">@ankitpatil7</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-cyan-400 font-mono">6K+</div>
                    <div className="text-[8px] text-slate-500 uppercase tracking-wide">Profile Views</div>
                  </div>
                </a>

                {/* LinkedIn Card */}
                <a
                  href="https://www.linkedin.com/in/its-ankit-patil"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/80 border border-slate-850 hover:border-cyan-500/50 hover:bg-slate-900/60 transition-all text-slate-300 hover:text-white group relative overflow-hidden"
                  style={{ transform: 'translateZ(20px)' }}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 group-hover:text-white transition-colors">
                      <Linkedin className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                      <div className="text-[11px] font-bold">LinkedIn</div>
                      <div className="text-[9px] text-slate-500 font-mono">/its-ankit-patil</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-cyan-400 font-mono">10.5K+</div>
                    <div className="text-[8px] text-slate-500 uppercase tracking-wide">Followers</div>
                  </div>
                </a>

                {/* Instagram Card */}
                <a
                  href="https://www.instagram.com/ankit_offx"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/80 border border-slate-850 hover:border-cyan-500/50 hover:bg-slate-900/60 transition-all text-slate-300 hover:text-white group relative overflow-hidden"
                  style={{ transform: 'translateZ(20px)' }}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 group-hover:text-white transition-colors">
                      <Instagram className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                      <div className="text-[11px] font-bold">Instagram</div>
                      <div className="text-[9px] text-slate-500 font-mono">@ankit_offx</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-cyan-400 font-mono">4K+</div>
                    <div className="text-[8px] text-slate-500 uppercase tracking-wide">Followers</div>
                  </div>
                </a>

              </div>
            </div>
          </div>

          {/* Right Column: Achievements & Hackathons */}
          <div className="lg:col-span-7 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8 backdrop-blur-sm shadow-xl relative overflow-hidden">
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-slate-850 pb-4 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500 to-purple-500 shadow-md animate-pulse">
                <Award className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2 font-header">
                  🏆 Achievements & Hackathons | Experience
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 font-mono">Competitive track record and open source contributions</p>
              </div>
            </div>

            {/* Table Container */}
            <div className="overflow-x-auto w-full rounded-xl border border-slate-800/80 bg-slate-950/60">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800/85 bg-slate-900/60">
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Event/Org</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Organizer/Loc.</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Achievement/Role</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Recognition/Position</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/40">
                  {achievements.map((item, idx) => (
                    <tr 
                      key={idx} 
                      className="hover:bg-slate-900/40 transition-colors duration-150 group"
                    >
                      <td className="p-4 text-xs font-bold text-white group-hover:text-violet-400 transition-colors">
                        {item.event}
                      </td>
                      <td className="p-4 text-xs text-slate-400 font-mono">
                        {item.organizer}
                      </td>
                      <td className="p-4 text-xs text-slate-300">
                        {item.role}
                      </td>
                      <td className="p-4 text-xs">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${
                          item.recognition === 'OPEN SOURCE' || item.recognition === 'Contributer'
                            ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' 
                            : item.recognition === 'FIVE FIGURE FUNDING' || item.recognition.includes('$') || item.recognition === 'CashReward' || item.recognition === 'Grant'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-violet-500/10 text-violet-400 border-violet-500/20'
                        }`}>
                          {item.recognition}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Spotlight Banner: Quote & Ceremony Photo */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Quote Block (col-span-5) */}
          <div className="lg:col-span-5 bg-gradient-to-br from-slate-900/60 to-slate-950/60 border border-slate-800/80 rounded-2xl p-8 flex flex-col justify-center relative overflow-hidden backdrop-blur-sm shadow-xl min-h-[300px]">
            {/* Ambient glows */}
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
            
            {/* Quotation Icon */}
            <span className="text-6xl font-serif text-cyan-500/25 absolute top-4 left-6 select-none font-header">“</span>
            
            <blockquote className="relative z-10 text-lg sm:text-xl font-bold font-header text-slate-100 leading-relaxed italic text-center px-4">
              Don't call me lucky, I failed more times than you tried
            </blockquote>
            
            <div className="mt-6 text-center relative z-10">
              <div className="text-xs uppercase tracking-widest text-[#f4a020] font-mono">Rotary RYLA winner speech</div>
              <div className="text-[10px] text-slate-500 mt-1 font-mono">COEP Pune Stage</div>
            </div>
          </div>

          {/* Photo Frame with Auto-playing Story Slideshow (col-span-7) */}
          <div 
            className="lg:col-span-7 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 sm:p-6 backdrop-blur-sm shadow-xl relative overflow-hidden flex flex-col items-center justify-center min-h-[350px] sm:min-h-[450px]"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => {
              setIsPaused(false);
              setHoverSide(null);
            }}
          >
            {/* Background design */}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 z-30" />
            
            <div className="relative w-full aspect-video sm:aspect-[16/10] rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shadow-inner select-none">
              
              {/* Instagram-style Progress Bars */}
              <div className="absolute top-3 inset-x-3 z-30 flex gap-1.5 px-1">
                {stories.map((_, idx) => {
                  let fillWidth = '0%';
                  if (idx < activeStoryIndex) {
                    fillWidth = '100%';
                  } else if (idx === activeStoryIndex) {
                    fillWidth = `${storyProgress}%`;
                  }
                  return (
                    <div key={idx} className="h-1 flex-1 bg-slate-800/80 rounded-full overflow-hidden backdrop-blur-sm">
                      <div 
                        className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-[width] ease-linear duration-50"
                        style={{ width: fillWidth }}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Story Slides Presentation */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStoryIndex}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 w-full h-full"
                >
                  {/* Blurred Backdrop Layer (Handles any aspect ratio nicely) */}
                  <div className="absolute inset-0 w-full h-full overflow-hidden opacity-30 blur-xl pointer-events-none scale-110">
                    <Image
                      src={stories[activeStoryIndex].src}
                      alt=""
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  
                  {/* Sharp Foreground Layer (Fully readable newspaper clippings & ceremony photos) */}
                  <div className="absolute inset-0 w-full h-full flex items-center justify-center p-2">
                    <Image
                      src={stories[activeStoryIndex].src}
                      alt={stories[activeStoryIndex].title}
                      fill
                      className="object-contain"
                      priority
                      unoptimized
                    />
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Interactive Hover Cheat Sheets (Left / Right split clicks) */}
              <div 
                className="absolute inset-y-0 left-0 w-[30%] z-20 cursor-w-resize"
                onClick={handlePrevStory}
                onMouseEnter={() => setHoverSide('left')}
                onMouseLeave={() => setHoverSide(null)}
              />
              <div 
                className="absolute inset-y-0 right-0 w-[70%] z-20 cursor-e-resize"
                onClick={handleNextStory}
                onMouseEnter={() => setHoverSide('right')}
                onMouseLeave={() => setHoverSide(null)}
              />

              {/* Hover chevron indicators */}
              <div 
                className={`absolute left-4 top-1/2 -translate-y-1/2 z-30 p-1.5 rounded-full bg-slate-950/80 border border-slate-800 text-slate-300 pointer-events-none transition-all duration-300 ${
                  hoverSide === 'left' ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'
                }`}
              >
                <ChevronLeft className="h-5 w-5" />
              </div>
              <div 
                className={`absolute right-4 top-1/2 -translate-y-1/2 z-30 p-1.5 rounded-full bg-slate-950/80 border border-slate-800 text-slate-300 pointer-events-none transition-all duration-300 ${
                  hoverSide === 'right' ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2'
                }`}
              >
                <ChevronRight className="h-5 w-5" />
              </div>

              {/* Text Description Overlay */}
              <div className="absolute bottom-0 inset-x-0 z-20 bg-gradient-to-t from-slate-950 via-slate-950/85 to-transparent p-4 pt-12 text-left pointer-events-none">
                <div className="flex justify-between items-end gap-4">
                  <div className="space-y-1.5 max-w-[85%]">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[8px] font-bold border bg-cyan-500/10 text-cyan-400 border-cyan-500/20 uppercase tracking-widest font-mono">
                      {stories[activeStoryIndex].category}
                    </span>
                    <h4 className="text-xs sm:text-sm font-bold text-white tracking-wide font-header truncate">
                      {stories[activeStoryIndex].title}
                    </h4>
                  </div>
                  <div className="text-[10px] font-bold font-mono text-cyan-400 bg-slate-900/90 px-2 py-0.5 rounded border border-slate-800/80 backdrop-blur-sm shrink-0">
                    {activeStoryIndex + 1} / {stories.length}
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Bottom Section: Send a Message Form (Full Width) */}
        <div className="mt-12 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8 backdrop-blur-sm shadow-xl space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2 font-header">
              <Mail className="h-5 w-5 text-cyan-400" />
              Send a Message
            </h3>
            <p className="text-xs text-slate-500 mt-1">Have queries or project opportunities? Reach out directly.</p>
          </div>

          {/* Notification alert */}
          {success && (
            <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-xs flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{success}</span>
            </div>
          )}
          {error && (
            <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-400 text-xs flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Your Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. John Doe"
                  required
                  className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-600 focus:border-cyan-500 focus:outline-none transition-colors"
                />
              </div>
              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="e.g. john@example.com"
                  required
                  className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-600 focus:border-cyan-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Subject */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400">Subject</label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="e.g. Collaboration Proposal"
                required
                className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-600 focus:border-cyan-500 focus:outline-none transition-colors"
              />
            </div>

            {/* Message */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400">Message Content</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={4}
                placeholder="Type your message details here..."
                required
                className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-600 focus:border-cyan-500 focus:outline-none resize-none transition-colors"
              />
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full justify-center items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 px-4 py-3.5 text-xs font-bold text-white shadow-lg hover:from-cyan-400 hover:to-purple-500 disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer font-header"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  Sending Message...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send Message
                </>
              )}
            </button>
          </form>
        </div>

      </div>
    </main>
    <Footer />
    </div>
  </>
  );
}
