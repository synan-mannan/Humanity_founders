'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useQuizStore } from '@/store/quizStore';
import { QUESTIONS, ESTIMATED_TIMES, HEIGHTS, WAIST_SIZES, HIP_SIZES, BRAND_SIZES } from '@/lib/quizConfig';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import {
  parseHeight,
  parseWeight,
  parseWaist,
  parseHip,
  parseWaistFit,
  parseRise,
  parseThighFit,
  parseBrands,
  parseBrandSize,
  parseFrustration,
} from '@/lib/voiceParser';
import { Waveform } from '@/components/Waveform';
import { MicIndicator } from '@/components/MicIndicator';
import { Volume2, VolumeX, RefreshCw, X, ChevronRight, HelpCircle, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function VoiceQuizPage() {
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

  const { speak, cancel: cancelSpeak, isSpeaking, voices, selectedVoiceName, setSelectedVoiceName } = useSpeechSynthesis();
  const {
    start: startListening,
    stop: stopListening,
    transcript,
    interimTranscript,
    isListening,
    supported: recognitionSupported,
    setTranscript,
  } = useSpeechRecognition();

  // Voice engine control states
  const [isMuted, setIsMuted] = useState(false);
  const [stylistMessage, setStylistMessage] = useState('Initializing your Jackie tailor...');
  const [currentBrandIndex, setCurrentBrandIndex] = useState(0); // For looping through selected brands in step 9
  const [errorMessage, setErrorMessage] = useState('');
  
  // Track if we need to run greeting on start
  const hasGreetedRef = useRef(false);
  const isTransitioningRef = useRef(false);

  const question = QUESTIONS[currentStep - 1];

  // Random natural stylist acknowledgements
  const getRandomAck = () => {
    const acks = ['Perfect.', 'Got it.', 'Excellent.', 'Great.', 'Understood.'];
    return acks[Math.floor(Math.random() * acks.length)];
  };

  // Speaks the question and handles listening states
  const askQuestion = (qMessage: string) => {
    if (isMuted) return;
    
    stopListening();
    setStylistMessage(qMessage);
    
    speak(qMessage, () => {
      // Start listening once synthesis finishes
      if (!isMuted) {
        startListening();
      }
    });
  };

  // Main flow coordinator
  useEffect(() => {
    // Handle landing/greeting
    if (!hasGreetedRef.current) {
      hasGreetedRef.current = true;
      const greeting = "Hi! I'm your Jackie stylist. Let's find your perfect jeans in under two minutes.";
      setStylistMessage(greeting);
      speak(greeting, () => {
        // Trigger first question
        askQuestion(question.voiceQuestion);
      });
      return;
    }

    // Dynamic brand sizing sub-loop handler
    if (question.id === 'brandSizes') {
      const selectedBrands = answers.brands;
      if (selectedBrands.length === 0) {
        // No brands selected, skip brand sizing step entirely
        nextStep();
        return;
      }
      
      const activeBrand = selectedBrands[currentBrandIndex];
      if (activeBrand) {
        askQuestion(`What typical jeans size do you wear in ${activeBrand}?`);
      }
      return;
    }

    askQuestion(question.voiceQuestion);

    // Clean up speak on transitions
    return () => {
      cancelSpeak();
      stopListening();
    };
  }, [currentStep, isMuted]);

  // Handler for brand sizing index advance
  const handleBrandSizesAdvance = (parsedSize: string) => {
    const activeBrand = answers.brands[currentBrandIndex];
    updateBrandSize(activeBrand, parsedSize);
    
    const nextBrandIndex = currentBrandIndex + 1;
    if (nextBrandIndex < answers.brands.length) {
      // Keep asking size for next brand in the loop
      setCurrentBrandIndex(nextBrandIndex);
      const ack = getRandomAck();
      const nextBrand = answers.brands[nextBrandIndex];
      askQuestion(`${ack} Next, what size do you wear in ${nextBrand}?`);
    } else {
      // Reset index and proceed to step 10
      setCurrentBrandIndex(0);
      nextStep();
    }
  };

  // Main input processor that parses voice transcribing
  useEffect(() => {
    if (!transcript) return;

    // We process transcript after some period of user silence (debounce)
    const timeoutId = setTimeout(() => {
      processSpeechInput(transcript);
    }, 1500);

    return () => clearTimeout(timeoutId);
  }, [transcript]);

  const processSpeechInput = (spokenText: string) => {
    if (isTransitioningRef.current) return;
    
    // Stop listening immediately so we don't capture the AI's confirmation speech
    stopListening();
    setErrorMessage('');

    const text = spokenText.trim();
    let parsedValue: any = null;

    // Route parsing to appropriate handler
    switch (question.id) {
      case 'height':
        parsedValue = parseHeight(text);
        if (parsedValue) {
          updateAnswer('height', parsedValue);
          speak(`${getRandomAck()} ${parsedValue.replace("'", " foot ").replace('"', " inches")}. Got it.`, () => nextStep());
        }
        break;

      case 'weight':
        parsedValue = parseWeight(text);
        if (parsedValue === 'skip') {
          updateAnswer('weight', '');
          speak(`${getRandomAck()} We'll skip weight.`, () => nextStep());
        } else if (parsedValue) {
          updateAnswer('weight', parsedValue);
          speak(`${getRandomAck()} ${parsedValue} pounds. Got it.`, () => nextStep());
        }
        break;

      case 'waist':
        parsedValue = parseWaist(text);
        if (parsedValue) {
          updateAnswer('waist', parsedValue);
          speak(`${getRandomAck()} Waist ${parsedValue}. Got it.`, () => nextStep());
        }
        break;

      case 'hip':
        parsedValue = parseHip(text);
        if (parsedValue) {
          updateAnswer('hip', parsedValue);
          speak(`${getRandomAck()} Hips ${parsedValue}. Got it.`, () => nextStep());
        }
        break;

      case 'waistFit':
        parsedValue = parseWaistFit(text);
        if (parsedValue) {
          updateAnswer('waistFit', parsedValue);
          speak(`${getRandomAck()} ${parsedValue} fit at the waist.`, () => nextStep());
        }
        break;

      case 'rise':
        parsedValue = parseRise(text);
        if (parsedValue) {
          updateAnswer('rise', parsedValue);
          speak(`${getRandomAck()} ${parsedValue}. Understood.`, () => nextStep());
        }
        break;

      case 'thighFit':
        parsedValue = parseThighFit(text);
        if (parsedValue) {
          updateAnswer('thighFit', parsedValue);
          speak(`${getRandomAck()} Thighs ${parsedValue}.`, () => nextStep());
        }
        break;

      case 'brands':
        // Capture brands (multi-select can check multiple spoken names)
        const parsedBrands = parseBrands(text, QUESTIONS[7].options || []);
        if (parsedBrands.length > 0) {
          updateAnswer('brands', parsedBrands);
          const brandsStr = parsedBrands.join(' and ');
          speak(`${getRandomAck()} Selected ${brandsStr}.`, () => nextStep());
        } else if (text.toLowerCase().includes('none') || text.toLowerCase().includes('skip')) {
          updateAnswer('brands', []);
          speak(`${getRandomAck()} No brands. Let's move on.`, () => {
            updateAnswer('brandSizes', {});
            nextStep(); // moves to step 9 (which skips immediately in useEffect since brands empty)
          });
        }
        break;

      case 'brandSizes':
        parsedValue = parseBrandSize(text);
        if (parsedValue) {
          handleBrandSizesAdvance(parsedValue);
        }
        break;

      case 'frustration':
        parsedValue = parseFrustration(text);
        if (parsedValue) {
          updateAnswer('frustration', parsedValue);
          isTransitioningRef.current = true;
          speak(`Wonderful. We've built your fit profile. Let's review!`, () => {
            isTransitioningRef.current = false;
            router.push('/completion');
          });
        }
        break;
    }

    // Reset transcription to accept new responses
    setTranscript('');

    // If we could not parse anything, offer friendly suggestion
    if (!parsedValue && !isTransitioningRef.current) {
      const suggestMsg = question.optional
        ? "I didn't quite catch that. Could you repeat, or say 'skip' to pass?"
        : "Sorry, I missed that. Could you select an option from the panel, or repeat your choice?";
      
      setErrorMessage("Could not match speech. Try repeating or select below.");
      speak(suggestMsg, () => {
        if (!isMuted) startListening();
      });
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      // Restart speaking current question
      askQuestion(question.voiceQuestion);
    } else {
      setIsMuted(true);
      cancelSpeak();
      stopListening();
    }
  };

  const handleRestart = () => {
    cancelSpeak();
    stopListening();
    setTranscript('');
    setErrorMessage('');
    if (question.id === 'brandSizes') {
      setCurrentBrandIndex(0);
      askQuestion(`Let's re-try sizing. What size do you wear in ${answers.brands[0]}?`);
    } else {
      askQuestion(question.voiceQuestion);
    }
  };

  // Manual fallback selection helpers (interruption triggers cancellation of speech/listening)
  const handleManualSelection = (value: any) => {
    cancelSpeak();
    stopListening();
    setTranscript('');
    setErrorMessage('');

    if (question.id === 'brandSizes') {
      handleBrandSizesAdvance(value);
    } else {
      updateAnswer(question.id as any, value);
      speak(`${getRandomAck()} Option selected.`, () => {
        if (currentStep === 10) {
          router.push('/completion');
        } else {
          nextStep();
        }
      });
    }
  };

  const progressPercent = (currentStep / QUESTIONS.length) * 100;
  const timeRemaining = ESTIMATED_TIMES[currentStep - 1];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#FDFBF7] relative overflow-hidden select-none">
      {/* Background gradients */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-[#4A6984]/3 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-[#C5A059]/3 blur-[120px]" />

      {/* Main container */}
      <div className="w-full max-w-md flex flex-col justify-between py-6 px-6 min-h-[85vh] rounded-3xl glass-card border border-[#0A1128]/5 relative z-10">
        
        {/* Step Header */}
        <div>
          <div className="flex justify-between items-center text-[10px] tracking-widest font-semibold text-[#4A6984] uppercase">
            <span>Voice Stylist Session</span>
            <span>{timeRemaining}</span>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full h-1 bg-slate-200/50 rounded-full mt-2 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-[#4A6984] to-[#C5A059]"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ type: 'spring', stiffness: 80, damping: 15 }}
            />
          </div>
        </div>

        {/* AI Stylist Avatar & Sound Wave Visualizer */}
        <div className="flex flex-col items-center justify-center my-6 flex-1">
          {/* Animated Glowing Stylist Orb */}
          <div className="relative w-28 h-28 flex items-center justify-center mb-6">
            <motion.div
              animate={{
                scale: isSpeaking ? [1, 1.08, 1] : isListening ? [1, 1.04, 1] : 1,
                borderRadius: ["42% 58% 70% 30% / 45% 45% 55% 55%", "70% 30% 52% 48% / 60% 40% 60% 40%", "42% 58% 70% 30% / 45% 45% 55% 55%"],
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className={`absolute inset-0 bg-gradient-to-tr transition-colors duration-500 shadow-lg ${
                isMuted
                  ? 'from-slate-300 to-slate-400 shadow-slate-300/30'
                  : isSpeaking
                  ? 'from-[#0A1128] via-[#1E2E5B] to-[#C5A059] shadow-[#0A1128]/25'
                  : isListening
                  ? 'from-[#C5A059] to-amber-300 shadow-amber-500/25'
                  : 'from-[#4A6984] to-[#C5A059] shadow-[#4A6984]/25'
              }`}
            />
            {/* Visualizer center glow */}
            <div className="relative w-24 h-24 rounded-full bg-[#FDFBF7]/90 backdrop-blur-md flex flex-col items-center justify-center border border-white/50">
              <span className="text-[10px] tracking-wider font-bold text-[#0A1128] uppercase">
                {isMuted ? 'Muted' : isSpeaking ? 'Stylist' : isListening ? 'Listening' : 'Ready'}
              </span>
            </div>
          </div>

          {/* Sound waves displaying volume feed */}
          <div className="w-full min-h-[48px] flex items-center justify-center">
            <Waveform isPlaying={isSpeaking || isListening} color={isListening ? 'gold' : 'blue'} />
          </div>

          {/* Voice Stylist Captions Block */}
          <div className="mt-6 w-full text-center px-2">
            <p className="text-sm font-medium text-[#0A1128] leading-relaxed max-w-[280px] mx-auto min-h-[44px]">
              &ldquo;{stylistMessage}&rdquo;
            </p>
            
            {/* Real-time live captions */}
            {isListening && (interimTranscript || transcript) && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/10 inline-block text-[11px] text-amber-800 font-semibold tracking-wide"
              >
                You said: &ldquo;{interimTranscript || transcript}&rdquo;
              </motion.div>
            )}
            
            {/* Fallback parser error alert */}
            {errorMessage && (
              <p className="text-[10px] text-rose-500 font-semibold mt-2">{errorMessage}</p>
            )}
          </div>
        </div>

        {/* Fallback Inputs Panel (In case of noise, bad transcription, or Speech Synthesis blocks) */}
        <div className="bg-white/40 border border-slate-200/40 rounded-2xl p-4 my-2 max-h-[220px] overflow-y-auto">
          <div className="text-[9px] tracking-wider font-bold text-[#4A6984] uppercase mb-2 flex items-center gap-1.5 justify-center">
            <HelpCircle className="w-3 h-3 text-[#C5A059]" />
            Fallback: Click to select or override
          </div>

          {/* Render input overrides based on question step */}
          <div className="flex flex-wrap gap-1.5 justify-center">
            {question.type === 'select' && question.id === 'height' && (
              HEIGHTS.map((h) => (
                <button key={h} onClick={() => handleManualSelection(h)} className={`text-[10px] py-1.5 px-3 rounded-full border bg-white ${answers.height === h ? 'border-[#C5A059] bg-[#0A1128] text-white font-semibold' : 'border-slate-200 text-slate-700'}`}>{h}</button>
              ))
            )}
            {question.type === 'select' && question.id === 'waist' && (
              WAIST_SIZES.slice(4, 18).map((w) => (
                <button key={w} onClick={() => handleManualSelection(w)} className={`text-[10px] py-1.5 px-3 rounded-full border bg-white ${answers.waist === w ? 'border-[#C5A059] bg-[#0A1128] text-white font-semibold' : 'border-slate-200 text-slate-700'}`}>{w}&quot;</button>
              ))
            )}
            {question.type === 'select' && question.id === 'hip' && (
              HIP_SIZES.slice(4, 18).map((hp) => (
                <button key={hp} onClick={() => handleManualSelection(hp)} className={`text-[10px] py-1.5 px-3 rounded-full border bg-white ${answers.hip === hp ? 'border-[#C5A059] bg-[#0A1128] text-white font-semibold' : 'border-slate-200 text-slate-700'}`}>{hp}&quot;</button>
              ))
            )}
            {question.type === 'number' && question.id === 'weight' && (
              <div className="flex gap-2 w-full max-w-[200px] items-center">
                <input
                  type="number"
                  placeholder="lbs"
                  className="py-1 px-3 bg-white border border-slate-200 rounded-lg text-xs w-full text-center"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleManualSelection((e.target as HTMLInputElement).value);
                    }
                  }}
                />
                <button onClick={() => handleManualSelection('150')} className="text-[10px] py-1.5 px-2 bg-slate-100 rounded-lg whitespace-nowrap">Use 150 lbs</button>
              </div>
            )}
            {question.type === 'options' && question.options && (
              question.options.map((opt) => (
                <button key={opt} onClick={() => handleManualSelection(opt)} className={`text-[10px] py-2 px-4 rounded-xl border bg-white ${answers[question.id as keyof typeof answers] === opt ? 'border-[#C5A059] bg-[#0A1128] text-white font-semibold' : 'border-slate-200 text-slate-700'}`}>{opt}</button>
              ))
            )}
            {question.type === 'multiselect' && question.options && (
              <div className="flex flex-wrap gap-1.5 justify-center max-h-[140px] overflow-y-auto">
                {question.options.map((brand) => {
                  const selected = answers.brands.includes(brand);
                  return (
                    <button
                      key={brand}
                      onClick={() => {
                        const newBrands = selected
                          ? answers.brands.filter((b) => b !== brand)
                          : [...answers.brands, brand];
                        updateAnswer('brands', newBrands);
                      }}
                      className={`text-[9px] py-1.5 px-2.5 rounded-full border transition-all ${
                        selected ? 'bg-[#0A1128] border-[#C5A059] text-white font-bold' : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {brand}
                    </button>
                  );
                })}
                <button onClick={() => handleManualSelection(answers.brands)} className="w-full text-[10px] mt-2 py-1.5 bg-[#0A1128] text-white font-semibold rounded-lg flex items-center justify-center gap-1">
                  Confirm Brands <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            {question.type === 'brandSizes' && answers.brands.length > 0 && (
              <div className="flex flex-col gap-2 w-full items-center">
                <p className="text-[10px] font-semibold text-[#0A1128]">{answers.brands[currentBrandIndex]}</p>
                <div className="flex flex-wrap gap-1 justify-center">
                  {BRAND_SIZES.slice(4, 18).map((sz) => (
                    <button key={sz} onClick={() => handleManualSelection(sz)} className="text-[9px] py-1 px-2.5 rounded border border-slate-200 bg-white hover:border-[#C5A059] text-slate-700">{sz}</button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Voice Selection Panel */}
        {voices.length > 0 && (
          <div className="mt-2 mb-1 flex items-center justify-between gap-3 px-3 py-2 bg-white/40 border border-slate-200/25 rounded-2xl">
            <span className="text-[9px] tracking-wider font-bold text-[#4A6984] uppercase">
              Stylist Voice:
            </span>
            <select
              value={selectedVoiceName}
              onChange={(e) => {
                setSelectedVoiceName(e.target.value);
                // Promptly preview selected voice
                cancelSpeak();
                stopListening();
                setTimeout(() => {
                  speak("Hello! I am your new Jackie Stylist.");
                }, 100);
              }}
              className="py-1 px-2.5 bg-white border border-slate-200 rounded-lg text-[10px] font-medium text-[#0A1128] focus:border-[#C5A059] focus:outline-none max-w-[180px] truncate cursor-pointer"
            >
              {voices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name.replace('Microsoft', '').replace('Google', '').replace('Apple', '').trim()} ({v.lang})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Global Control Panel */}
        <div className="flex items-center justify-between border-t border-slate-200/30 pt-4 mt-2">
          {/* Exit */}
          <button
            type="button"
            onClick={() => {
              resetQuiz();
              router.push('/');
            }}
            className="p-3 rounded-xl border border-slate-200/80 bg-white/60 hover:bg-slate-50 text-slate-500 hover:text-rose-500 transition-colors"
            title="Exit quiz"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Mute Button */}
          <button
            type="button"
            onClick={toggleMute}
            className={`flex items-center gap-1.5 py-2.5 px-4 rounded-xl border transition-all ${
              isMuted
                ? 'bg-rose-50 border-rose-200 text-rose-600 font-semibold'
                : 'bg-white border-slate-200 text-[#0A1128] hover:bg-slate-50'
            }`}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span className="text-[10px] tracking-wider uppercase font-semibold">Unmute</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span className="text-[10px] tracking-wider uppercase font-semibold">Mute AI</span>
              </>
            )}
          </button>

          {/* Restart Question */}
          <button
            type="button"
            onClick={handleRestart}
            className="p-3 rounded-xl border border-slate-200/80 bg-white/60 hover:bg-slate-50 text-[#0A1128]"
            title="Repeat current question"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
