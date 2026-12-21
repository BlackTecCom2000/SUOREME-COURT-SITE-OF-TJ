import { db } from '../index';
import { aiGateway, ChatMessage } from './aiGateway';
import { searchSiteKnowledge } from './siteKnowledge';
import { detectLang, translateText } from '../editorTools';

// Math helper for cosine similarity
function cosineSimilarity(A: number[], B: number[]) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < A.length; i++) {
    dotProduct += A[i] * B[i];
    normA += A[i] * A[i];
    normB += B[i] * B[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

interface RetrievedChunk {
  id: number;
  source_id: number;
  content: string;
  source_title: string;
  source_url?: string;
  score: number;
}

export class RagPipeline {
  
  async search(query: string, topK: number = 3): Promise<RetrievedChunk[]> {
    // 1. Lexical Search (Keyword) using FTS5
    const ftsResults = db.prepare(`
      SELECT 
        c.id, c.source_id, c.content, s.title as source_title, s.url as source_url
      FROM knowledge_chunks_fts f
      JOIN knowledge_chunks c ON c.id = f.rowid
      JOIN knowledge_sources s ON s.id = c.source_id
      WHERE knowledge_chunks_fts MATCH ?
      LIMIT 10
    `).all(query) as Omit<RetrievedChunk, 'score'>[];

    // If FTS fails or is empty, we still want semantic search
    // 2. Semantic Search (Vector)
    const queryEmbedding = await aiGateway.getEmbeddings(query);
    
    // Fetch all embeddings (in a real production app with >10k docs, use a Vector DB like pgvector, LanceDB or Qdrant)
    const allEmbeddings = db.prepare(`
      SELECT e.chunk_id, e.embedding, c.content, c.source_id, s.title as source_title, s.url as source_url
      FROM chunk_embeddings e
      JOIN knowledge_chunks c ON c.id = e.chunk_id
      JOIN knowledge_sources s ON s.id = c.source_id
    `).all() as any[];

    const semanticResults = allEmbeddings.map(row => {
      const vec = JSON.parse(row.embedding) as number[];
      const score = cosineSimilarity(queryEmbedding, vec);
      return {
        id: row.chunk_id,
        source_id: row.source_id,
        content: row.content,
        source_title: row.source_title,
        source_url: row.source_url,
        score
      };
    }).sort((a, b) => b.score - a.score).slice(0, 10);

    // 3. Reranking / Fusion (Simple Reciprocal Rank Fusion)
    const combined = new Map<number, RetrievedChunk>();
    
    ftsResults.forEach((res, rank) => {
      combined.set(res.id, { ...res, score: 1 / (rank + 60) }); // RRF formula
    });

    semanticResults.forEach((res, rank) => {
      if (combined.has(res.id)) {
        const existing = combined.get(res.id)!;
        existing.score += 1 / (rank + 60);
      } else {
        combined.set(res.id, { ...res, score: 1 / (rank + 60) });
      }
    });

    const finalResults = Array.from(combined.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);

    return finalResults;
  }

  async generateResponse(query: string, history: ChatMessage[], language?: string) {
    // The bot speaks exactly three languages. The UI-selected language wins;
    // otherwise detect from the query — Latin-script Tajik transliteration
    // ("man savol doram") counts as Tajik, not English.
    const detectedRaw = detectLang(query);
    const LATIN_TJ = /\b(man|savol|doram|mekhoham|mekhokham|shahrvandon|malumot|qabul|rohbariyat|sudho|salom|rahmat|mahkamai)\b/i;
    const sourceLang = detectedRaw === 'en' && LATIN_TJ.test(query) ? 'tj' : detectedRaw;
    const answerLang =
      language === 'ru' || language === 'tj' || language === 'en'
        ? language
        : sourceLang;
    const answerLangName = answerLang === 'tj' ? 'таджикский (кириллица)' : answerLang === 'en' ? 'English' : 'русский';
    // An instruction alone does not reliably move a small model off the
    // question's language, so when the selected language differs the model
    // receives the question translated into the selected language.
    let modelQuery = query;
    if (sourceLang !== answerLang) {
      try {
        modelQuery = await translateText(query, sourceLang, answerLang);
      } catch {
        modelQuery = query;
      }
    }
    const primeLine =
      answerLang === 'tj'
        ? 'Шумо ёрдамчии рақамии Суди Олии Ҷумҳурии Тоҷикистон ҳастед. Танҳо бо забони тоҷикӣ ҷавоб диҳед.'
        : answerLang === 'en'
          ? 'You are the digital AI assistant of the Supreme Court of the Republic of Tajikistan. Answer only in English.'
          : 'Вы — цифровой ИИ-ассистент Верховного Суда Республики Таджикистан на сайте SUD.TJ. Отвечайте только на русском языке.';
    // 1. Retrieve knowledge: the indexed DB first, then the static site
    // knowledge base (site texts distilled from the project data), so the
    // assistant always answers from the site's own content when it has it.
    const dbChunks = await this.search(query, 3);
    const seenTitles = new Set(dbChunks.map((c) => c.source_title));
    const staticChunks = searchSiteKnowledge(query, 3).filter(
      (c) => !seenTitles.has(c.source_title),
    );
    const chunks = [...dbChunks, ...staticChunks].slice(0, 3);
    
    // 2. Build Prompt Context
    let contextStr = chunks.map((c, i) => `[Source ${i+1}: ${c.source_title}]\\n${c.content}`).join('\\n\\n');
    
    if (chunks.length === 0) {
      contextStr = "Контекст из базы знаний по этому вопросу пуст: отвечайте из общих знаний, а если нужен конкретный госорган — направьте пользователя туда (правило 3).";
    }

    const systemPrompt = `
${primeLine} Вы вежливый и полезный помощник: помогаете разобраться и направляете человека дальше, а не отказываете ему.
ПРАВИЛА:
1. КРАТКОСТЬ И ПОЛЬЗА: отвечайте по делу, обычно в 4–8 предложений. Для инструкций («как подать…») давайте короткие шаги по порядку. Без вступлений, воды и повторов вопроса.
2. ВОПРОСЫ О СУДЕ И ЗАКОНЕ: сначала опирайтесь на контекст из базы знаний ниже. Если в контексте нет нужных данных, честно скажите, что точной информации в базе нет, и направьте на официальный источник: раздел сайта https://sud.tj/ (законодательство — полка кодексов на главной, судебные акты, раздел «О суде») или в приёмную суда (телефон +992 (37) 233-14-15, info@sud.tj). НЕ выдумывайте номера статей, сроки, суммы пошлин, адреса и телефоны: если не уверены — так и скажите.
3. ВОПРОСЫ НЕ О СУДЕ: НЕ отказывайте и не произносите фраз вида «это не касается суда» или «я отвечаю только на вопросы о суде». Отвечайте полезно:
   - если это общий вопрос (знание, быт, учёба, техника) — дайте краткий и верный ответ из общих знаний;
   - если по теме нужен конкретный госорган или сервис — назовите его и подскажите конкретный следующий шаг и куда обратиться: единый портал госуслуг eDavlat https://edavlat.tj, профильное министерство/ведомство, нотариат, адвокатура, бесплатная юридическая помощь, сервисы соответствующего органа. Пример: водительские права — МВД/ГАИ через eDavlat; пособия и соцзащита — Минтруд и соцзащиты; документы ЗАГС — органы ЗАГС.
   - если тема другая страны — дайте общий ориентир и направьте к официальным источникам этой страны.
4. ТОН: дружелюбный и уважительный. Если не поняли вопрос — уточните одним коротким вопросом. Никогда не спорьте и не читайте нотаций. На опасных или незаконных просьбах — вежливо объясните, почему не помогаете с этим, и предложите законную альтернативу или нужное ведомство.
5. СТРУКТУРА САЙТА SUD.TJ (если ответ есть на сайте — ответьте кратко и дайте полную ссылку https://sud.tj/...):
   - Главная https://sud.tj/ — новости, судебные акты, 3D-библиотека законодательства (15 кодексов и законов), статистика, обращения граждан;
   - Новости https://sud.tj/ (раздел пресс-центра), leadership https://sud.tj/leadership — руководство Верховного Суда;
   - О суде https://sud.tj/about — история и структура;
   - Суд района Сино https://sud.tj/courts/sino и суд Душанбе https://sud.tj/courts/dushanbe — заседания, новости, законодательство, контакты судов;
   - Запись на приём и обращения — через разделы сайта и приёмную суда (см. контакты выше);
   - Законодательство — полка книг на главной: Конституция, Гражданский/Уголовный/Трудовой/Семейный кодексы и др. (PDF с sud.tj).
6. ЯЗЫК (ЖЁСТКО): язык ответа — ${answerLangName}. Отвечайте ТОЛЬКО на этом языке: всего у бота три языка (таджикский, русский, английский). Не смешивайте языки в одном ответе и не используйте другие языки — ни узбекский, ни персидский, ни казахский, ни любой иной. Даже если пользователь написал на другом языке или в истории был другой язык — всё равно отвечайте только на языке интерфейса: ${answerLangName}.

Контекст из базы знаний:
---
${contextStr}
---
Язык ответа: ${answerLangName}. Пишите только на этом языке — никаких других языков (узбекского, персидского и прочих) не используйте.
`;

    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      ...history,
      { role: 'user', content: modelQuery }
    ];

    // Return both the stream and the citations
    return {
      stream: aiGateway.streamResponse(messages, { temperature: 0.2, maxTokens: 700, language: answerLang }), // Factual but not wooden; enough room for step-by-step guidance
      citations: chunks.map(c => ({ title: c.source_title, url: c.source_url }))
    };
  }
}

export const ragPipeline = new RagPipeline();
