'use client';

import React from 'react';

interface WaveformProps {
  isPlaying: boolean;
  color?: 'gold' | 'blue' | 'navy';
}

export function Waveform({ isPlaying, color = 'gold' }: WaveformProps) {
  const barCount = 18;
  const bars = Array.from({ length: barCount });

  const colorClasses = {
    gold: 'bg-gradient-to-t from-amber-500 to-yellow-300',
    blue: 'bg-gradient-to-t from-blue-600 to-cyan-400',
    navy: 'bg-gradient-to-t from-slate-900 to-indigo-800',
  };

  return (
    <div className="flex items-end justify-center gap-1.5 h-16 w-full max-w-[280px] mx-auto px-4 py-2 rounded-2xl bg-slate-50/5 border border-slate-200/10 backdrop-blur-sm">
      {bars.map((_, index) => {
        // Create custom height variations and animation delays
        const duration = 0.8 + (index % 4) * 0.15;
        const delay = (index % 5) * 0.12;

        return (
          <div
            key={index}
            className={`w-[6px] rounded-full transition-all duration-300 ${colorClasses[color]}`}
            style={{
              height: isPlaying ? '100%' : '15%',
              transform: isPlaying ? 'scaleY(1)' : 'scaleY(0.15)',
              animation: isPlaying
                ? `bounceWave ${duration}s ease-in-out infinite alternate`
                : 'none',
              animationDelay: isPlaying ? `${delay}s` : '0s',
            }}
          />
        );
      })}
      
      <style jsx global>{`
        @keyframes bounceWave {
          0% {
            height: 15%;
          }
          100% {
            height: 100%;
          }
        }
      `}</style>
    </div>
  );
}
export default Waveform;
