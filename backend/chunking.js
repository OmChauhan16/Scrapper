export function chunkText(text, {
  maxChunkSize = 1000,
  overlap = 100
} = {}) {
  const clean = text.replace(/\s+\n/g, '\n').replace(/\n{3,}/g, '\n\n');
  const chunks = [];
  let i = 0;
  while (i < clean.length) {
    const end = Math.min(i + maxChunkSize, clean.length);
    let slice = clean.slice(i, end);
    const lastStop = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('\n'));
    if (lastStop > 200) slice = slice.slice(0, lastStop + 1);
    chunks.push(slice.trim());
    i += slice.length - overlap;
  }
  return chunks.filter(Boolean);
}
