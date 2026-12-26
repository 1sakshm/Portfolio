// Turns markup with {{names}} into plain HTML with the first values filled in, and leaves a note (data-b) for src/scripts/live.js.
const EVENTS = {
  onClick: 'click',
  onInput: 'input',
  onChange: 'change',
  onMouseEnter: 'mouseenter',
  onMouseLeave: 'mouseleave',
  onFocus: 'focus',
  onBlur: 'blur',
  onAnimationEnd: 'animationend',
};
const HOLE = /\{\{(\w+)\}\}/g;
const esc = (t) =>
  String(t)
    .replace(/&(?!#?\w+;)/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');

export function compile(html, v) {
  const missing = new Set();
  const value = (text) => {
    const one = text.match(/^\{\{(\w+)\}\}$/);
    for (const [, k] of text.matchAll(HOLE)) if (!(k in v)) missing.add(k);
    return one ? v[one[1]] : text.replace(HOLE, (m, k) => v[k] ?? '');
  };
  // text that is not the only thing in its element gets a span of its own
  html = html.replace(/>([^<>]*\{\{\w+\}\}[^<>]*)</g, (m, t, i) =>
    /^\s*\{\{\w+\}\}\s*$/.test(t) &&
    /<\w[^<]*$/.test(html.slice(0, i + 1)) &&
    html.slice(i + m.length - 1, i + m.length + 1) === '</'
      ? '>' + t.trim() + '<'
      : '>' + t.replace(HOLE, '<span>{{$1}}</span>') + '<',
  );
  html = html.replace(
    /<([a-zA-Z][\w-]*)((?:\s+[^\s=>"/]+(?:="[^"]*")?)*)(\s*\/?)>(\{\{\w+\}\})?/g,
    (tag, name, attrs, end, text) => {
      if (!tag.includes('{{')) return tag;
      const notes = [];
      let out = attrs.replace(/\s+([^\s=>"/]+)="([^"]*)"/g, (m, k, t) => {
        if (!t.includes('{{')) return m;
        if (k.startsWith('on')) {
          if (!EVENTS[k]) throw Error('unknown event ' + k);
          value(t);
          notes.push('!' + EVENTS[k] + '=' + t.slice(2, -2));
          return '';
        }
        if (k === 'style') {
          const parts = t
            .split(/;(?![^(]*\))/)
            .map((p) => p.trim())
            .filter(Boolean);
          const kept = parts.map((p) => {
            if (!p.includes('{{')) return p;
            const i = p.indexOf(':'),
              prop = p.slice(0, i).trim(),
              rule = p.slice(i + 1).trim(),
              now = value(rule);
            notes.push('$' + prop + '=' + rule);
            return now == null ? '' : prop + ': ' + now;
          });
          return ' style="' + esc(kept.filter(Boolean).join('; ')) + '"';
        }
        notes.push('@' + k + '=' + t);
        const now = value(t);
        if (now == null || (k === 'disabled' && !now)) return '';
        return k === 'disabled' ? ' disabled' : ` ${k}="${esc(now)}"`;
      });
      if (text) notes.push('#=' + text);
      for (const n of notes) if (n.includes('|')) throw Error('| in ' + n);
      return `<${name}${out} data-b="${esc(notes.join('|'))}"${end}>` + (text ? esc(value(text) ?? '') : '');
    },
  );
  const left = html.replace(/data-b="[^"]*"/g, '').match(/\{\{\w+\}\}/);
  if (left || missing.size) throw Error('nothing to fill ' + [left, ...missing].filter(Boolean).join(', '));
  return html;
}
