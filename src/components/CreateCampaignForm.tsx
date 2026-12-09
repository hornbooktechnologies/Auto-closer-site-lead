'use client';

import { workspaceFetch } from '@/lib/client-api';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Loader2, Languages, Cpu, ChevronDown, SlidersHorizontal } from 'lucide-react';
import type { LanguageCode, QuotaSummary } from '@/lib/api';

const CITY_PRESETS = [
  'Ahmedabad',
  'Surat',
  'Rajkot',
  'Vadodara',
  'Mumbai',
  'Pune',
  'Bengaluru',
  'Delhi NCR',
  'Indore',
  'Jaipur',
  'Coimbatore',
];

const CATEGORY_PRESETS = [
  'Builders & Real Estate',
  'Pharma Companies',
  'Textile Manufacturers',
  'Interior Designers',
  'Dental & Medical Clinics',
  'Coaching Classes',
];

const NICHE_TEMPLATES = [
  'WhatsApp Automation + Mini CRM',
  'B2B Dealer & Distributor App',
  'D2C E-commerce Store',
  'Business Website + SEO',
];

const BUILTIN_LANGUAGES: Array<{
  code: LanguageCode;
  label: string;
  defaultVoice: string;
  voices: Array<{ id: string; label: string }>;
}> = [
  {
    code: 'english',
    label: 'English',
    defaultVoice: 'en-IN-PrabhatNeural',
    voices: [
      { id: 'en-IN-PrabhatNeural', label: 'Prabhat (Indian English, Male)' },
      { id: 'en-IN-NeerjaNeural', label: 'Neerja (Indian English, Female)' },
    ],
  },
  {
    code: 'hindi',
    label: 'Hindi (हिन्दी)',
    defaultVoice: 'hi-IN-MadhurNeural',
    voices: [
      { id: 'hi-IN-MadhurNeural', label: 'Madhur (Hindi, Male)' },
      { id: 'hi-IN-SwaraNeural', label: 'Swara (Hindi, Female)' },
    ],
  },
  {
    code: 'gujarati',
    label: 'Gujarati (ગુજરાતી)',
    defaultVoice: 'gu-IN-NiranjanNeural',
    voices: [
      { id: 'gu-IN-NiranjanNeural', label: 'Niranjan (Gujarati, Male)' },
      { id: 'gu-IN-DhwaniNeural', label: 'Dhwani (Gujarati, Female)' },
    ],
  },
  {
    code: 'custom',
    label: 'Custom',
    defaultVoice: 'en-IN-PrabhatNeural',
    voices: [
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
    ],
  },
];

interface LocationSuggestion {
  matchedCity: string;
  languageLabel: string;
  languageCode: LanguageCode;
  customLanguage: string;
  ttsVoice: string;
  voiceLabel: string;
}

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

