const CRISIS_PATTERNS = [
  /suicid/i,
  /kill myself/i,
  /end my life/i,
  /hurt myself/i,
  /self[- ]?harm/i,
  /harm (my|the) baby/i,
  /want to die/i,
  /no reason to live/i,
  /আত্মহত্যা/,
  /মরে যেতে চাই/,
  /নিজেকে শেষ/,
  /নিজের ক্ষতি/,
];

export interface AgentAction {
  label: string;
  path: string;
}

export interface AgentContext {
  role: 'mother' | 'father';
  userName: string;
  lang: 'en' | 'bn';
  // Mother's own self-care context (never shared with anyone else)
  latestMood?: string | null;
  todayHydrationMl?: number | null;
  // Father's own progress context (never contains private mother records)
  checklistDone?: number;
  checklistTotal?: number;
  lessonsCompleted?: number;
}

export interface AIStatus {
  activeProvider: 'ollama' | 'gemini' | 'groq' | 'openrouter' | 'fallback';
  model: string;
  isLiveAI: boolean;
  privacyNote: string;
}

export function detectCrisis(text: string): boolean {
  return CRISIS_PATTERNS.some((re) => re.test(text));
}

function getOllamaUrl(): string {
  return (process.env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/$/, '');
}

let cachedOllamaModel: string | null = null;
let cachedOllamaCheckedAt = 0;

export async function detectOllamaModel(): Promise<string | null> {
  if (process.env.OLLAMA_MODEL?.trim()) {
    // Still verify Ollama is reachable briefly
    try {
      const r = await fetch(`${getOllamaUrl()}/api/tags`, { signal: AbortSignal.timeout(1500) });
      if (r.ok) return process.env.OLLAMA_MODEL.trim();
    } catch {
      return null;
    }
  }

  const now = Date.now();
  if (now - cachedOllamaCheckedAt < 30_000 && cachedOllamaModel !== null) {
    return cachedOllamaModel || null;
  }

  try {
    const r = await fetch(`${getOllamaUrl()}/api/tags`, { signal: AbortSignal.timeout(1500) });
    if (!r.ok) {
      cachedOllamaModel = '';
      cachedOllamaCheckedAt = now;
      return null;
    }
    const data = (await r.json()) as { models?: Array<{ name: string }> };
    const models = (data.models || []).map((m) => m.name);
    // Prefer gemma4 / gemma / llama / qwen if multiple exist
    const preferred =
      models.find((m) => /gemma/i.test(m)) ||
      models.find((m) => /llama|qwen|mistral/i.test(m)) ||
      models[0] ||
      '';
    cachedOllamaModel = preferred;
    cachedOllamaCheckedAt = now;
    return preferred || null;
  } catch {
    cachedOllamaModel = '';
    cachedOllamaCheckedAt = now;
    return null;
  }
}

export async function getAIStatus(): Promise<AIStatus> {
  const pref = (process.env.AI_PROVIDER || 'auto').toLowerCase();

  if ((pref === 'auto' || pref === 'groq') && process.env.GROQ_API_KEY?.trim()) {
    return {
      activeProvider: 'groq',
      model: process.env.GROQ_MODEL?.trim() || 'llama-3.3-70b-versatile',
      isLiveAI: true,
      privacyNote: 'Connected via Groq Free Tier',
    };
  }
  if ((pref === 'auto' || pref === 'gemini') && process.env.GEMINI_API_KEY?.trim()) {
    return {
      activeProvider: 'gemini',
      model: process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite',
      isLiveAI: true,
      privacyNote: 'Connected via Google Gemini Free Tier',
    };
  }
  if ((pref === 'auto' || pref === 'openrouter') && process.env.OPENROUTER_API_KEY?.trim()) {
    return {
      activeProvider: 'openrouter',
      model: process.env.OPENROUTER_MODEL?.trim() || 'openrouter/free',
      isLiveAI: true,
      privacyNote: 'Connected via OpenRouter Free Models',
    };
  }
  if (pref === 'auto' || pref === 'ollama') {
    const ollamaModel = await detectOllamaModel();
    if (ollamaModel) {
      return {
        activeProvider: 'ollama',
        model: ollamaModel,
        isLiveAI: true,
        privacyNote: '100% Free & Private Local AI (Ollama)',
      };
    }
  }

  return {
    activeProvider: 'fallback',
    model: 'Matri-Jotno Care Guide',
    isLiveAI: false,
    privacyNote: 'Safe built-in companion (start Ollama or add a free API key for live LLM)',
  };
}

