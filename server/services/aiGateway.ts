type Role = 'system' | 'user' | 'assistant';

export interface ChatMessage {
  role: Role;
  content: string;
}

export interface AiGatewayOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  // Selected answer language ('ru' | 'tj' | 'en'); the mock fallback speaks
  // it too instead of always answering in Russian.
  language?: string;
}

// A generic interface for LLM Providers
export interface LLMProvider {
  name: string;
  generateStream(messages: ChatMessage[], options?: AiGatewayOptions): AsyncGenerator<string, void, unknown>;
  generateEmbeddings(text: string): Promise<number[]>;
}

// Fallback Mock Provider for local dev without keys
class MockProvider implements LLMProvider {
  name = 'mock-local';
  
  async *generateStream(messages: ChatMessage[], options?: AiGatewayOptions) {
    const lastMessage = messages[messages.length - 1].content.toLowerCase();
    const lang = options?.language === 'tj' || options?.language === 'en' ? options.language : 'ru';
    const texts = {
      ru: {
        base: "Это ответ от локальной fallback модели. ",
        fee: "Госпошлина составляет 2% от цены иска (минимум 80 сомони). ",
        term: "Срок подачи апелляции составляет 1 месяц со дня вынесения решения в окончательной форме. ",
        generic: "Я получил ваш запрос и готов предоставить информацию из базы знаний.",
      },
      tj: {
        base: "Ин ҷавобе аз модели локалӣ аст. ",
        fee: "Боҷи давлатӣ 2% аз арзиши даъво (ҳадди ақал 80 сомонӣ) мебошад. ",
        term: "Мӯҳлати шикоят аз болои қарор 1 моҳ аз рӯзи қабули қарор дар шакли ниҳоӣ мебошад. ",
        generic: "Ман дархости шуморо гирифтам ва омодаам маълумотро аз пойгоҳи дониш пешниҳод кунам.",
      },
      en: {
        base: "This is a response from the local fallback model. ",
        fee: "The state duty is 2% of the claim amount (minimum 80 somoni). ",
        term: "The deadline for filing an appeal is 1 month from the date the decision is issued in its final form. ",
        generic: "I received your request and can provide information from the knowledge base.",
      },
    }[lang];
    let response = texts.base;

    if (lastMessage.includes('пошлин') || lastMessage.includes('боҷ') || lastMessage.includes('duty') || lastMessage.includes('fee')) {
      response += texts.fee;
    } else if (lastMessage.includes('срок') || lastMessage.includes('мӯҳлат') || lastMessage.includes('appeal') || lastMessage.includes('deadline')) {
      response += texts.term;
    } else {
      response += texts.generic;
    }

    const words = response.split(' ');
    for (const word of words) {
      await new Promise(r => setTimeout(r, 50));
      yield word + ' ';
    }
  }

  async generateEmbeddings(text: string) {
    // Return a dummy vector of 128 dims
    return Array(128).fill(0).map(() => Math.random() * 2 - 1);
  }
}

// Basic OpenAI implementation (requires API Key)
class OpenAIProvider implements LLMProvider {
  name = 'openai';
  private apiKey = process.env.OPENAI_API_KEY;

  async *generateStream(messages: ChatMessage[], options?: AiGatewayOptions) {
    if (!this.apiKey) throw new Error("OPENAI_API_KEY is not set");
    
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: options?.model || 'gpt-4o-mini',
        messages,
        temperature: options?.temperature ?? 0.3,
        stream: true
      })
    });

    if (!res.ok) throw new Error(`OpenAI Error: ${res.statusText}`);
    
    const reader = res.body?.getReader();
    const decoder = new TextDecoder('utf-8');
    if (!reader) return;

    let buffer = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      
      for (const line of lines) {
        if (line.startsWith('data: ') && line !== 'data: [DONE]') {
          try {
            const parsed = JSON.parse(line.slice(6));
            if (parsed.choices[0].delta?.content) {
              yield parsed.choices[0].delta.content;
            }
          } catch (e) {
            // ignore parse errors for partial chunks
          }
        }
      }
    }
  }

  async generateEmbeddings(text: string): Promise<number[]> {
    if (!this.apiKey) throw new Error("OPENAI_API_KEY is not set");
    
    const res = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        input: text,
        model: 'text-embedding-3-small'
      })
    });
    
    const data = await res.json();
    return data.data[0].embedding;
  }
}

// Ollama local provider for Qwen and other models
class OllamaProvider implements LLMProvider {
  name = 'ollama';
  private baseUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
  private chatModel = process.env.OLLAMA_CHAT_MODEL || 'qwen2.5:14b-instruct';
  private embedModel = process.env.OLLAMA_EMBED_MODEL || 'nomic-embed-text';
  // When the provider runs in the Cloudflare Worker, the PC model is reached
  // through the tunnelled local proxy, which requires this bearer token.
  private apiToken = process.env.OLLAMA_API_TOKEN || '';

  private headers() {
    return {
      'Content-Type': 'application/json',
      ...(this.apiToken ? { Authorization: `Bearer ${this.apiToken}` } : {}),
    };
  }

