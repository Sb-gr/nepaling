/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Consonant character map (Sanskrit/Nepali) with inherent halant
export const CONSONANTS: { [key: string]: string } = {
  "ka": "क", "kha": "ख", "ga": "ग", "gha": "घ", "nga": "ङ",
  "ca": "च", "cha": "च", "chha": "छ", "ja": "ज", "jha": "झ", "yna": "ञ",
  "Ta": "ट", "Tha": "ठ", "Da": "ड", "Dha": "ढ", "Na": "ण",
  "ta": "त", "tha": "थ", "da": "द", "dha": "ध", "na": "न",
  "pa": "प", "pha": "फ", "fa": "फ", "ba": "ब", "bha": "भ", "ma": "म",
  "ya": "य", "ra": "र", "la": "ल", "wa": "व", "sha": "श", "Sha": "ष", "sa": "स", "ha": "ह",
  "ksha": "क्ष", "tra": "त्र", "gya": "ज्ञ", "jna": "ज्ञ"
};

export const BASE_CONSONANTS: { [key: string]: string } = {
  "kh": "ख", "gh": "घ", "ng": "ङ", "chh": "छ", "ch": "च", "jh": "ज", "yn": "ञ",
  "Th": "ठ", "Dh": "ढ", "th": "थ", "dh": "ध", "ph": "फ", "bh": "भ", "sh": "श", "Sh": "ष",
  "ks": "क्ष", "tr": "त्र", "gy": "ज्ञ", "jn": "ज्ञ",
  "k": "क", "g": "ग", "j": "ज", "T": "ट", "D": "ड", "N": "ण", "t": "त", "d": "द", "n": "न",
  "p": "प", "f": "फ", "b": "ब", "v": "व", "m": "म", "y": "य", "r": "र", "l": "ल", "w": "व",
  "s": "स", "h": "ह", "x": "क्ष"
};

// Independent vowels that start words
export const INDEPENDENT_VOWELS: { [key: string]: string } = {
  "aa": "आ", "a": "अ", "A": "आ",
  "ee": "ई", "e": "ए", "i": "इ", "I": "ई",
  "oo": "ऊ", "o": "ओ", "u": "उ", "U": "ऊ",
  "ai": "ऐ", "au": "औ", "ou": "औ", "am": "अं", "an": "अं", "ah": "अः", "ri": "ऋ"
};

// Vowel matras (modifiers) applied following a consonant
export const MATRAS: { [key: string]: string } = {
  "aa": "ा", "a": "", "A": "ा",
  "ee": "ी", "e": "े", "i": "ि", "I": "ी",
  "oo": "ू", "o": "ो", "u": "ु", "U": "ू",
  "ai": "ै", "au": "ौ", "ou": "ौ", "am": "ं", "an": "ं", "ah": "ः", "ri": "ृ"
};

// High frequency common exceptions to improve natural romanized writing
const COMMON_DICTIONARY: { [key: string]: string } = {
  "aama": "आमा",
  "mero": "मेरो",
  "ghar": "घर",
  "namaste": "नमस्ते",
  "sathi": "साथी",
  "saathi": "साथी",
  "khabar": "खबर",
  "kasto": "कस्तो",
  "bidesh": "विदेश",
  "nepal": "नेपाल",
  "dhanyabaad": "धन्यवाद",
  "dhanyabad": "धन्यवाद",
  "tapai": "तपाईं",
  "timi": "तिमी",
  "ma": "म",
  "yo": "यो",
  "ko": "को",
  "ho": "हो",
  "cha": "छ",
  "chha": "छ",
  "hijo": "हिजो",
  "aaja": "आज",
  "bholi": "भोलि",
  "pani": "पनी",
  "ahile": "अहिले",
  "ramro": "राम्रो",
  "sanchai": "सन्चै",
  "kathmandu": "काठमाडौँ",
  "pokhara": "पोखरा",
  "lumbini": "लुम्बिनी",
  "daju": "दाजु",
  "bhai": "भाइ",
  "didi": "दिदी",
  "baini": "बहिनी",
  "buwa": "बुवा",
  "hajurba": "हजुरबा",
  "hajurama": "हजुरआमा"
};

/**
 * Transliterates a single Romanized English word into Unicode Nepali.
 */
