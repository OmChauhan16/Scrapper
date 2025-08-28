import OpenAI from 'openai';

let _client;
export function openai() {
  _client = _client || new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return _client;
}

export async function embedTexts(texts) {
  const client = openai();
  const res = await client.embeddings.create({
    model: 'text-embedding-3-small',
    input: texts
  });
  return res.data.map(d => d.embedding);
}

export async function embedQuery(q) {
  const [v] = await embedTexts([q]);
  return v;
}