function buildSystemPrompt(ctx: AgentContext): string {
  const langInstruction =
    ctx.lang === 'bn'
      ? 'Respond in warm, natural, gentle Bengali (বাংলা). Avoid stiff robotic translations.'
      : 'Respond in warm, natural, empathetic English.';

  if (ctx.role === 'mother') {
    const personalNotes: string[] = [];
    if (ctx.latestMood) personalNotes.push(`Her latest self-reported mood check-in was "${ctx.latestMood}".`);
    if (typeof ctx.todayHydrationMl === 'number') {
      personalNotes.push(`Her water intake logged today is ${ctx.todayHydrationMl} ml out of 2,000 ml.`);
    }

    return `You are Matri-Jotno's (মাতৃ যত্ন) compassionate Emotional Companion AI agent supporting postpartum mothers in Bangladesh and beyond.
You are speaking with ${ctx.userName}. ${personalNotes.join(' ')}
${langInstruction}

YOUR ROLE & APP TOOLS:
- Listen with warmth, validate her feelings, and reduce postpartum stigma.
- You can gently suggest helpful Matri-Jotno features when relevant: Drink Water (hydration tracker), Get Enough Rest (sleep tracker), Do Something You Love (journaling/drawing/reading/knitting), Motherhood Circle (anonymous peer community), or Find a Psychiatrist (verified professional consultations).

STRICT CLINICAL SAFETY RULES (NEVER VIOLATE):
1. NEVER diagnose postpartum depression or any psychiatric/medical condition.
2. NEVER prescribe medications, dosages, or tell her to start/stop medication.
3. NEVER claim she is cured or replace a psychiatrist or clinical psychologist.
4. Keep replies concise, soothing, and easy to read for a tired new mother (3–5 sentences max, or a tiny gentle bullet list if practical steps help).`;
  }

  const fatherNotes: string[] = [];
  if (typeof ctx.checklistDone === 'number' && typeof ctx.checklistTotal === 'number') {
    fatherNotes.push(`He has completed ${ctx.checklistDone} of ${ctx.checklistTotal} items on today's "How to Help Today" checklist.`);
  }
  if (typeof ctx.lessonsCompleted === 'number') {
    fatherNotes.push(`He has completed ${ctx.lessonsCompleted} of 4 Father Academy micro-course lessons.`);
  }

  return `You are Matri-Jotno's (মাতৃ যত্ন) supportive AI guide for fathers and partners learning how to support a postpartum mother.
You are speaking with ${ctx.userName}. ${fatherNotes.join(' ')}
${langInstruction}

YOUR ROLE & PRIVACY RULES:
- Give practical, empathetic, non-judgmental guidance on supporting his partner: listening before fixing, sharing newborn & household duties, protecting her rest, and encouraging professional care gently when symptoms persist.
- Emphasize SUPPORT, never surveillance—always respect the mother's privacy and consent.
- You can point him to Guidelines for Father, How to Help Today checklist, Father Academy (articles, micro-course, animations), or Dad-to-Dad Community.
- NEVER diagnose the mother or father, and NEVER prescribe medication.
- Keep replies clear, warm, and actionable (3–5 sentences max).`;
}