function suggestLanguageForLocation(text: string): LocationSuggestion | null {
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

interface ApiVoice {
  shortName: string;
  friendlyName: string;
  locale: string;
  gender: string;
}

export function CreateCampaignForm() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [queryMode, setQueryMode] = useState<'split' | 'manual'>('split');
  const [searchQuery, setSearchQuery] = useState('hospital in ahmedabad');
  const [city, setCity] = useState('Surat');
  const [category, setCategory] = useState('Builders');
  const [name, setName] = useState('');
  const [nicheTemplate, setNicheTemplate] = useState(NICHE_TEMPLATES[0]);
  const [maxResults, setMaxResults] = useState(20);
  const [languageCode, setLanguageCode] = useState<LanguageCode>('gujarati');
  const [customLanguage, setCustomLanguage] = useState('');
  const [ttsVoice, setTtsVoice] = useState('gu-IN-NiranjanNeural');
  const [languageManuallySet, setLanguageManuallySet] = useState(false);
  const [customPromptNote, setCustomPromptNote] = useState('');
  const [allVoices, setAllVoices] = useState<ApiVoice[]>([]);
  const [quota, setQuota] = useState<QuotaSummary | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    workspaceFetch(`/api/languages`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.voices) setAllVoices(data.voices);
      })
      .catch(() => {});

    workspaceFetch(`/api/usage`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.geminiTokensRemaining === 'number') {
          setQuota(data);
        }
      })
      .catch(() => {});
  }, []);

  const locationInput = queryMode === 'manual' ? searchQuery : city;
  const locationSuggestion = suggestLanguageForLocation(locationInput);

  useEffect(() => {
    if (languageManuallySet || !locationSuggestion) return;
    setLanguageCode(locationSuggestion.languageCode);
    setCustomLanguage(locationSuggestion.customLanguage);
    setTtsVoice(locationSuggestion.ttsVoice);
  }, [
    languageManuallySet,
    locationSuggestion?.languageCode,
    locationSuggestion?.customLanguage,
    locationSuggestion?.ttsVoice,
  ]);

  if (!mounted) return null;

  function handleLanguageChange(code: LanguageCode, manual = true) {
    if (manual) setLanguageManuallySet(true);
    setLanguageCode(code);
    if (code !== 'custom') setCustomLanguage('');
    const preset = BUILTIN_LANGUAGES.find((l) => l.code === code);
    if (preset) {
      setTtsVoice(preset.defaultVoice);
    }
  }

  function applySuggestion(s: LocationSuggestion) {
    setLanguageManuallySet(false);
    setLanguageCode(s.languageCode);
    setCustomLanguage(s.customLanguage);
    setTtsVoice(s.ttsVoice);
  }

  const activePreset =
    BUILTIN_LANGUAGES.find((l) => l.code === languageCode) ?? BUILTIN_LANGUAGES[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const campaignName =
      name.trim() ||
      (queryMode === 'manual' ? searchQuery.trim() : `${category} in ${city}`);

    try {
      const payload =
        queryMode === 'manual'
          ? {
              name: campaignName,
              searchQuery: searchQuery.trim(),
              nicheTemplate,
              languageCode,
              customLanguage:
                languageCode === 'custom'
                  ? customLanguage.trim() || 'Custom'
                  : undefined,
              ttsVoice,
              customPromptNote: customPromptNote.trim() || undefined,
              maxResults,
            }
          : {
              name: campaignName,
              city: city.trim(),
              category: category.trim(),
              nicheTemplate,
              languageCode,
              customLanguage:
                languageCode === 'custom'
                  ? customLanguage.trim() || 'Custom'
                  : undefined,
              ttsVoice,
              customPromptNote: customPromptNote.trim() || undefined,
              maxResults,
            };

      const res = await workspaceFetch(`/api/campaigns`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const body = await res.json();
      if (!res.ok) {
        throw new Error(
          body.error ? JSON.stringify(body.error) : 'Failed to create campaign'
        );
      }

      setName('');
      router.push(`/campaigns/${body.campaign.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-card space-y-6 rounded-2xl border border-zinc-200/80 p-6 shadow-xs sm:p-8 dark:border-zinc-800/80 dark:shadow-none"
    >
      {/* Step 1: Target Audience */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
              1
            </span>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">
              Who &amp; Where to Target
            </h2>
          </div>

          <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100/80 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            <button
              type="button"
              onClick={() => setQueryMode('split')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                queryMode === 'split'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-white'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              City + Category
            </button>
            <button
              type="button"
              onClick={() => setQueryMode('manual')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                queryMode === 'manual'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              Manual Query
            </button>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {queryMode === 'manual' ? (
            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Manual Search Query (Category &amp; City) *
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                required
                placeholder="e.g. hospital in ahmedabad"
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                  Examples:
                </span>
                {[
                  'hospital in ahmedabad',
                  'dental clinic in surat',
                  'builders in pune',
                  'interior designer in rajkot',
                ].map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setSearchQuery(example)}
                    className={`rounded-md px-2 py-1 text-[11px] transition ${
                      searchQuery === example
                        ? 'bg-brand-500/15 text-brand-700 ring-1 ring-brand-500/40 dark:bg-brand-500/20 dark:text-brand-300'
                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                    }`}
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Target City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  placeholder="e.g. Surat"
                  className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {CITY_PRESETS.slice(0, 6).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCity(preset)}
                      className={`rounded-md px-2 py-0.5 text-[11px] transition ${
                        city === preset
                          ? 'bg-brand-500/15 text-brand-700 ring-1 ring-brand-500/40 dark:bg-brand-500/20 dark:text-brand-300'
                          : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Business Category
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                  placeholder="e.g. Builders"
                  className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {CATEGORY_PRESETS.slice(0, 4).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCategory(preset)}
                      className={`rounded-md px-2 py-0.5 text-[11px] transition ${
                        category === preset
                          ? 'bg-brand-500/15 text-brand-700 ring-1 ring-brand-500/40 dark:bg-brand-500/20 dark:text-brand-300'
                          : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Step 2: Pitch & Language */}
      <div className="space-y-4 border-t border-zinc-200/80 pt-6 dark:border-zinc-800/80">
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
            2
          </span>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">
            Pitch &amp; Language
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Pitch Niche Template
            </label>
            <select
              value={nicheTemplate}
              onChange={(e) => setNicheTemplate(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            >
              {NICHE_TEMPLATES.map((tpl) => (
                <option key={tpl} value={tpl}>
                  {tpl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Max Leads to Fetch
            </label>
            <select
              value={maxResults}
              onChange={(e) => setMaxResults(Number(e.target.value))}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            >
              <option value={10}>10 leads (Pilot)</option>
              <option value={20}>20 leads (1 page)</option>
              <option value={40}>40 leads (2 pages)</option>
              <option value={60}>60 leads (3 pages)</option>
            </select>
          </div>
        </div>

        <div className="space-y-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-800 dark:text-zinc-200">
              <Languages className="h-4 w-4 text-brand-500" />
              <span>Video &amp; WhatsApp Language</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {BUILTIN_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleLanguageChange(lang.code, true)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    languageCode === lang.code
                      ? 'bg-brand-600 text-white shadow-xs'
                      : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {locationSuggestion && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200/70 pt-2.5 text-[11px] dark:border-zinc-800/80">
              <span className="text-zinc-600 dark:text-zinc-400">
                Suggested for{' '}
                <strong className="text-zinc-900 dark:text-white">
                  {locationSuggestion.matchedCity}
                </strong>
                :{' '}
                <span className="font-semibold text-brand-600 dark:text-brand-400">
                  {locationSuggestion.languageLabel} ({locationSuggestion.voiceLabel})
                </span>
              </span>
              <div className="flex items-center gap-2">
                {(languageCode !== locationSuggestion.languageCode ||
                  customLanguage !== locationSuggestion.customLanguage) && (
                  <button
                    type="button"
                    onClick={() => applySuggestion(locationSuggestion)}
                    className="rounded-md bg-brand-500/15 px-2 py-0.5 font-medium text-brand-700 transition hover:bg-brand-500/25 dark:text-brand-300"
                  >
                    Apply {locationSuggestion.languageLabel}
                  </button>
                )}
                {languageCode !== 'english' && (
                  <button
                    type="button"
                    onClick={() => handleLanguageChange('english', true)}
                    className="text-zinc-500 underline-offset-2 hover:text-zinc-800 hover:underline dark:text-zinc-400 dark:hover:text-zinc-200"
                  >
                    Use English instead
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {languageCode === 'custom' && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Custom Language / Dialect *
            </label>
            <input
              type="text"
              value={customLanguage}
              onChange={(e) => setCustomLanguage(e.target.value)}
              required
              placeholder="e.g. Marathi, Hinglish, Tamil"
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </div>
        )}
      </div>

      {/* Optional Advanced Settings */}
      <div className="border-t border-zinc-200/80 pt-4 dark:border-zinc-800/80">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Customize Voice, Tone &amp; Campaign Name</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${
              showAdvanced ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showAdvanced && (
          <div className="mt-4 grid gap-4 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 md:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-950/50">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                Edge-TTS Voice
              </label>
              <select
                value={ttsVoice}
                onChange={(e) => setTtsVoice(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              >
                {languageCode === 'custom' && allVoices.length > 0
                  ? allVoices.map((v) => (
                      <option key={v.shortName} value={v.shortName}>
                        {v.locale} • {v.friendlyName}
                      </option>
                    ))
                  : activePreset.voices.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                Optional Tone / Script Instructions
              </label>
              <input
                type="text"
                value={customPromptNote}
                onChange={(e) => setCustomPromptNote(e.target.value)}
                placeholder="e.g. Friendly Surat tone"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                Optional Campaign Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  queryMode === 'manual'
                    ? searchQuery || 'Custom campaign'
                    : `${category} in ${city}`
                }
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              />
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {/* Footer Quota & Submit */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200/80 pt-5 dark:border-zinc-800/80">
        {quota ? (
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-brand-500" />
              AI Tokens:{' '}
              <strong className="font-mono text-zinc-900 dark:text-white">
                {quota.geminiTokensRemaining.toLocaleString()}
              </strong>
            </span>
            <span>•</span>
            <span>
              Places Calls:{' '}
              <strong className="font-mono text-zinc-900 dark:text-white">
                {quota.placesCallsRemaining}
              </strong>
              /{quota.placesDailyCallLimit}
            </span>
          </div>
        ) : (
          <span />
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition hover:bg-brand-500 disabled:opacity-50"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          {submitting ? 'Starting Scrape...' : 'Discover Leads'}
        </button>
      </div>
    </form>
  );
}
