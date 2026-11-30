// Keeps only the formatting the "About" editor produces: paragraphs, bold, italic and line breaks.
const ALLOWED = { P: 'p', STRONG: 'strong', B: 'strong', EM: 'em', I: 'em', BR: 'br' };

const clean = (node, doc) => {
  const out = doc.createDocumentFragment();
  node.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      out.appendChild(doc.createTextNode(child.textContent));
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      const tag = ALLOWED[child.tagName];
      if (tag) {
        const el = doc.createElement(tag);
        el.appendChild(clean(child, doc));
        out.appendChild(el);
      } else {
        // DIVs from contentEditable become paragraphs; other tags keep only their text.
        const inner = clean(child, doc);
        if (child.tagName === 'DIV') {
          const p = doc.createElement('p');
          p.appendChild(inner);
          out.appendChild(p);
        } else {
          out.appendChild(inner);
        }
      }
    }
  });
  return out;
};

export const sanitizeHtml = (html) => {
  if (!html) return '';
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
  const container = doc.createElement('div');
  container.appendChild(clean(doc.body, doc));
  // Wrap stray top-level text in a paragraph and drop empty paragraphs.
  const result = document.createElement('div');
  let loose = null;
  [...container.childNodes].forEach((n) => {
    if (n.nodeName === 'P') {
      loose = null;
      if (n.textContent.trim()) result.appendChild(n);
    } else if (n.textContent.trim() || n.nodeName === 'BR') {
      if (!loose) {
        loose = document.createElement('p');
        result.appendChild(loose);
      }
      loose.appendChild(n);
    }
  });
  return result.innerHTML;
};