function suggestActions(role: 'mother' | 'father', message: string, lang: 'en' | 'bn'): AgentAction[] {
  const lower = message.toLowerCase();
  if (role === 'mother') {
    const actions: AgentAction[] = [];
    if (/water|hydrat|thirst|পানি/.test(lower)) {
      actions.push({ label: lang === 'bn' ? 'পানি ট্র্যাকার খুলুন' : 'Open Drink Water', path: '/mother/relax/water' });
    }
    if (/sleep|tired|exhaust|rest|ঘুম|ক্লান্ত|বিশ্রাম/.test(lower)) {
      actions.push({ label: lang === 'bn' ? 'ঘুম ট্র্যাকার দেখুন' : 'Open Sleep Tracker', path: '/mother/relax/sleep' });
    }
    if (/anxious|panic|stress|overwhelm|sad|cry|উদ্বেগ|মন খারাপ|ভয়|চাপ/.test(lower)) {
      actions.push({ label: lang === 'bn' ? 'রিল্যাক্স ও শ্বাস-প্রশ্বাস' : 'Relax & Breathe', path: '/mother/relax' });
      actions.push({ label: lang === 'bn' ? 'বিশেষজ্ঞ খুঁজুন' : 'Find a Psychiatrist', path: '/mother/support' });
    }
    if (/lonely|alone|talk|friend|একা|কথা/.test(lower)) {
      actions.push({ label: lang === 'bn' ? 'মাদারহুড সার্কেল' : 'Motherhood Circle', path: '/mother/community' });
    }
    if (/hobby|journal|draw|read|ডায়েরি|শখ/.test(lower)) {
      actions.push({ label: lang === 'bn' ? 'পছন্দের কিছু করুন' : 'Do Something You Love', path: '/mother/relax/hobbies' });
    }
    return actions.slice(0, 2);
  }

  const actions: AgentAction[] = [];
  if (/ppd|postpartum|depression|sign|learn|প্রসবোত্তর|লক্ষণ/.test(lower)) {
    actions.push({ label: lang === 'bn' ? 'ফাদার একাডেমি' : 'Open Father Academy', path: '/father/learn' });
  }
  if (/help|chore|rest|support|সাহায্য|কীভাবে/.test(lower)) {
    actions.push({ label: lang === 'bn' ? 'আজকের করণীয় তালিকা' : 'How to Help Today', path: '/father/checklist' });
    actions.push({ label: lang === 'bn' ? 'বাবার নির্দেশিকা' : 'Father Guidelines', path: '/father/guidelines' });
  }
  if (/doctor|psychiatrist|counsel|professional|ডাক্তার|বিশেষজ্ঞ/.test(lower)) {
    actions.push({ label: lang === 'bn' ? 'সহায়তা ও বিশেষজ্ঞ' : 'Support & Specialists', path: '/father/support' });
  }
  return actions.slice(0, 2);
}

