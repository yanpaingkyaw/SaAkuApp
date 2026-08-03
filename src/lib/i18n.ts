export const locales = ["en", "mm"] as const;

export type Locale = (typeof locales)[number];

export const localeLabels: Record<Locale, string> = {
  en: "EN",
  mm: "MM",
};

export const localeHtmlLang: Record<Locale, string> = {
  en: "en",
  mm: "my",
};

export const defaultLocale: Locale = "en";
export const localeStorageKey = "sa-a-ku-locale";

export type ModeId = "standard" | "fluency" | "formal" | "creative" | "shorten" | "expand";
export type ToneId = "Neutral" | "Confident" | "Friendly" | "Academic" | "Professional" | "Simple";

export const modeIds: ModeId[] = ["standard", "fluency", "formal", "creative", "shorten", "expand"];
export const toneIds: ToneId[] = ["Neutral", "Confident", "Friendly", "Academic", "Professional", "Simple"];

type Dictionary = {
  workspaceBadge: string;
  workspaceDescription: string;
  providerStatus: string;
  openRouterReady: string;
  language: string;
  modes: Record<ModeId, string>;
  tones: Record<ToneId, string>;
  toneLabel: string;
  strengthLabel: string;
  original: string;
  rewrite: string;
  inputPlaceholder: string;
  outputPlaceholder: string;
  useSample: string;
  clearInput: string;
  copyRewrite: string;
  swapPanels: string;
  words: string;
  characters: string;
  enterText: string;
  unableToParaphrase: string;
  somethingWentWrong: string;
  rewriteComplete: string;
  privacyNote: string;
  rewriting: string;
  paraphrase: string;
  localHistory: string;
  clear: string;
  emptyHistory: string;
  sampleText: string;
};

const en: Dictionary = {
  workspaceBadge: "AI paraphrasing workspace",
  workspaceDescription:
    "Rewrite text with controlled tone, mode, and strength while keeping your original meaning intact.",
  providerStatus: "Provider status",
  openRouterReady: "OpenRouter-ready",
  language: "Language",
  modes: {
    standard: "Standard",
    fluency: "Fluency",
    formal: "Formal",
    creative: "Creative",
    shorten: "Shorten",
    expand: "Expand",
  },
  tones: {
    Neutral: "Neutral",
    Confident: "Confident",
    Friendly: "Friendly",
    Academic: "Academic",
    Professional: "Professional",
    Simple: "Simple",
  },
  toneLabel: "Tone",
  strengthLabel: "Strength",
  original: "Original",
  rewrite: "Rewrite",
  inputPlaceholder: "Paste or type text to rewrite...",
  outputPlaceholder: "Your rewritten text will appear here.",
  useSample: "Use sample text",
  clearInput: "Clear input",
  copyRewrite: "Copy rewrite",
  swapPanels: "Swap input and rewrite",
  words: "words",
  characters: "characters",
  enterText: "Enter text to paraphrase.",
  unableToParaphrase: "Unable to paraphrase this text.",
  somethingWentWrong: "Something went wrong.",
  rewriteComplete: "Rewrite complete. Saved to local history.",
  privacyNote: "Your text stays in this browser unless you send it for rewriting.",
  rewriting: "Rewriting with OpenRouter...",
  paraphrase: "Paraphrase",
  localHistory: "Local history",
  clear: "Clear",
  emptyHistory: "Completed rewrites will appear here.",
  sampleText:
    "Clear writing helps readers understand ideas faster. A strong paraphrasing tool should preserve meaning while improving tone, structure, and flow.",
};

const mm: Dictionary = {
  workspaceBadge: "AI စာသားပြန်ရေး နေရာ",
  workspaceDescription:
    "အဓိပ္ပါယ်မပျက်ဘဲ လေသံ၊ ပုံစံနှင့် အားအင်ကို ထိန်းချုပ်၍ စာသားကို ပြန်ရေးနိုင်ပါသည်။",
  providerStatus: "ပံ့ပိုးသူ အခြေအနေ",
  openRouterReady: "OpenRouter အသင့်",
  language: "ဘာသာစကား",
  modes: {
    standard: "စံ",
    fluency: "ချောမွေ့",
    formal: "တရားဝင်",
    creative: "ဖန်တီးမှု",
    shorten: "တိုအောင်",
    expand: "ချဲ့ထွင်",
  },
  tones: {
    Neutral: "ကြားနေ",
    Confident: "ယုံကြည်မှုရှိ",
    Friendly: "မိတ်ဆွေဆန်",
    Academic: "ပညာရပ်ဆိုင်ရာ",
    Professional: "ပရော်ဖက်ရှင်နယ်",
    Simple: "ရိုးရှင်း",
  },
  toneLabel: "လေသံ",
  strengthLabel: "အားအင်",
  original: "မူရင်း",
  rewrite: "ပြန်ရေး",
  inputPlaceholder: "ပြန်ရေးရန် စာသားကို ကူးထည့်ပါ သို့မဟုတ် ရိုက်ထည့်ပါ...",
  outputPlaceholder: "ပြန်ရေးထားသော စာသား ဤနေရာတွင် ပေါ်ပါမည်။",
  useSample: "နမူနာစာသား သုံးရန်",
  clearInput: "ထည့်သွင်းစာ ရှင်းရန်",
  copyRewrite: "ပြန်ရေးစာ ကူးယူရန်",
  swapPanels: "မူရင်းနှင့် ပြန်ရေးကို လဲလှယ်ရန်",
  words: "စကားလုံး",
  characters: "အက္ခရာ",
  enterText: "ပြန်ဆိုရန် စာသားထည့်ပါ။",
  unableToParaphrase: "ဤစာသားကို ပြန်ဆို၍ မရပါ။",
  somethingWentWrong: "တစ်ခုခု မှားယွင်းသွားပါသည်။",
  rewriteComplete: "ပြန်ရေးပြီးပါပြီ။ ဒေသဆိုင်ရာ မှတ်တမ်းတွင် သိမ်းထားပါသည်။",
  privacyNote: "ပြန်ရေးရန် မပို့မချင်း သင့်စာသားသည် ဤဘရောက်ဇာတွင်သာ ရှိနေပါသည်။",
  rewriting: "OpenRouter ဖြင့် ပြန်ရေးနေသည်...",
  paraphrase: "ပြန်ဆိုရန်",
  localHistory: "ဒေသဆိုင်ရာ မှတ်တမ်း",
  clear: "ရှင်းရန်",
  emptyHistory: "ပြီးစီးသော ပြန်ရေးများ ဤနေရာတွင် ပေါ်ပါမည်။",
  sampleText:
    "ရှင်းလင်းသော ရေးသားမှုသည် စာဖတ်သူများ အတွေးအခေါ်ကို ပိုမိုမြန်ဆန်စွာ နားလည်စေသည်။ ကောင်းမွန်သော ပြန်ဆိုရေးကိရိယာသည် အဓိပ္ပါယ်ကို ထိန်းသိမ်းပြီး လေသံ၊ ဖွဲ့စည်းပုံနှင့် စီးဆင်းမှုကို ပိုမိုကောင်းမွန်စေသင့်သည်။",
};

export const dictionaries: Record<Locale, Dictionary> = {
  en,
  mm,
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && locales.includes(value as Locale);
}

export function getDictionary(locale: Locale) {
  return dictionaries[locale];
}
