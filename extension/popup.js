const backendUrlEl = document.getElementById('backendUrl');
const apiKeyEl = document.getElementById('apiKey');
const statusEl = document.getElementById('status');
const scrapeBtn = document.getElementById('scrapeBtn');

chrome.storage.sync.get(['backendUrl', 'apiKey'], ({ backendUrl, apiKey }) => {
  if (backendUrl) backendUrlEl.value = backendUrl;
  if (apiKey) apiKeyEl.value = apiKey;
});

backendUrlEl.addEventListener('change', () => chrome.storage.sync.set({ backendUrl: backendUrlEl.value }));
apiKeyEl.addEventListener('change', () => chrome.storage.sync.set({ apiKey: apiKeyEl.value }));

scrapeBtn.addEventListener('click', async () => {
  statusEl.textContent = 'Scraping…';
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const isVisible = el => {
          const style = window.getComputedStyle(el);
          return style && style.display !== 'none' && style.visibility !== 'hidden';
        };
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
          acceptNode: node => {
            if (!node.parentElement) return NodeFilter.FILTER_REJECT;
            if (!isVisible(node.parentElement)) return NodeFilter.FILTER_REJECT;
            const t = node.nodeValue.replace(/\s+/g, ' ').trim();
            return t.length > 1 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
          }
        });
        const chunks = [];
        let n;
        while ((n = walker.nextNode())) chunks.push(n.nodeValue);
        const text = chunks.join('\n').replace(/\n{2,}/g, '\n');
        return {
          url: location.href,
          title: document.title,
          text: text.slice(0, 2000000)
        };
      }
    });

    const stored = await chrome.storage.sync.get(['backendUrl', 'apiKey']);
    const backendUrl = stored.backendUrl;
    const apiKey = stored.apiKey;
    if (!backendUrl || !apiKey) throw new Error('Set Backend URL and API Key first.');

    const resp = await fetch(`${backendUrl}/ingest`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey
      },
      body: JSON.stringify(result)
    });

    if (!resp.ok) throw new Error('Ingest failed');
    statusEl.textContent = '✅ Sent to backend';
  } catch (e) {
    console.error(e);
    statusEl.textContent = '❌ ' + e.message;
  }
});