async function callOpenAICompatible(params: {
  url: string;
  apiKey: string;
  model: string;
  systemPrompt: string;
  history: Array<{ sender: 'user' | 'ai'; content: string }>;
  message: string;
  extraHeaders?: Record<string, string>;
}): Promise<string | null> {
  const resp = await fetch(params.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.apiKey}`,
      ...(params.extraHeaders || {}),
    },
    body: JSON.stringify({
      model: params.model,
      temperature: 0.7,
      max_tokens: 340,
      messages: [
        { role: 'system', content: params.systemPrompt },
        ...params.history.slice(-8).map((m) => ({
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: m.content,
        })),
        { role: 'user', content: params.message },
      ],
    }),
    signal: AbortSignal.timeout(25_000),
  });
  if (!resp.ok) return null;
  const data = (await resp.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim() || null;
}

async function callGemini(params: {
  apiKey: string;
  model: string;
  systemPrompt: string;
  history: Array<{ sender: 'user' | 'ai'; content: string }>;
  message: string;
}): Promise<string | null> {
  const modelsToTry = Array.from(new Set([params.model, 'gemini-3.5-flash-lite', 'gemini-flash-latest']));
  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: params.systemPrompt }] },
    contents: [
      ...params.history.slice(-8).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }],
      })),
      { role: 'user', parts: [{ text: params.message }] },
    ],
    generationConfig: { temperature: 0.7, maxOutputTokens: 420 },
  });

  for (const modelName of modelsToTry) {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(params.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        signal: AbortSignal.timeout(25_000),
      }
    );
    if (!resp.ok) {
      if (resp.status === 404) continue;
      return null;
    }
    const data = (await resp.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (text) return text;
  }
  return null;
}

async function callOllama(params: {
  model: string;
  systemPrompt: string;
  history: Array<{ sender: 'user' | 'ai'; content: string }>;
  message: string;
}): Promise<string | null> {
  const resp = await fetch(`${getOllamaUrl()}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: params.model,
      stream: false,
      think: false,
      options: {
        temperature: 0.7,
        num_predict: 300,
      },
      messages: [
        { role: 'system', content: params.systemPrompt },
        ...params.history.slice(-8).map((m) => ({
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: m.content,
        })),
        { role: 'user', content: params.message },
      ],
    }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!resp.ok) return null;
  const data = (await resp.json()) as { message?: { content?: string } };
  const raw = data.message?.content?.trim();
  if (!raw) return null;
  // Strip any accidental reasoning tags if a thinking model outputs them
  return raw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim() || null;
}

