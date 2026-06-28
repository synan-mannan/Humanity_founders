import { useEffect, useRef, useState, useCallback } from 'react';

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>('');
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const updateVoices = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const allVoices = window.speechSynthesis.getVoices();
      // Filter to English voices
      const englishVoices = allVoices.filter((v) => v.lang.startsWith('en-'));
      setVoices(englishVoices);

      // If no voice is currently selected, pick a default
      setSelectedVoiceName((prev) => {
        if (prev && englishVoices.some((v) => v.name === prev)) return prev;
        
        // Pick preferred default
        const preferred = englishVoices.find(
          (v) =>
            v.name.includes('Google') ||
            v.name.includes('Natural') ||
            v.name.includes('Samantha') ||
            v.name.includes('Aria') ||
            v.name.includes('Zira')
        );
        return preferred ? preferred.name : (englishVoices[0]?.name || '');
      });
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      setSupported(true);
      updateVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = updateVoices;
      }
    }
  }, [updateVoices]);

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

    const allVoices = window.speechSynthesis.getVoices();
    const voiceToUse = allVoices.find((v) => v.name === selectedVoiceName) || 
                       allVoices.find((v) => v.lang.startsWith('en-')) || 
                       allVoices[0];

    if (voiceToUse) {
      utterance.voice = voiceToUse;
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
      setIsSpeaking(false);
      if (e.error !== 'interrupted' && onEnd) {
        onEnd();
      }
    };

    window.speechSynthesis.speak(utterance);
  }, [supported, selectedVoiceName]);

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
    voices,
    selectedVoiceName,
    setSelectedVoiceName,
  };
}
