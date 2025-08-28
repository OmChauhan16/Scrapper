import { embedQuery, openai } from '../embeddings.js';
import { collections } from '../models/Doc.js';
import express from 'express';

const SYSTEM_PROMPT = `You are a helpful assistant.
Answer based only on the provided CONTEXT.
Cite sources as [n] and return the URL list separately.`;

export default function chatRouter(db) {
  const router = express.Router();

  router.post('/', async (req, res) => {
    try {
      const { question, topK = 5 } = req.body || {};
      if (!question) return res.status(400).json({ error: 'Missing question' });

      const qv = await embedQuery(question);
      const coll = collections.docs(db);
      const results = await coll.aggregate([
        {
          $vectorSearch: {
            index: 'vector_index',
            path: 'embedding',
            queryVector: qv,
            numCandidates: 200,
            limit: topK,
            similarity: 'cosine'
          }
        },
        {
          $project: {
            _id: 0, url: 1, title: 1, content: 1,
            score: { $meta: 'vectorSearchScore' }
          }
        }
      ]).toArray();

      const contextBlocks = results.map((r, i) => `SOURCE [${i+1}] (${r.url})\n${r.content}`).join('\n\n');

      const client = openai();
      const completion = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `CONTEXT:\n${contextBlocks}\n\nQUESTION: ${question}\n\nReturn JSON with keys: answer, citations (array of indices).` }
        ],
        response_format: { type: 'json_object' }
      });

      let json;
      try { json = JSON.parse(completion.choices[0].message.content); }
      catch { json = { answer: completion.choices[0].message.content, citations: [] }; }

      const urls = (json.citations || []).map(i => results[i-1]?.url).filter(Boolean);
      res.json({ answer: json.answer, sources: urls, debug: { matches: results } });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Chat error' });
    }
  });

  return router;
}