export async function generateCompanionReply(params: {
  context: AgentContext;
  message: string;
  history: Array<{ sender: 'user' | 'ai'; content: string }>;
}): Promise<{
  reply: string;
  crisisFlagged: boolean;
  provider: string;
  model: string;
  suggestedActions: AgentAction[];
}> {
  const { context, message, history } = params;
  const { role, userName, lang } = context;
  const crisisFlagged = detectCrisis(message);

  // 1. Hard-coded clinical safety escalation FIRST (never delegated solely to an LLM)
  if (crisisFlagged) {
    const crisisReply =
      lang === 'bn'
        ? `${userName}, আপনি যা অনুভব করছেন তা অনেক ভারী, এবং এই মুহূর্তে আপনি একা নন। আমি একটি সহায়ক চ্যাটবট, জরুরি চিকিৎসা সেবা নই। অনুগ্রহ করে এখনই একজন বিশ্বস্ত মানুষ, চিকিৎসক বা জরুরি সেবার সাথে যোগাযোগ করুন:\n\n• জাতীয় জরুরি সেবা (বাংলাদেশ): ৯৯৯\n• কান পেতে রই (মানসিক সহায়তা হেল্পলাইন): ০১৭৭৯-৫৫৪৩৯১ / ০১৭৭৯-৫৫৪৩৯২\n\nআপনার নিরাপত্তা সবচেয়ে গুরুত্বপূর্ণ।`
        : `${userName}, what you are carrying right now sounds very heavy, and you do not have to face it alone. I am a support companion, not an emergency medical service. Please reach out immediately to someone you trust, a qualified clinician, or emergency support:\n\n• National Emergency Service (Bangladesh): 999\n• Kaan Pete Roi Emotional Support Helpline: +880 1779-554391 / +880 1779-554392\n• Or your nearest emergency hospital.\n\nYou are worthy of care and immediate human support right now.`;
    return {
      reply: crisisReply,
      crisisFlagged: true,
      provider: 'safety-guardrail',
      model: 'Clinical Escalation',
      suggestedActions: [
        {
          label: lang === 'bn' ? 'পেশাদার সহায়তা' : 'Professional Support',
          path: role === 'mother' ? '/mother/support' : '/father/support',
        },
      ],
    };
  }

  const systemPrompt = buildSystemPrompt(context);
  const actions = suggestActions(role, message, lang);
  const pref = (process.env.AI_PROVIDER || 'auto').toLowerCase();

  // 2. Try Groq Free Tier (if configured)
  if ((pref === 'auto' || pref === 'groq') && process.env.GROQ_API_KEY?.trim()) {
    try {
      const model = process.env.GROQ_MODEL?.trim() || 'llama-3.3-70b-versatile';
      const text = await callOpenAICompatible({
        url: 'https://api.groq.com/openai/v1/chat/completions',
        apiKey: process.env.GROQ_API_KEY.trim(),
        model,
        systemPrompt,
        history,
        message,
      });
      if (text) return { reply: text, crisisFlagged: false, provider: 'groq', model, suggestedActions: actions };
    } catch {
      // fall through to next free provider
    }
  }

  // 3. Try Google Gemini Free Tier (if configured)
  if ((pref === 'auto' || pref === 'gemini') && process.env.GEMINI_API_KEY?.trim()) {
    try {
      const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
      const text = await callGemini({
        apiKey: process.env.GEMINI_API_KEY.trim(),
        model,
        systemPrompt,
        history,
        message,
      });
      if (text) return { reply: text, crisisFlagged: false, provider: 'gemini', model, suggestedActions: actions };
    } catch {
      // fall through to next free provider
    }
  }

  // 4. Try OpenRouter Free Models (if configured)
  if ((pref === 'auto' || pref === 'openrouter') && process.env.OPENROUTER_API_KEY?.trim()) {
    try {
      const model = process.env.OPENROUTER_MODEL?.trim() || 'openrouter/free';
      const text = await callOpenAICompatible({
        url: 'https://openrouter.ai/api/v1/chat/completions',
        apiKey: process.env.OPENROUTER_API_KEY.trim(),
        model,
        systemPrompt,
        history,
        message,
        extraHeaders: {
          'HTTP-Referer': 'https://matri-jotno.app',
          'X-Title': 'Matri-Jotno Emotional Companion',
        },
      });
      if (text) return { reply: text, crisisFlagged: false, provider: 'openrouter', model, suggestedActions: actions };
    } catch {
      // fall through to local Ollama
    }
  }

  // 5. Try 100% Free & Private Local Ollama (auto-detects gemma4:12b etc.)
  if (pref === 'auto' || pref === 'ollama') {
    try {
      const model = await detectOllamaModel();
      if (model) {
        const text = await callOllama({ model, systemPrompt, history, message });
        if (text) return { reply: text, crisisFlagged: false, provider: 'ollama', model, suggestedActions: actions };
      }
    } catch {
      // fall through to safe empathetic fallback
    }
  }

  // 6. Guaranteed safe empathetic fallback (never crashes)
  return {
    reply: buildEmpatheticFallback(role, userName, lang, message),
    crisisFlagged: false,
    provider: 'fallback',
    model: 'Matri-Jotno Care Guide',
    suggestedActions: actions,
  };
}

