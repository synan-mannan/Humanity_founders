// A robust client-side parser to convert spoken phrases into structured quiz data.

const WORD_TO_NUM: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100
};

// Helper to convert spoken English numbers into numeric values
function parseSpokenNumber(text: string): number | null {
  const normalized = text.toLowerCase().replace(/[^a-z0-9\s]/g, '');
  
  // Try extracting direct digits first
  const digitMatch = normalized.match(/\b\d+\b/);
  if (digitMatch) {
    return parseInt(digitMatch[0], 10);
  }

  // Otherwise convert words
  const words = normalized.split(/\s+/);
  let total = 0;
  let currentVal = 0;

  for (const word of words) {
    if (WORD_TO_NUM[word] !== undefined) {
      const val = WORD_TO_NUM[word];
      if (val === 100) {
        currentVal = (currentVal || 1) * 100;
      } else if (val >= 20 && val < 100) {
        currentVal += val;
      } else {
        currentVal += val;
      }
    } else if (word === 'and') {
      continue;
    }
  }
  total += currentVal;

  return total > 0 ? total : null;
}

export function parseHeight(speech: string): string | null {
  const text = speech.toLowerCase();
  
  // Look for patterns like "five foot eight", "5 8", "5 foot 11", "six two", "six foot"
  // Let's create a robust regular expression:
  const heightRegex = /\b(four|five|six|4|5|6)\s*(?:foot|feet|ft|')?\s*(eleven|ten|nine|eight|seven|six|five|four|three|two|one|zero|11|10|9|8|7|6|5|4|3|2|1|0|inch|inches|")?\b/;
  const match = text.match(heightRegex);
  
  if (match) {
    const feetStr = match[1];
    const inchesStr = match[2];
    
    // Parse feet
    let feet = 5;
    if (feetStr === 'four' || feetStr === '4') feet = 4;
    if (feetStr === 'five' || feetStr === '5') feet = 5;
    if (feetStr === 'six' || feetStr === '6') feet = 6;
    
    // Parse inches
    let inches = 0;
    if (inchesStr) {
      if (/\b\d+\b/.test(inchesStr)) {
        inches = parseInt(inchesStr, 10);
      } else {
        const wordMap: Record<string, number> = {
          zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
          seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11
        };
        inches = wordMap[inchesStr] ?? 0;
      }
    }
    
    // Validate range 4'10" - 6'2"
    const totalInches = (feet * 12) + inches;
    const minInches = (4 * 12) + 10; // 58
    const maxInches = (6 * 12) + 2;  // 74
    
    if (totalInches >= minInches && totalInches <= maxInches) {
      return `${feet}'${inches}"`;
    }
  }
  
  return null;
}

export function parseWeight(speech: string): string | 'skip' | null {
  const text = speech.toLowerCase();
  
  if (text.includes('skip') || text.includes('not say') || text.includes('no answer') || text.includes('pass')) {
    return 'skip';
  }
  
  const num = parseSpokenNumber(text);
  if (num && num >= 50 && num <= 400) {
    return String(num);
  }
  
  return null;
}

export function parseWaist(speech: string): string | null {
  const text = speech.toLowerCase();
  const num = parseSpokenNumber(text);
  
  // Waist range is 24 to 52
  if (num && num >= 24 && num <= 52) {
    return String(num);
  }
  return null;
}

export function parseHip(speech: string): string | null {
  const text = speech.toLowerCase();
  const num = parseSpokenNumber(text);
  
  // Hip range is 32 to 60
  if (num && num >= 32 && num <= 60) {
    return String(num);
  }
  return null;
}

export function parseWaistFit(speech: string): 'Snug' | 'Slightly relaxed' | 'Relaxed' | null {
  const text = speech.toLowerCase();
  
  if (text.includes('snug') || text.includes('tight') || text.includes('close')) {
    return 'Snug';
  }
  if (text.includes('slightly relaxed') || text.includes('semi relaxed') || text.includes('medium')) {
    return 'Slightly relaxed';
  }
  if (text.includes('relaxed') || text.includes('loose') || text.includes('baggy')) {
    return 'Relaxed';
  }
  
  return null;
}

export function parseRise(speech: string): 'High Rise' | 'Mid Rise' | 'Low Rise' | null {
  const text = speech.toLowerCase();
  
  if (text.includes('high rise') || text.includes('highrise') || text.includes('high')) {
    return 'High Rise';
  }
  if (text.includes('mid rise') || text.includes('midrise') || text.includes('mid') || text.includes('medium')) {
    return 'Mid Rise';
  }
  if (text.includes('low rise') || text.includes('lowrise') || text.includes('low')) {
    return 'Low Rise';
  }
  
  return null;
}

export function parseThighFit(speech: string): 'Fitted' | 'Relaxed' | 'Loose' | null {
  const text = speech.toLowerCase();
  
  if (text.includes('fitted') || text.includes('tight') || text.includes('slim') || text.includes('skinny')) {
    return 'Fitted';
  }
  if (text.includes('relaxed') || text.includes('straight') || text.includes('comfy')) {
    return 'Relaxed';
  }
  if (text.includes('loose') || text.includes('baggy') || text.includes('wide')) {
    return 'Loose';
  }
  
  return null;
}

export function parseBrands(speech: string, allBrands: string[]): string[] {
  const text = speech.toLowerCase().replace(/[^a-z0-9\s]/g, '');
  const selected: string[] = [];
  
  for (const brand of allBrands) {
    // Normalise brand name to check (e.g. "levi's" -> "levis" or "levi")
    const brandLower = brand.toLowerCase().replace(/[^a-z0-9\s]/g, '');
    
    // Check match for "levis", "wrangler", "american eagle", etc.
    // If it's a short brand like "lee", we look for word boundary
    const regex = new RegExp(`\\b${brandLower}\\b`, 'i');
    
    // Additional special matchers:
    if (brandLower === 'levis' && (text.includes('levis') || text.includes('levi'))) {
      selected.push(brand);
    } else if (brandLower === 'pepe jeans' && (text.includes('pepe') || text.includes('pepe jeans'))) {
      selected.push(brand);
    } else if (brandLower === 'lucky brand' && (text.includes('lucky') || text.includes('lucky brand'))) {
      selected.push(brand);
    } else if (regex.test(text)) {
      selected.push(brand);
    }
  }
  
  return selected;
}

export function parseBrandSize(speech: string): string | null {
  const text = speech.toLowerCase();
  const num = parseSpokenNumber(text);
  
  // Denim brand sizes range typically between 24 and 52
  if (num && num >= 24 && num <= 52) {
    return String(num);
  }
  return null;
}

export function parseFrustration(speech: string): 'Waist Gap' | 'Hip Tightness' | 'Wrong Length' | 'Too Tight in Thighs' | 'Rise Doesn\'t Feel Right' | 'Other' | null {
  const text = speech.toLowerCase();
  
  if (text.includes('gap') || text.includes('waist gap') || text.includes('loose at the waist') || text.includes('waist is big')) {
    return 'Waist Gap';
  }
  if (text.includes('hip tightness') || text.includes('tight in the hips') || text.includes('hips') || text.includes('tight at hip')) {
    return 'Hip Tightness';
  }
  if (text.includes('length') || text.includes('short') || text.includes('long') || text.includes('inseam') || text.includes('tall') || text.includes('petite')) {
    return 'Wrong Length';
  }
  if (text.includes('thigh') || text.includes('tight in thighs') || text.includes('thighs') || text.includes('quads')) {
    return 'Too Tight in Thighs';
  }
  if (text.includes('rise') || text.includes('crotch') || text.includes('wedgie') || text.includes('low') || text.includes('high waistband')) {
    return 'Rise Doesn\'t Feel Right';
  }
  if (text.includes('other') || text.includes('none') || text.includes('everything') || text.includes('different') || text.includes('something else')) {
    return 'Other';
  }
  
  return null;
}
