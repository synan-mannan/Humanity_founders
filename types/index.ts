export interface QuizAnswers {
  height: string; // e.g., "5'8\""
  weight: string; // e.g., "150" or "" (since weight is optional)
  waist: string; // e.g., "30"
  hip: string; // e.g., "38"
  waistFit: 'Snug' | 'Slightly relaxed' | 'Relaxed' | '';
  rise: 'High Rise' | 'Mid Rise' | 'Low Rise' | '';
  thighFit: 'Fitted' | 'Relaxed' | 'Loose' | '';
  brands: string[];
  brandSizes: Record<string, string>; // e.g., { "Levi's": "30", "Zara": "32" }
  frustration: 'Waist Gap' | 'Hip Tightness' | 'Wrong Length' | 'Too Tight in Thighs' | 'Rise Doesn\'t Feel Right' | 'Other' | '';
}

export type QuizMethod = 'manual' | 'voice';

export interface QuizQuestion {
  id: keyof QuizAnswers | 'brandSizes';
  title: string;
  voiceQuestion: string;
  description: string;
  type: 'select' | 'number' | 'multiselect' | 'brandSizes' | 'options';
  options?: string[];
  placeholder?: string;
  optional?: boolean;
}
