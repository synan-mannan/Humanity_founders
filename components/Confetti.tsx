'use client';

import { useEffect } from 'react';
import confetti from 'canvas-confetti';

export function Confetti() {
  useEffect(() => {
    // Custom luxury brand color palette for confetti
    const colors = ['#C5A059', '#3B5998', '#0A1128', '#FDFBF7'];

    // Fire standard blast from center
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
      colors: colors,
    });

    // Fire side cannons shortly after
    const end = Date.now() + 2 * 1000;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors,
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  }, []);

  return null;
}

export default Confetti;
