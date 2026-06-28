'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuizStore } from '@/store/quizStore';
import { QUESTIONS, ESTIMATED_TIMES } from '@/lib/quizConfig';
import { ChevronLeft, ChevronRight, HelpCircle, Check, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ManualQuizPage() {
  const router = useRouter();
  const {
    answers,
    currentStep,
    updateAnswer,
    updateBrandSize,
    nextStep,
    prevStep,
    resetQuiz,
  } = useQuizStore();

  const [validationError, setValidationError] = useState('');
  const [sessionResumed, setSessionResumed] = useState(false);

  // Check if session has stored answers to notify user
  useEffect(() => {
    if (answers.height || answers.waist || answers.brands.length > 0) {
      setSessionResumed(true);
      const timer = setTimeout(() => setSessionResumed(false), 3000);
      return () => clearTimeout(timer);
    }
  }, []);

  const question = QUESTIONS[currentStep - 1];

  const handleNext = () => {
    // Validation check
    if (question.id !== 'brandSizes' && question.id !== 'weight' && !question.optional) {
      const val = answers[question.id as keyof typeof answers];
      if (!val || (Array.isArray(val) && val.length === 0)) {
        setValidationError('Please select or fill in this field to continue.');
        return;
      }
    }
    
    // Dynamic brand size validation check
    if (question.id === 'brandSizes') {
      const missingSizes = answers.brands.some((b) => !answers.brandSizes[b]);
      if (missingSizes) {
        setValidationError('Please select a size for each brand.');
        return;
      }
    }

    setValidationError('');

    // Dynamic routing: if in brands step (step 8) and user selected no brands, skip brand sizes (step 9) and go to step 10
    if (question.id === 'brands' && answers.brands.length === 0) {
      updateAnswer('brandSizes', {});
      nextStep(); // moves to step 9
      setTimeout(() => nextStep(), 50); // double tap to skip to step 10
      return;
    }

    if (currentStep === 10) {
      router.push('/completion');
    } else {
      nextStep();
    }
  };

  const handlePrev = () => {
    setValidationError('');
    // Dynamic routing: if in step 10 and we skipped step 9, back should take us to step 8
    if (currentStep === 10 && answers.brands.length === 0) {
      prevStep(); // moves to step 9
      setTimeout(() => prevStep(), 50); // double tap back to step 8
      return;
    }
    prevStep();
  };

  const handleSkip = () => {
    setValidationError('');
    if (question.id === 'weight') {
      updateAnswer('weight', '');
    }
    if (currentStep === 10) {
      router.push('/completion');
    } else {
      nextStep();
    }
  };

  // Progress calculations
  const progressPercent = (currentStep / QUESTIONS.length) * 100;
  const timeRemaining = ESTIMATED_TIMES[currentStep - 1];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#FDFBF7] relative overflow-hidden select-none">
      {/* Background gradients */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-[#4A6984]/3 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-[#C5A059]/3 blur-[120px]" />

      {/* Resumed Session Alert */}
      <AnimatePresence>
        {sessionResumed && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: -20 }}
            exit={{ opacity: 0, y: -50 }}
            className="absolute top-8 z-50 px-4 py-2 bg-[#0A1128] text-[#FDFBF7] text-xs font-medium tracking-wide rounded-full shadow-lg border border-[#C5A059]/30 flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059] animate-pulse" />
            Resuming your saved fit profile
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main container */}
      <div className="w-full max-w-md flex flex-col justify-between py-6 px-6 min-h-[85vh] rounded-3xl glass-card border border-[#0A1128]/5 relative z-10">
        
        {/* Step Header / Progress */}
        <div>
          <div className="flex justify-between items-center text-[10px] tracking-widest font-semibold text-[#4A6984] uppercase">
            <span>Step {currentStep} of 10</span>
            <span>{timeRemaining}</span>
          </div>
          
          {/* Animated Progress Bar */}
          <div className="w-full h-1 bg-slate-200/50 rounded-full mt-2 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-[#4A6984] to-[#C5A059]"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ type: 'spring', stiffness: 80, damping: 15 }}
            />
          </div>
        </div>

        {/* Question Panel */}
        <div className="flex-1 my-6 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col h-full justify-between"
            >
              <div>
                <h2 className="text-xl font-medium text-[#0A1128] tracking-tight leading-snug">
                  {question.title}
                </h2>
                <p className="text-xs text-[#4A6984] mt-1.5 leading-relaxed">
                  {question.description}
                </p>
              </div>

              {/* Render Question Inputs dynamically */}
              <div className="mt-6 flex-1 flex flex-col justify-center min-h-[220px]">
                
                {/* SELECT Type Questions (Height, Waist, Hip) */}
                {question.type === 'select' && question.options && (
                  <div className="relative">
                    <select
                      value={answers[question.id as keyof typeof answers] as string}
                      onChange={(e) => {
                        updateAnswer(question.id as keyof typeof answers, e.target.value as any);
                        setValidationError('');
                      }}
                      className="w-full py-4 px-4 bg-white/80 border border-slate-200/80 rounded-2xl text-sm font-medium text-[#0A1128] focus:border-[#C5A059] focus:outline-none transition-colors appearance-none shadow-sm cursor-pointer"
                    >
                      <option value="" disabled>
                        {question.placeholder}
                      </option>
                      {question.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400 text-xs">
                      ▼
                    </div>
                  </div>
                )}

                {/* NUMBER Type Questions (Weight) */}
                {question.type === 'number' && (
                  <div>
                    <input
                      type="number"
                      placeholder={question.placeholder}
                      value={(answers[question.id as keyof typeof answers] as string) || ''}
                      onChange={(e) => {
                        updateAnswer(question.id as keyof typeof answers, e.target.value as any);
                        setValidationError('');
                      }}
                      className="w-full py-4 px-4 bg-white/80 border border-slate-200/80 rounded-2xl text-sm font-medium text-[#0A1128] focus:border-[#C5A059] focus:outline-none transition-colors shadow-sm"
                    />
                    <p className="text-[10px] text-slate-400 mt-2 text-right">Unit: lbs</p>
                  </div>
                )}

                {/* OPTIONS Card Select Type Questions (Waist Fit, Rise, Thigh Fit, Frustration) */}
                {question.type === 'options' && question.options && (
                  <div className="flex flex-col gap-2.5">
                    {question.options.map((opt) => {
                      const isSelected = answers[question.id as keyof typeof answers] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            updateAnswer(question.id as keyof typeof answers, opt as any);
                            setValidationError('');
                          }}
                          className={`w-full py-3.5 px-5 rounded-2xl border text-left text-xs font-semibold tracking-wide transition-all duration-300 flex justify-between items-center active:scale-[0.99] ${
                            isSelected
                              ? 'bg-[#0A1128] border-[#C5A059] text-white shadow-md shadow-[#0A1128]/5'
                              : 'bg-white/60 border-slate-200 text-[#0A1128] hover:border-slate-300'
                          }`}
                        >
                          {opt}
                          {isSelected && (
                            <div className="w-5 h-5 rounded-full bg-[#C5A059] flex items-center justify-center">
                              <Check className="w-3 h-3 text-[#0A1128] stroke-[3]" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* MULTISELECT Type (Brands selection) */}
                {question.type === 'multiselect' && question.options && (
                  <div className="h-[240px] overflow-y-auto pr-1 flex flex-wrap gap-2 content-start py-2">
                    {question.options.map((brand) => {
                      const isSelected = answers.brands.includes(brand);
                      return (
                        <button
                          key={brand}
                          type="button"
                          onClick={() => {
                            const newBrands = isSelected
                              ? answers.brands.filter((b) => b !== brand)
                              : [...answers.brands, brand];
                            updateAnswer('brands', newBrands);
                            setValidationError('');
                          }}
                          className={`py-2.5 px-4 rounded-full border text-[11px] font-semibold transition-all duration-200 active:scale-[0.97] ${
                            isSelected
                              ? 'bg-[#0A1128] border-[#C5A059] text-white font-bold'
                              : 'bg-white/80 border-slate-200 text-[#0A1128] hover:border-slate-300'
                          }`}
                        >
                          {brand}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* BRAND SIZES Dynamic Type */}
                {question.type === 'brandSizes' && (
                  <div className="max-h-[240px] overflow-y-auto pr-1 py-1 flex flex-col gap-3">
                    {answers.brands.length === 0 ? (
                      <div className="text-center py-6 text-[#4A6984] text-xs">
                        No brands selected. Press Next to continue.
                      </div>
                    ) : (
                      answers.brands.map((brand) => (
                        <div key={brand} className="flex items-center justify-between gap-4 p-3 bg-white/40 border border-slate-200/50 rounded-xl">
                          <span className="text-xs font-semibold text-[#0A1128] truncate max-w-[150px]">
                            {brand}
                          </span>
                          <select
                            value={answers.brandSizes[brand] || ''}
                            onChange={(e) => {
                              updateBrandSize(brand, e.target.value);
                              setValidationError('');
                            }}
                            className="py-2 px-3 bg-white border border-slate-200 rounded-lg text-[11px] font-medium text-[#0A1128] focus:border-[#C5A059] focus:outline-none"
                          >
                            <option value="" disabled>Size</option>
                            {Array.from({ length: 29 }, (_, i) => String(i + 24)).map((sz) => (
                              <option key={sz} value={sz}>{sz}</option>
                            ))}
                          </select>
                        </div>
                      ))
                    )}
                  </div>
                )}

              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer Actions */}
        <div>
          {/* Validation Alert */}
          {validationError && (
            <motion.p
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[11px] font-medium text-rose-500 mb-3 text-center"
            >
              {validationError}
            </motion.p>
          )}

          <div className="flex items-center justify-between gap-4 border-t border-slate-200/30 pt-4">
            {/* Back Button */}
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handlePrev}
                className="flex items-center gap-1.5 py-3 px-4 rounded-xl border border-slate-200/80 bg-white/60 hover:bg-slate-50 text-[#0A1128] text-xs font-semibold transition-colors active:scale-[0.98]"
              >
                <ChevronLeft className="w-4 h-4" />
                Back
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  resetQuiz();
                  router.push('/');
                }}
                className="py-3 px-4 rounded-xl border border-slate-200/80 bg-white/60 hover:bg-slate-50 text-slate-500 text-xs font-semibold transition-colors"
              >
                Exit
              </button>
            )}

            {/* Skip Button (Optional weight step or dynamic brand sizes if empty) */}
            {(question.optional || (question.id === 'brandSizes' && answers.brands.length === 0)) && (
              <button
                type="button"
                onClick={handleSkip}
                className="py-3 px-4 text-xs font-semibold tracking-wide text-slate-500 hover:text-[#0A1128] transition-colors"
              >
                Skip Question
              </button>
            )}

            {/* Next / Complete Button */}
            <button
              type="button"
              onClick={handleNext}
              className="flex items-center gap-1.5 py-3 px-5 rounded-xl bg-[#0A1128] text-white hover:bg-[#121f47] text-xs font-semibold transition-colors active:scale-[0.98] ml-auto"
            >
              {currentStep === 10 ? 'Complete Profile' : 'Next'}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
