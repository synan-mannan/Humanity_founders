import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { QuizAnswers, QuizMethod } from '@/types';
import { INITIAL_ANSWERS } from '@/lib/quizConfig';

interface QuizState {
  answers: QuizAnswers;
  currentStep: number; // 1 to 10
  quizMethod: QuizMethod | null;
  completed: boolean;
  updateAnswer: <K extends keyof QuizAnswers>(key: K, value: QuizAnswers[K]) => void;
  updateBrandSize: (brand: string, size: string) => void;
  nextStep: () => void;
  prevStep: () => void;
  setQuizMethod: (method: QuizMethod | null) => void;
  resetQuiz: () => void;
  setCompleted: (completed: boolean) => void;
}

export const useQuizStore = create<QuizState>()(
  persist(
    (set) => ({
      answers: INITIAL_ANSWERS,
      currentStep: 1,
      quizMethod: null,
      completed: false,
      updateAnswer: (key, value) =>
        set((state) => ({
          answers: {
            ...state.answers,
            [key]: value,
          },
        })),
      updateBrandSize: (brand, size) =>
        set((state) => ({
          answers: {
            ...state.answers,
            brandSizes: {
              ...state.answers.brandSizes,
              [brand]: size,
            },
          },
        })),
      nextStep: () =>
        set((state) => ({
          currentStep: Math.min(state.currentStep + 1, 10),
        })),
      prevStep: () =>
        set((state) => ({
          currentStep: Math.max(state.currentStep - 1, 1),
        })),
      setQuizMethod: (method) =>
        set(() => ({
          quizMethod: method,
        })),
      resetQuiz: () =>
        set(() => ({
          answers: INITIAL_ANSWERS,
          currentStep: 1,
          quizMethod: null,
          completed: false,
        })),
      setCompleted: (completed) =>
        set(() => ({
          completed,
        })),
    }),
    {
      name: 'jackie-jeans-quiz-store',
    }
  )
);
