import { useEffect, useRef, useState, useCallback } from 'react';

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      setSupported(true);
    }
  }, []);

  const cancel = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [supported]);

  const speak = useCallback((text: string, onEnd?: () => void) => {
    if (!supported) return;

    // Interrupt any current speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance;

    // Pick a high-quality natural-sounding English voice if available
    const voices = window.speechSynthesis.getVoices();
    // Prefer Google US English, Microsoft Aria, or Apple Premium/Samantha voices
    const preferredVoice = voices.find(
      (v) =>
        v.lang.startsWith('en-') &&
        (v.name.includes('Google') ||
          v.name.includes('Natural') ||
          v.name.includes('Samantha') ||
          v.name.includes('Aria') ||
          v.name.includes('Zira'))
    ) || voices.find((v) => v.lang.startsWith('en-')) || voices[0];

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    // Set voice properties for a friendly, engaging stylist persona
    utterance.rate = 1.05; // Slightly faster but natural
    utterance.pitch = 1.05; // Slightly warmer/friendlier pitch

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      if (onEnd) onEnd();
    };

    utterance.onerror = (e) => {
      // In some browsers, cancel triggers error event with code 'interrupted'
      setIsSpeaking(false);
      if (e.error !== 'interrupted' && onEnd) {
        onEnd();
      }
    };

    window.speechSynthesis.speak(utterance);
  }, [supported]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    speak,
    cancel,
    isSpeaking,
    supported,
  };
}
