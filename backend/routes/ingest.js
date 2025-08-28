import { chunkText } from '../chunking.js';
import { embedTexts } from '../embeddings.js';
import { collections } from '../models/Doc.js';
import express from 'express';

export default function ingestRouter(db) {
  const router = express.Router();

  router.post('/', async (req, res) => {
    try {

      if (req.headers['x-api-key'] !== process.env.API_KEY_FOR_EXTENSION) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const { url, title, text } = req.body || {};
      if (!url || !text) return res.status(400).json({ error: 'Missing url/text' });

      const chunks = chunkText(text, { maxChunkSize: 1200, overlap: 150 });
      const embeddings = await embedTexts(chunks);

      const payload = chunks.map((content, i) => ({
        url, title: title || url, content, embedding: embeddings[i], createdAt: new Date()
      }));

      const coll = collections.docs(db);
      await coll.insertMany(payload);

      res.json({ ok: true, inserted: payload.length });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Ingest error' });
    }
  });

  return router;
}





// import 'dotenv/config';
// import { MongoClient } from 'mongodb';
// import fetch from 'node-fetch';
// import { load } from 'cheerio';
// import { embedTexts } from './embed.js';
// import { chunkText } from './utils.js';

// const url = 'https://quotes.toscrape.com/';
// const BATCH_SIZE = 10;

// export default async function ingestRouter() {
//   try {
//     // 1. Connect to Mongo
//     const client = new MongoClient(process.env.MONGODB_URI);
//     await client.connect();
//     const db = client.db('scraper');
//     const coll = db.collection('documents');

//     // 2. Fetch page
//     const res = await fetch(url);
//     const html = await res.text();

//     // 3. Clean HTML → plain text
//     const $ = load(html);
//     const pageText = $('body').text().replace(/\s+/g, ' ').trim();

//     console.log(`✅ Extracted text length: ${pageText.length}`);

//     // 4. Split into chunks
//     const chunks = chunkText(pageText, { maxChunkSize: 500, overlap: 50 });
//     console.log(`✅ Total chunks: ${chunks.length}`);

//     // 5. Process in batches
//     for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
//       const batch = chunks.slice(i, i + BATCH_SIZE);
//       console.log(`🔹 Processing batch ${i / BATCH_SIZE + 1}`);

//       const batchEmbeddings = await embedTexts(batch);

//       const docs = batch.map((content, j) => ({
//         url,
//         title: 'Quotes to Scrape',
//         content,
//         embedding: batchEmbeddings[j],
//         createdAt: new Date(),
//       }));

//       await coll.insertMany(docs);
//     }

//     console.log('🎉 Ingestion complete');
//     await client.close();
//   } catch (err) {
//     console.error('❌ Ingest failed:', err);
//   }
// }