  async *generateStream(messages: ChatMessage[], options?: AiGatewayOptions) {
    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({
        model: options?.model || this.chatModel,
        messages,
        options: {
          temperature: options?.temperature ?? 0.3,
          num_predict: options?.maxTokens ?? 512,
          // Small models loop on low-resource text without a repetition
          // penalty (observed: one word repeated hundreds of times).
          repeat_penalty: 1.15,
          repeat_last_n: 128,
        },
        stream: true
      })
    });

    if (!res.ok) throw new Error(`Ollama Error: ${res.statusText}`);
    
    const reader = res.body?.getReader();
    const decoder = new TextDecoder('utf-8');
    if (!reader) return;

    let buffer = '';
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const parsed = JSON.parse(line);
            if (parsed.message?.content) {
              yield parsed.message.content;
            }
          } catch (e) {
            // ignore parse errors for partial chunks
          }
        }
      }
    } finally {
      // Stop upstream generation when the consumer breaks out (loop guard).
      try { await reader.cancel(); } catch { /* stream already closed */ }
    }
  }

  async generateEmbeddings(text: string): Promise<number[]> {
    const res = await fetch(`${this.baseUrl}/api/embeddings`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({
        prompt: text,
        model: this.embedModel
      })
    });
    
    if (!res.ok) throw new Error(`Ollama Embedding Error: ${res.statusText}`);
    const data = await res.json();
    return data.embedding;
  }
}

// Repetition-loop guard: returns the char index where a degenerate loop
// starts (one word repeated >=8 times in a row, or a 3-word phrase cycling
// >=4 times), or -1 when the text is clean. Exported for one-off checks.
export function findLoopStart(text: string): number {
  const tokens: { word: string; index: number }[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const word = m[0].toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
    if (word) tokens.push({ word, index: m.index });
  }
  let earliest = -1;
  const consider = (idx: number) => {
    if (earliest === -1 || idx < earliest) earliest = idx;
  };
  for (let i = 7; i < tokens.length; i++) {
    let run = true;
    for (let k = 1; k <= 7; k++) {
      if (tokens[i - k].word !== tokens[i].word) { run = false; break; }
    }
    if (run) consider(tokens[i - 7].index);
  }
  for (let i = 0; i + 11 < tokens.length; i++) {
    let cycles = 1;
    while (
      i + cycles * 3 + 2 < tokens.length &&
      tokens[i + cycles * 3].word === tokens[i].word &&
      tokens[i + cycles * 3 + 1].word === tokens[i + 1].word &&
      tokens[i + cycles * 3 + 2].word === tokens[i + 2].word
    ) cycles++;
    if (cycles >= 4) consider(tokens[i].index);
  }
  return earliest;
}

class AiGateway {
  private providers: Map<string, LLMProvider> = new Map();
  private primaryProvider: string;
  private fallbackProvider: string;

  constructor() {
    this.providers.set('mock', new MockProvider());
    this.providers.set('ollama', new OllamaProvider());
    
    if (process.env.OPENAI_API_KEY) {
      this.providers.set('openai', new OpenAIProvider());
      // We will prefer Ollama as primary if available, otherwise fallback to OpenAI or mock
    }
    
    this.primaryProvider = 'ollama';
    this.fallbackProvider = 'mock';
  }

  // Model Routing logic
  private getProviderForQuery(complexity: 'simple' | 'complex' | 'legal'): LLMProvider {
    // In a real scenario, we might route to a specific model based on complexity
    const provider = this.providers.get(this.primaryProvider);
    return provider || this.providers.get(this.fallbackProvider)!;
  }

  async *streamResponse(messages: ChatMessage[], options?: AiGatewayOptions) {
    const provider = this.getProviderForQuery('legal');
    const gen = provider.generateStream(messages, options);
    let emitted = '';
    try {
      let step = await gen.next();
      while (!step.done) {
        const chunk = step.value;
        if (chunk) {
          const candidate = emitted + chunk;
          const loopAt = findLoopStart(candidate);
          if (loopAt !== -1) {
            const clean = candidate.slice(0, loopAt).trimEnd();
            if (clean.length > emitted.length) yield clean.slice(emitted.length);
            console.warn(`AI stream repetition loop detected (${provider.name}), truncated`);
            break;
          }
          emitted = candidate;
          yield chunk;
        }
        step = await gen.next();
      }
    } catch (err) {
      console.error(`Provider ${provider.name} failed, falling back to ${this.fallbackProvider}`);
      if (!emitted) {
        const fallback = this.providers.get(this.fallbackProvider)!;
        yield* fallback.generateStream(messages, options);
      }
    } finally {
      try { await gen.return(); } catch { /* generator already finished */ }
    }
  }

  async getEmbeddings(text: string): Promise<number[]> {
    const provider = this.getProviderForQuery('simple');
    try {
      return await provider.generateEmbeddings(text);
    } catch (err) {
      return await this.providers.get(this.fallbackProvider)!.generateEmbeddings(text);
    }
  }
}

export const aiGateway = new AiGateway();
