'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuizStore } from '@/store/quizStore';
import { Sparkles, Compass, MessageSquare, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LandingPage() {
  const router = useRouter();
  const { setQuizMethod, resetQuiz } = useQuizStore();
  const [selectedMethod, setSelectedMethod] = useState<'voice' | 'manual'>('voice');

  const handleStart = () => {
    resetQuiz();
    setQuizMethod(selectedMethod);
    if (selectedMethod === 'voice') {
      router.push('/voice');
    } else {
      router.push('/manual');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#FDFBF7] relative overflow-hidden select-none">
      {/* Background soft ambient gradients */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-[#4A6984]/5 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-[#C5A059]/5 blur-[120px]" />

      {/* Main Luxury Container mimicking a mobile-first premium card layout on desktop */}
      <div className="w-full max-w-md flex flex-col justify-between py-8 px-6 min-h-[85vh] rounded-3xl glass-card border border-[#0A1128]/5 relative z-10">
        
        {/* Brand Header */}
        <div className="text-center mt-4">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-3xl font-light tracking-[0.25em] text-[#0A1128] font-sans">
              JACKIE
            </h1>
            <p className="text-[10px] tracking-[0.4em] text-[#4A6984] mt-1 font-semibold uppercase">
              Premium Denim Tailors
            </p>
          </motion.div>
        </div>

        {/* Brand Intro Hero */}
        <div className="my-6 text-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <h2 className="text-xl font-medium text-[#0A1128] tracking-tight">
              Smart Fit Onboarding
            </h2>
            <p className="text-xs text-[#4A6984] mt-2 max-w-[280px] mx-auto leading-relaxed">
              Find your perfect denim match in under 2 minutes. Choose your onboarding experience below.
            </p>
          </motion.div>
        </div>

        {/* Methods Selection Cards */}
        <div className="flex flex-col gap-4 my-4">
          {/* Card 1: AI Stylist (Voice Mode) */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            onClick={() => setSelectedMethod('voice')}
            className={`cursor-pointer p-5 rounded-2xl border-2 transition-all duration-300 relative overflow-hidden ${
              selectedMethod === 'voice'
                ? 'bg-gradient-to-br from-[#0A1128] to-[#121f47] border-[#C5A059] text-white shadow-xl shadow-[#0A1128]/10'
                : 'bg-white/60 border-slate-200/80 text-[#0A1128] hover:border-slate-300'
            }`}
          >
            {/* Recommended Tag */}
            <div className={`absolute top-3 right-3 flex items-center gap-1 text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold border ${
              selectedMethod === 'voice'
                ? 'bg-[#C5A059]/20 border-[#C5A059]/40 text-[#C5A059]'
                : 'bg-amber-500/10 border-amber-500/20 text-[#C5A059]'
            }`}>
              <Sparkles className="w-2.5 h-2.5" />
              Recommended
            </div>

            <div className="flex gap-4 items-start">
              <div className={`p-3 rounded-xl ${
                selectedMethod === 'voice' ? 'bg-white/10 text-[#C5A059]' : 'bg-[#0A1128]/5 text-[#0A1128]'
              }`}>
                <MessageSquare className="w-5 h-5" />
              </div>
              <div className="flex-1 mt-0.5">
                <h3 className="text-sm font-semibold tracking-wide">AI Stylist (Voice)</h3>
                <p className={`text-[11px] mt-1 leading-relaxed ${
                  selectedMethod === 'voice' ? 'text-slate-300' : 'text-[#4A6984]'
                }`}>
                  A conversational voice experience. Just talk naturally with your personal tailor to measure your fit.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Card 2: Manual Fit Quiz */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            onClick={() => setSelectedMethod('manual')}
            className={`cursor-pointer p-5 rounded-2xl border-2 transition-all duration-300 ${
              selectedMethod === 'manual'
                ? 'bg-[#0A1128] border-[#C5A059] text-white shadow-xl shadow-[#0A1128]/10'
                : 'bg-white/60 border-slate-200/80 text-[#0A1128] hover:border-slate-300'
            }`}
          >
            <div className="flex gap-4 items-start">
              <div className={`p-3 rounded-xl ${
                selectedMethod === 'manual' ? 'bg-white/10 text-[#C5A059]' : 'bg-[#0A1128]/5 text-[#0A1128]'
              }`}>
                <Compass className="w-5 h-5" />
              </div>
              <div className="flex-1 mt-0.5">
                <h3 className="text-sm font-semibold tracking-wide">Manual Fit Quiz</h3>
                <p className={`text-[11px] mt-1 leading-relaxed ${
                  selectedMethod === 'manual' ? 'text-slate-300' : 'text-[#4A6984]'
                }`}>
                  A traditional interactive questionnaire. Step-by-step form selection with size and fit diagrams.
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Global Action CTA Button */}
        <div className="mt-6 mb-2">
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            onClick={handleStart}
            className="w-full flex items-center justify-center gap-2 py-4 px-6 bg-[#C5A059] hover:bg-[#b08e4a] active:scale-[0.98] text-[#0A1128] font-semibold text-sm rounded-2xl transition-all duration-300 shadow-md shadow-[#C5A059]/20 tracking-wider uppercase"
          >
            Find My Perfect Fit
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
