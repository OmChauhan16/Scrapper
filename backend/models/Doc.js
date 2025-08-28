export const collections = {
  docs: (db) => db.collection('docs')
};

export function docIndexDefinition() {
  return {
    name: 'vector_index',
    type: 'vectorSearch',
    definition: {
      fields: [
        {
          type: 'vector',
          path: 'embedding',
          numDimensions: 1536,
          similarity: 'cosine'
        },
        { type: 'filter', path: 'url' },
        { type: 'filter', path: 'title' }
      ]
    }
  };
}