export function transliterateWord(word: string): string {
  if (!word) return "";
  
  // Clean punctuation or special characters
  const cleanWord = word.trim().toLowerCase();
  
  // Check our special dictionary first to get maximum precision for daily words
  if (COMMON_DICTIONARY[cleanWord]) {
    // Preserve case conventions slightly or just return mapped
    return COMMON_DICTIONARY[cleanWord];
  }

  let result = "";
  let i = 0;
  let lastWasConsonant = false;
  let len = word.length;

  while (i < len) {
    const char3 = word.substring(i, i + 3).toLowerCase();
    const char2 = word.substring(i, i + 2).toLowerCase();
    const char1 = word.substring(i, i + 1);

    // 1. 3-character consonant complex (e.g. ksh)
    if (i + 3 <= len && char3 === "ksh") {
      const mapped = "क्ष";
      result += mapped + "्";
      lastWasConsonant = true;
      i += 3;
      continue;
    }

    // 2. 2-character Vowels (aa, ee, oo, ai, au, ou, ri)
    if (i + 2 <= len && ["aa", "ee", "oo", "ai", "au", "ou", "ri"].includes(char2)) {
      const isCapitalA = word.substring(i, i + 2) === "Aa" || word.substring(i, i + 2) === "AA";
      const key = isCapitalA ? "aa" : char2;
      if (lastWasConsonant) {
        if (result.endsWith("्")) {
          result = result.substring(0, result.length - 1);
        }
        result += MATRAS[key];
        lastWasConsonant = false;
      } else {
        result += INDEPENDENT_VOWELS[key];
        lastWasConsonant = false;
      }
      i += 2;
      continue;
    }

    // 3. 2-character Consonants (kh, gh, ng, jh, th, dh, ph, bh, sh, Sh, tr, gy, jn)
    if (i + 2 <= len && Object.keys(BASE_CONSONANTS).filter(k => k.length === 2).includes(char2)) {
      const mapped = BASE_CONSONANTS[char2];
      result += mapped + "्";
      lastWasConsonant = true;
      i += 2;
      continue;
    }

    // 4. 1-character Vowels (a, e, i, o, u, A)
    if (["a", "e", "i", "o", "u", "A"].includes(char1)) {
      const key = char1; // preserve upper A
      const lookupKey = char1.toLowerCase();
      if (lastWasConsonant) {
        if (result.endsWith("्")) {
          result = result.substring(0, result.length - 1);
        }
        // In phonetic Nepali, a trailing 'a' at the end of word doesn't add 'ा' 
        // to consonants, unless it is specifically capital A or part of aa.
        // But inside simple words (e.g., kasto, mero) single vowels are matras.
        if (key === "A") {
          result += MATRAS["aa"]; 
        } else if (lookupKey !== "a") {
          result += MATRAS[lookupKey];
        }
        lastWasConsonant = false;
      } else {
        const lookup = key === "A" ? "aa" : lookupKey;
        result += INDEPENDENT_VOWELS[lookup] || "अ";
        lastWasConsonant = false;
      }
      i += 1;
      continue;
    }

    // 5. 1-character Consonants
    const char1Lower = char1.toLowerCase();
    if (BASE_CONSONANTS[char1Lower]) {
      let mapped = BASE_CONSONANTS[char1Lower];
      // Special uppercase matches for retroflex letters
      if (char1 === "N") mapped = "ण";
      if (char1 === "T") mapped = "ट";
      if (char1 === "D") mapped = "ड";
      if (char1 === "Y") mapped = "य";
      if (char1 === "S") mapped = "श";

      result += mapped + "्";
      lastWasConsonant = true;
      i += 1;
      continue;
    }

    // 6. Other characters (numbers, punctuation, symbols)
    if (result.endsWith("्") && lastWasConsonant) {
      result = result.substring(0, result.length - 1);
    }
    result += char1;
    lastWasConsonant = false;
    i += 1;
  }

  // If a word ends in a consonant (like "Ghar" ending on 'r'), we automatically
  // remove the trailing halant (्) so that it results in full 'र' instead of half letter
  if (result.endsWith("्") && lastWasConsonant) {
    result = result.substring(0, result.length - 1);
  }

  return result;
}

/**
 * Transliterates a complete sentence, preserving whitespaces, punctuation and newlines.
 */
export function transliterateSentence(input: string): string {
  if (!input) return "";
  // Tokenize string by space, newlines, and punctuations, keeping delimiters
  const words = input.split(/([ \t\n\r,.:;?!()\-+_=@#$%^&*\[\]{}<>\\/|'"])/);
  return words.map(chunk => {
    // If chunk is empty or purely delimiter symbols, keep as is
    if (/^[ \t\n\r,.:;?!()\-+_=@#$%^&*\[\]{}<>\\/|'"]+$/.test(chunk) || chunk === "") {
      return chunk;
    }
    return transliterateWord(chunk);
  }).join("");
}
