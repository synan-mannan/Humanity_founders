import { useEffect, useRef, useState, useCallback } from 'react';

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

export function useSpeechRecognition() {
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const recognitionRef = useRef<any>(null);
  const shouldListenRef = useRef(false);
  const isStartedRef = useRef(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        setSupported(true);
        const recognition = new SpeechRecognition();
        recognition.continuous = false; // We want single-phrase responses per step
        recognition.interimResults = true; // For live captions
        recognition.lang = 'en-US';
        recognitionRef.current = recognition;
      }
    }
  }, []);

  const stop = useCallback(() => {
    shouldListenRef.current = false;
    if (recognitionRef.current && isStartedRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {
        console.log('Recognition abort error:', e);
      }
    }
    setIsListening(false);
  }, []);

  const start = useCallback(() => {
    if (!supported || !recognitionRef.current) return;
    
    // Reset transcripts
    setTranscript('');
    setInterimTranscript('');
    shouldListenRef.current = true;

    if (!isStartedRef.current) {
      try {
        recognitionRef.current.start();
        isStartedRef.current = true;
      } catch (e) {
        console.log('Recognition start error (probably already running):', e);
      }
    }
  }, [supported]);

  useEffect(() => {
    if (!supported || !recognitionRef.current) return;

    const recognition = recognitionRef.current;

    const handleStart = () => {
      isStartedRef.current = true;
      setIsListening(true);
    };

    const handleEnd = () => {
      isStartedRef.current = false;
      setIsListening(false);
      // Auto-restart if we still want to listen and were stopped by a timeout
      if (shouldListenRef.current) {
        if (!isStartedRef.current) {
          try {
            recognition.start();
            isStartedRef.current = true;
          } catch (e) {
            console.log('Failed to auto-restart recognition:', e);
          }
        }
      }
    };

    const handleResult = (event: SpeechRecognitionEvent) => {
      let finalStr = '';
      let interimStr = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const result = event.results[i];
        if (result.isFinal) {
          finalStr += result[0].transcript;
        } else {
          interimStr += result[0].transcript;
        }
      }

      if (finalStr) {
        setTranscript((prev) => (prev + ' ' + finalStr).trim());
        setInterimTranscript('');
      } else {
        setInterimTranscript(interimStr);
      }
    };

    const handleError = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error, event.message);
      if (event.error === 'no-speech') {
        // Just let it cycle or restart if shouldListen is active
      } else if (event.error === 'not-allowed') {
        // Permission blocked
        shouldListenRef.current = false;
        setIsListening(false);
      }
    };

    recognition.addEventListener('start', handleStart);
    recognition.addEventListener('end', handleEnd);
    recognition.addEventListener('result', handleResult);
    recognition.addEventListener('error', handleError);

    return () => {
      recognition.removeEventListener('start', handleStart);
      recognition.removeEventListener('end', handleEnd);
      recognition.removeEventListener('result', handleResult);
      recognition.removeEventListener('error', handleError);
    };
  }, [supported]);

  return {
    start,
    stop,
    transcript,
    interimTranscript,
    isListening,
    supported,
    setTranscript,
  };
}
