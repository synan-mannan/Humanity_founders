'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuizStore } from '@/store/quizStore';
import { Confetti } from '@/components/Confetti';
import { CheckCircle2, ArrowRight, ShieldCheck, Ruler, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CompletionPage() {
  const router = useRouter();
  const { answers, resetQuiz } = useQuizStore();
  const [countdown, setCountdown] = useState(5); // 5 seconds to let user read the beautifully generated passport!

  useEffect(() => {
    // Redirect after countdown
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleRedirect();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleRedirect = () => {
    // Clear quiz state and redirect to store front
    resetQuiz();
    window.location.href = 'https://jackie-jeans.vercel.app/';
  };

  // Generate a premium AI denim recommendation based on their answers
  const generateFitRecommendation = () => {
    const recommendedWaist = answers.waist || '30';
    const recommendedRise = answers.rise || 'Mid Rise';
    const recommendedThigh = answers.thighFit || 'Relaxed';
    
    let recommendation = `Your optimal fit is a ${recommendedWaist}&quot; waist in a ${recommendedRise} cut with ${recommendedThigh} legs.`;
    
    if (answers.frustration === 'Waist Gap') {
      recommendation += ` Specially constructed with contoured waistbands to eliminate the gap.`;
    } else if (answers.frustration === 'Hip Tightness') {
      recommendation += ` Tailored with a generous hip curve and standard taper.`;
    } else if (answers.frustration === 'Too Tight in Thighs') {
      recommendation += ` Engineered with extra thigh volume for athletic builds.`;
    } else if (answers.frustration === 'Wrong Length') {
      recommendation += ` Cut with custom raw hems customized for your ${answers.height || "5'8\""} height.`;
    }

    return recommendation;
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#FDFBF7] relative overflow-hidden select-none">
      {/* Confetti Explosion */}
      <Confetti />

      {/* Background gradients */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-[#4A6984]/3 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-[#C5A059]/3 blur-[120px]" />

      <div className="w-full max-w-md flex flex-col justify-between py-6 px-6 min-h-[85vh] rounded-3xl glass-card border border-[#0A1128]/5 relative z-10">
        
        {/* Success header */}
        <div className="text-center mt-2">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="inline-flex p-2 bg-[#C5A059]/10 rounded-full border border-[#C5A059]/25 text-[#C5A059] mb-3"
          >
            <CheckCircle2 className="w-6 h-6" />
          </motion.div>
          
          <h1 className="text-xl font-medium text-[#0A1128] tracking-tight">
            Fit Profile Completed
          </h1>
          <p className="text-[10px] tracking-wider text-[#4A6984] uppercase font-semibold mt-1">
            Analyzing denim dimensions
          </p>
        </div>

        {/* Denim Passport Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="my-5 p-5 rounded-2xl bg-gradient-to-b from-[#0A1128] to-[#121f47] border border-[#C5A059]/40 text-white shadow-xl relative overflow-hidden"
        >
          {/* Subtle logo vector outline backdrop */}
          <div className="absolute right-[-10px] bottom-[-20px] text-white/5 font-sans font-bold text-7xl select-none pointer-events-none tracking-tighter">
            JACKIE
          </div>

          <div className="flex justify-between items-start border-b border-white/10 pb-3.5 mb-3.5">
            <div>
              <div className="text-[9px] tracking-widest text-[#C5A059] font-bold uppercase">Denim Passport</div>
              <div className="text-xs font-semibold mt-0.5 tracking-wide">ID: JK-{(answers.height || "58").replace(/[^0-9]/g, '')}-{(answers.waist || "30")}</div>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[8px] text-slate-300 font-medium uppercase tracking-wider">Fit Match</span>
              <span className="text-xs font-bold text-[#C5A059] flex items-center gap-0.5">
                <Sparkles className="w-3 h-3 animate-pulse" />
                98%
              </span>
            </div>
          </div>

          {/* Measurements grids */}
          <div className="grid grid-cols-2 gap-4 text-left border-b border-white/10 pb-3.5 mb-3.5">
            <div>
              <div className="text-[8px] text-slate-400 font-semibold uppercase tracking-wider">Height & Weight</div>
              <div className="text-xs font-medium mt-0.5 text-slate-100">
                {answers.height || "5'8\""} {answers.weight ? `• ${answers.weight} lbs` : ''}
              </div>
            </div>
            <div>
              <div className="text-[8px] text-slate-400 font-semibold uppercase tracking-wider">Waist & Hips</div>
              <div className="text-xs font-medium mt-0.5 text-slate-100">
                {answers.waist || '30'}&quot; waist • {answers.hip || '38'}&quot; hip
              </div>
            </div>
            <div>
              <div className="text-[8px] text-slate-400 font-semibold uppercase tracking-wider">Fit Prefs</div>
              <div className="text-xs font-medium mt-0.5 text-slate-100 truncate">
                {answers.waistFit || 'Snug'} • {answers.thighFit || 'Relaxed'}
              </div>
            </div>
            <div>
              <div className="text-[8px] text-slate-400 font-semibold uppercase tracking-wider">Jeans Rise</div>
              <div className="text-xs font-medium mt-0.5 text-slate-100">
                {answers.rise || 'Mid Rise'}
              </div>
            </div>
          </div>

          {/* Sizing Comparison Brands */}
          <div className="border-b border-white/10 pb-3.5 mb-3.5">
            <div className="text-[8px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Benchmarked Brands</div>
            {answers.brands.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {answers.brands.slice(0, 4).map((b) => (
                  <span key={b} className="text-[9px] bg-white/10 py-1 px-2.5 rounded-full font-medium text-slate-200">
                    {b} (Sz {answers.brandSizes[b] || answers.waist || '30'})
                  </span>
                ))}
                {answers.brands.length > 4 && (
                  <span className="text-[9px] bg-white/10 py-1 px-2.5 rounded-full font-medium text-slate-200">
                    +{answers.brands.length - 4} more
                  </span>
                )}
              </div>
            ) : (
              <span className="text-[10px] text-slate-400 italic">No reference brands selected</span>
            )}
          </div>

          {/* AI Tailored Recommendations */}
          <div>
            <div className="text-[8px] text-slate-400 font-semibold uppercase tracking-wider mb-1 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
              AI Recommendation
            </div>
            <p className="text-[10px] text-slate-200 font-medium leading-relaxed italic" dangerouslySetInnerHTML={{ __html: generateFitRecommendation() }}>
            </p>
          </div>

        </motion.div>

        {/* Actions & Countdown */}
        <div className="mt-2 text-center">
          {/* Main button to store */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={handleRedirect}
            className="w-full flex items-center justify-center gap-2 py-4 px-6 bg-[#C5A059] hover:bg-[#b08e4a] text-[#0A1128] font-semibold text-xs rounded-2xl transition-all duration-300 shadow-md shadow-[#C5A059]/20 tracking-wider uppercase"
          >
            Continue to Jackie Jeans
            <ArrowRight className="w-4 h-4" />
          </motion.button>
          
          <div className="text-[10px] font-semibold text-[#4A6984] mt-4 flex items-center justify-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-[#C5A059] rounded-full animate-ping" />
            Redirecting in {countdown} seconds...
          </div>
        </div>

      </div>
    </div>
  );
}
