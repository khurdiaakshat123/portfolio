// Small BM25 search over the page's own text. Elements marked data-k are the passages;
// data-t adds related words a visitor might type.
{
  const STOP = new Set('a an and are as at be by can did do does for from has have he his how i in is it its me my of on or that the this to was what where which who with you your akshat tell about know'.split(' '));
  const stem = w => w.length > 4 ? w.replace(/(ing|ed|es|s|e)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w;
  const words = s => (s.toLowerCase().match(/[a-z0-9+#]+/g) || []).filter(w => !STOP.has(w)).map(stem);

  const docs = [...document.querySelectorAll('[data-k]')].map(el => {
    const text = el.textContent.replace(/\s+/g, ' ').trim();
    const terms = words(`${text} ${el.dataset.k} ${el.dataset.t || ''}`);
    const tf = new Map();
    terms.forEach(t => tf.set(t, (tf.get(t) || 0) + 1));
    return { label: el.dataset.k, text, tf, len: terms.length, href: '#' + el.closest('[id]').id };
  });
  const avg = docs.reduce((n, d) => n + d.len, 0) / docs.length;

  const search = query => {
    const q = [...new Set(words(query))];
    return docs.map(d => {
      let score = 0;
      for (const t of q) {
        const f = d.tf.get(t);
        if (!f) continue;
        const n = docs.filter(x => x.tf.has(t)).length;
        const idf = Math.log(1 + (docs.length - n + 0.5) / (n + 0.5));
        score += idf * f * 2.2 / (f + 1.2 * (0.25 + 0.75 * d.len / avg));
      }
      return { ...d, score };
    }).filter(d => d.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
  };

  const input = document.getElementById('q');
  const list = document.getElementById('hits');

  const show = () => {
    const q = new Set(words(input.value));
    const found = search(input.value);
    list.replaceChildren(...found.map(d => {
      const li = document.createElement('li'), a = document.createElement('a'), p = document.createElement('p');
      a.href = d.href;
      a.textContent = d.label;
      for (const part of d.text.split(/([a-z0-9+#]+)/i)) {
        if (part && words(part).some(w => q.has(w))) {
          const m = document.createElement('mark');
          m.textContent = part;
          p.append(m);
        } else p.append(part);
      }
      li.append(a, p);
      return li;
    }));
    if (!found.length) {
      const li = document.createElement('li');
      li.textContent = input.value.trim() ? 'Nothing on this page matches. Try a skill, a project or a tool, such as "FastAPI".' : 'Type a skill, a project or a tool to search.';
      list.append(li);
    }
  };

  document.getElementById('ask-form').addEventListener('submit', e => { e.preventDefault(); show(); });
  input.addEventListener('input', show);
  document.getElementById('tries').addEventListener('click', e => {
    if (e.target.matches('button')) { input.value = e.target.textContent; show(); }
  });
  show();
}
