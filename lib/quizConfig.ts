import { QuizQuestion, QuizAnswers } from '@/types';
import { BRANDS } from './brandList';

// Helper to generate range of numbers as strings
export const generateRange = (start: number, end: number, suffix = "") => {
  const list: string[] = [];
  for (let i = start; i <= end; i++) {
    list.push(`${i}${suffix}`);
  }
  return list;
};

export const HEIGHTS = [
  "4'10\"", "4'11\"", "5'0\"", "5'1\"", "5'2\"", "5'3\"", "5'4\"", "5'5\"",
  "5'6\"", "5'7\"", "5'8\"", "5'9\"", "5'10\"", "5'11\"", "6'0\"", "6'1\"", "6'2\""
];

export const WAIST_SIZES = generateRange(24, 52);
export const HIP_SIZES = generateRange(32, 60);
export const BRAND_SIZES = generateRange(24, 52); // standard denim sizing (waist inches)

export const INITIAL_ANSWERS: QuizAnswers = {
  height: '',
  weight: '',
  waist: '',
  hip: '',
  waistFit: '',
  rise: '',
  thighFit: '',
  brands: [],
  brandSizes: {},
  frustration: '',
};

export const QUESTIONS: QuizQuestion[] = [
  {
    id: 'height',
    title: 'How tall are you?',
    voiceQuestion: "First, let's get your height. How tall are you? Feel free to say something like, five foot eight.",
    description: 'Knowing your height helps us determine the optimal inseam and rise proportions.',
    type: 'select',
    options: HEIGHTS,
    placeholder: 'Select Height',
  },
  {
    id: 'weight',
    title: 'What is your weight? (Optional)',
    voiceQuestion: "Got it. Next, what is your weight? This is optional, so if you'd rather not say, just say skip.",
    description: 'We use weight to better understand your body structure and volume distribution.',
    type: 'number',
    placeholder: 'Enter weight in lbs',
    optional: true,
  },
  {
    id: 'waist',
    title: 'What is your waist size?',
    voiceQuestion: "Excellent. Let's talk measurements. What is your natural waist size in inches?",
    description: 'Measure around the narrowest part of your torso, typically just above your belly button.',
    type: 'select',
    options: WAIST_SIZES,
    placeholder: 'Select Waist Size (inches)',
  },
  {
    id: 'hip',
    title: 'What is your hip size?',
    voiceQuestion: "Understood. Next, what is your hip size in inches?",
    description: 'Measure around the fullest part of your hips and seat, keeping the tape parallel to the floor.',
    type: 'select',
    options: HIP_SIZES,
    placeholder: 'Select Hip Size (inches)',
  },
  {
    id: 'waistFit',
    title: 'How do you prefer your jeans to fit at the waist?',
    voiceQuestion: "Great. Now, how do you prefer your jeans to fit at the waist? Do you like it snug, slightly relaxed, or relaxed?",
    description: 'Your preference here determines how much ease we design into the waistband.',
    type: 'options',
    options: ['Snug', 'Slightly relaxed', 'Relaxed'],
  },
  {
    id: 'rise',
    title: 'What rises do you typically prefer?',
    voiceQuestion: "Got it. What rise style is your favorite? High Rise, Mid Rise, or Low Rise?",
    description: 'Rise refers to the distance from the crotch seam to the top of the waistband.',
    type: 'options',
    options: ['High Rise', 'Mid Rise', 'Low Rise'],
  },
  {
    id: 'thighFit',
    title: 'How would you describe your ideal thigh fit?',
    voiceQuestion: "Perfect. Next, how do you like the thigh fit? Fitted, relaxed, or loose?",
    description: 'This guides our cut selections, from slim/straight to relaxed/wide styles.',
    type: 'options',
    options: ['Fitted', 'Relaxed', 'Loose'],
  },
  {
    id: 'brands',
    title: 'Which denim brands do you currently wear?',
    voiceQuestion: "Excellent choice. Which of these brands do you currently wear? You can say things like, I wear Levi's and Gap, or select them from the list.",
    description: 'Select one or more brands. We will cross-reference their fit charts to ensure our recommendations are spot on.',
    type: 'multiselect',
    options: [...BRANDS],
  },
  {
    id: 'brandSizes',
    title: 'What sizes do you wear in these brands?',
    voiceQuestion: "Perfect. Now, what typical size do you wear in the brands you selected?",
    description: 'Please select your waist/jeans size for each of your selected brands.',
    type: 'brandSizes',
  },
  {
    id: 'frustration',
    title: 'What is your biggest frustration with jeans?',
    voiceQuestion: "Almost done. Finally, what is your biggest frustration with jeans? For example, is it waist gap, hip tightness, wrong length, or too tight in thighs?",
    description: 'We will calibrate our recommendations to specifically solve this pain point for you.',
    type: 'options',
    options: [
      'Waist Gap',
      'Hip Tightness',
      'Wrong Length',
      'Too Tight in Thighs',
      'Rise Doesn\'t Feel Right',
      'Other'
    ],
  }
];

export const ESTIMATED_TIMES = [
  '1m 45s remaining',
  '1m 35s remaining',
  '1m 25s remaining',
  '1m 15s remaining',
  '1m 00s remaining',
  '45s remaining',
  '35s remaining',
  '25s remaining',
  '15s remaining',
  '5s remaining'
];
