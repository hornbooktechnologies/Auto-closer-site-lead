import type { LanguageCode } from './api';

export interface LocationLanguageSuggestion {
  matchedCity: string;
  languageLabel: string;
  languageCode: LanguageCode;
  customLanguage: string;
  ttsVoice: string;
  voiceLabel: string;
}

export const REGIONAL_CUSTOM_VOICES: Array<{ id: string; label: string }> = [
  { id: 'en-IN-PrabhatNeural', label: 'Prabhat (Indian English, Male)' },
  { id: 'hi-IN-MadhurNeural', label: 'Madhur (Hindi / Bhojpuri / Punjabi, Male)' },
  { id: 'gu-IN-NiranjanNeural', label: 'Niranjan (Gujarati, Male)' },
  { id: 'mr-IN-ManoharNeural', label: 'Manohar (Marathi, Male)' },
  { id: 'mr-IN-AarohiNeural', label: 'Aarohi (Marathi, Female)' },
  { id: 'bn-IN-BashkarNeural', label: 'Bashkar (Bengali, Male)' },
  { id: 'bn-IN-TanishaaNeural', label: 'Tanishaa (Bengali, Female)' },
  { id: 'ta-IN-ValluvarNeural', label: 'Valluvar (Tamil, Male)' },
  { id: 'te-IN-MohanNeural', label: 'Mohan (Telugu, Male)' },
  { id: 'kn-IN-GaganNeural', label: 'Gagan (Kannada, Male)' },
  { id: 'ml-IN-MidhunNeural', label: 'Midhun (Malayalam, Male)' },
];

const LOCATION_RULES: Array<{
  keywords: string[];
  languageLabel: string;
  languageCode: LanguageCode;
  customLanguage: string;
  ttsVoice: string;
  voiceLabel: string;
}> = [
  {
    keywords: [
      'ahmedabad', 'surat', 'rajkot', 'vadodara', 'gandhinagar',
      'bhavnagar', 'jamnagar', 'junagadh', 'anand', 'bharuch', 'vapi', 'navsari', 'gujarat',
    ],
    languageLabel: 'Gujarati',
    languageCode: 'gujarati',
    customLanguage: '',
    ttsVoice: 'gu-IN-NiranjanNeural',
    voiceLabel: 'Niranjan',
  },
  {
    keywords: [
      'pune', 'mumbai', 'thane', 'nashik', 'nagpur', 'aurangabad',
      'kolhapur', 'solapur', 'navi mumbai', 'maharashtra',
    ],
    languageLabel: 'Marathi',
    languageCode: 'custom',
    customLanguage: 'Marathi',
    ttsVoice: 'mr-IN-ManoharNeural',
    voiceLabel: 'Manohar',
  },
  {
    keywords: [
      'patna', 'varanasi', 'gorakhpur', 'muzaffarpur', 'gaya',
      'darbhanga', 'bhagalpur', 'arrah', 'buxar', 'chhapra', 'bihar',
    ],
    languageLabel: 'Bhojpuri',
    languageCode: 'custom',
    customLanguage: 'Bhojpuri',
    ttsVoice: 'hi-IN-MadhurNeural',
    voiceLabel: 'Madhur',
  },
  {
    keywords: ['kolkata', 'howrah', 'siliguri', 'durgapur', 'asansol', 'west bengal'],
    languageLabel: 'Bengali',
    languageCode: 'custom',
    customLanguage: 'Bengali',
    ttsVoice: 'bn-IN-BashkarNeural',
    voiceLabel: 'Bashkar',
  },
  {
    keywords: ['chennai', 'coimbatore', 'madurai', 'trichy', 'salem', 'vellore', 'tamil nadu'],
    languageLabel: 'Tamil',
    languageCode: 'custom',
    customLanguage: 'Tamil',
    ttsVoice: 'ta-IN-ValluvarNeural',
    voiceLabel: 'Valluvar',
  },
  {
    keywords: ['hyderabad', 'visakhapatnam', 'vizag', 'vijayawada', 'warangal', 'tirupati', 'guntur'],
    languageLabel: 'Telugu',
    languageCode: 'custom',
    customLanguage: 'Telugu',
    ttsVoice: 'te-IN-MohanNeural',
    voiceLabel: 'Mohan',
  },
  {
    keywords: ['bengaluru', 'bangalore', 'mysuru', 'mysore', 'hubli', 'mangalore', 'karnataka'],
    languageLabel: 'Kannada',
    languageCode: 'custom',
    customLanguage: 'Kannada',
    ttsVoice: 'kn-IN-GaganNeural',
    voiceLabel: 'Gagan',
  },
  {
    keywords: ['kochi', 'trivandrum', 'thiruvananthapuram', 'kozhikode', 'thrissur', 'kerala'],
    languageLabel: 'Malayalam',
    languageCode: 'custom',
    customLanguage: 'Malayalam',
    ttsVoice: 'ml-IN-MidhunNeural',
    voiceLabel: 'Midhun',
  },
  {
    keywords: ['amritsar', 'ludhiana', 'jalandhar', 'patiala', 'bathinda', 'mohali', 'punjab'],
    languageLabel: 'Punjabi',
    languageCode: 'custom',
    customLanguage: 'Punjabi',
    ttsVoice: 'hi-IN-MadhurNeural',
    voiceLabel: 'Madhur',
  },
  {
    keywords: [
      'delhi', 'ncr', 'noida', 'gurgaon', 'gurugram', 'faridabad',
      'jaipur', 'udaipur', 'jodhpur', 'kota', 'indore', 'bhopal',
      'lucknow', 'kanpur', 'agra', 'raipur', 'ranchi', 'dehradun',
      'chandigarh', 'jabalpur', 'gwalior',
    ],
    languageLabel: 'Hindi',
    languageCode: 'hindi',
    customLanguage: '',
    ttsVoice: 'hi-IN-MadhurNeural',
    voiceLabel: 'Madhur',
  },
];

export function suggestLanguageForLocation(
  text: string
): LocationLanguageSuggestion | null {
  const normalized = text.toLowerCase();
  for (const rule of LOCATION_RULES) {
    const found = rule.keywords.find((kw) => normalized.includes(kw));
    if (found) {
      return {
        matchedCity: found.replace(/\b\w/g, (c) => c.toUpperCase()),
        languageLabel: rule.languageLabel,
        languageCode: rule.languageCode,
        customLanguage: rule.customLanguage,
        ttsVoice: rule.ttsVoice,
        voiceLabel: rule.voiceLabel,
      };
    }
  }
  return null;
}