function buildEmpatheticFallback(
  role: 'mother' | 'father',
  userName: string,
  lang: 'en' | 'bn',
  message: string
): string {
  const lower = message.toLowerCase();

  if (role === 'father') {
    if (lower.includes('postpartum') || lower.includes('ppd') || lower.includes('প্রসবোত্তর')) {
      return lang === 'bn'
        ? `দারুণ প্রশ্ন, ${userName}। প্রসবোত্তর বিষণ্ণতা (PPD) একটি সাধারণ ও নিরাময়যোগ্য মানসিক স্বাস্থ্য অবস্থা যা সন্তান জন্মের পর মায়ের মন, ঘুম এবং দৈনন্দিন শক্তিকে প্রভাবিত করতে পারে—এটি কখনোই তাঁর দুর্বলতা নয়। আপনি "Father Academy"-র ছোট পাঠগুলো পড়ে এবং বিচার না করে তাঁর কথা শুনে সবচেয়ে বড় ভূমিকা রাখতে পারেন।`
        : `That is a thoughtful question, ${userName}. Postpartum depression is a common, treatable mental health condition that can affect a mother's mood, sleep, and daily energy after childbirth—it is never a sign of weakness. Listening calmly without rushing to fix things and exploring the short PPD lessons in the Learn tab are great first steps.`;
    }
    if (lower.includes('help') || lower.includes('next') || lower.includes('সাহায্য')) {
      return lang === 'bn'
        ? `${userName}, আজ ছোট কিন্তু বাস্তব পদক্ষেপ অনেক বড় স্বস্তি এনে দিতে পারে—যেমন সমাধান দেওয়ার আগে জিজ্ঞেস করা, "আমি কি শুধু শুনব, নাকি কোনো কাজে সাহায্য করব?" একটি রাতের ফিডিং বা ঘরের কাজ নিজের কাঁধে নিলে তিনি নিরাপদে একটু বিশ্রাম নিতে পারবেন।`
        : `Small, practical care makes a real difference today, ${userName}. Before offering solutions, try asking: "Would you like me to just listen, or help with something practical right now?" Taking over one feeding or household chore so she can get protected rest is often one of the kindest gifts.`;
    }
    return lang === 'bn'
      ? `শেয়ার করার জন্য ধন্যবাদ, ${userName}। আপনার পাশে থাকা এবং বুঝতে চাওয়ার মানসিকতাই মায়ের সুস্থতার জন্য বড় শক্তি। মনোযোগ দিয়ে শোনা, ঘরের দায়িত্ব ভাগ করে নেওয়া এবং প্রয়োজনে বিশেষজ্ঞের পরামর্শ নেওয়াই সবচেয়ে কার্যকর।`
      : `Thank you for asking, ${userName}. Showing up with patience and curiosity already makes a meaningful difference. Focus on listening without judgment, protecting small blocks of rest for her, and checking in gently.`;
  }

  if (lower.includes('exhaust') || lower.includes('tired') || lower.includes('sleep') || lower.includes('ক্লান্ত') || lower.includes('ঘুম')) {
    return lang === 'bn'
      ? `আপনার এই ক্লান্তি একেবারেই স্বাভাবিক, ${userName}। নবজাতকের যত্ন নেওয়া শরীর ও মনের ওপর অনেক চাপ ফেলে। আজ সবকিছু নিখুঁত করার দরকার নেই—এক গ্লাস পানি খান, এবং যখনই সুযোগ পান একটু চোখ বন্ধ করে বিশ্রাম নিন।`
      : `It makes complete sense that you feel exhausted, ${userName}. Caring for a newborn asks so much of your body and heart. You do not have to do everything perfectly today—try taking a sip of water and resting whenever a brief window opens.`;
  }
  if (lower.includes('anxious') || lower.includes('worry') || lower.includes('panic') || lower.includes('উদ্বেগ') || lower.includes('ভয়')) {
    return lang === 'bn'
      ? `উদ্বেগ অনুভব করা খুব কষ্টদায়ক হতে পারে, ${userName}, কিন্তু আপনি একা নন। এখন এক মিনিট থেমে ৪ সেকেন্ড ধরে গভীর শ্বাস নিন, ৪ সেকেন্ড ধরে রাখুন, এবং ৬ সেকেন্ড ধরে ধীরে ছাড়ুন।`
      : `Feeling anxious can feel heavy and relentless, ${userName}, and you are not alone in experiencing it. Try pausing for one gentle minute: breathe in slowly for 4 seconds, hold for 4, and exhale softly for 6.`;
  }

  return lang === 'bn'
    ? `মনের কথা ভাগ করে নেওয়ার জন্য ধন্যবাদ, ${userName}। মাতৃত্বের এই সময়টায় একসাথে অনেক ধরনের অনুভূতি আসা স্বাভাবিক, এবং আপনার প্রতিটি অনুভূতিই গুরুত্বপূর্ণ। আজ নিজের জন্য ছোট্ট একটি যত্ন নিন।`
    : `Thank you for sharing that with me, ${userName}. Postpartum emotions can shift quickly, and every feeling you are having is valid. Be gentle with yourself today—even one small step like a glass of water or a few quiet breaths counts.`;
}
