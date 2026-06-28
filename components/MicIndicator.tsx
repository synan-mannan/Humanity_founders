'use client';

import React from 'react';
import { Mic, MicOff } from 'lucide-react';

interface MicIndicatorProps {
  isListening: boolean;
  isMuted?: boolean;
  onClick?: () => void;
}

export function MicIndicator({ isListening, isMuted = false, onClick }: MicIndicatorProps) {
  return (
    <div className="relative flex items-center justify-center">
      {/* Concentric Pulsing Rings (Only visible when listening and not muted) */}
      {isListening && !isMuted && (
        <>
          <div className="absolute w-24 h-24 rounded-full bg-amber-500/10 animate-ping" />
          <div className="absolute w-32 h-32 rounded-full bg-amber-500/5 animate-pulse" />
        </>
      )}

      <button
        onClick={onClick}
        type="button"
        className={`relative z-10 flex items-center justify-center w-16 h-16 rounded-full border transition-all duration-300 shadow-lg ${
          isMuted
            ? 'bg-slate-100 border-slate-300 text-slate-400 hover:bg-slate-200'
            : isListening
            ? 'bg-amber-500 border-amber-600 text-white shadow-amber-500/30'
            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
        }`}
      >
        {isMuted ? (
          <MicOff className="w-6 h-6 animate-pulse" />
        ) : (
          <Mic className={`w-6 h-6 ${isListening ? 'animate-bounce' : ''}`} />
        )}
      </button>
    </div>
  );
}

export default MicIndicator;
