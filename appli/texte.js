// Met en forme les réponses. Tout est échappé avant : rien de ce qu'écrit une IA ne devient du code de page.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
function enLigne(s) {
  const g = []; s = s.replace(/`([^`\n]+)`/g, (_, c) => { g.push(`<code>${esc(c)}</code>`); return `\u0001${g.length - 1}\u0002`; });
  s = s.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, t, u) => { g.push(`<a href="#" data-lien="${esc(u)}" title="${esc(u)}">${esc(t)}</a>`); return `\u0001${g.length - 1}\u0002`; });
  s = s.replace(/\[([^\]\n]+)\]\(([^()\n]+)\)/g, (_, t, u) => { g.push(`<span class="fichier" title="${esc(u)}">${esc(t)}</span>`); return `\u0001${g.length - 1}\u0002`; }); // lien vers un fichier : son nom suffit
  s = esc(s).replace(/\*\*(?=\S)(.+?)\*\*(?!\*)/g, '<b>$1</b>').replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?<]|$)/g, '$1<em>$2</em>');
  return s.replace(/\u0001(\d+)\u0002/g, (_, i) => g[i] ?? '');
}
function enForme(t) {
  const L = String(t).replace(/[\u0001\u0002]/g, '').split('\n'), o = []; let i = 0;
  while (i < L.length) {
    const l = L[i]; let m;
    if (m = l.match(/^\s*```(\S*)/)) { const c = []; i++; while (i < L.length && !/^\s*```/.test(L[i])) c.push(L[i++]); i++; o.push(`<div class="code"><header>${esc(m[1] || 'code')}<button class="btn t" data-copier>Copier</button></header><pre>${esc(c.join('\n'))}</pre></div>`); continue; }
    if (!l.trim()) { i++; continue; }
    if (m = l.match(/^(#{1,4})\s+(.*)/)) { o.push(`<h3>${enLigne(m[2])}</h3>`); i++; continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { o.push('<hr>'); i++; continue; }
    if (/^\s*\|.*\|/.test(l) && /^\s*\|[\s:|-]+\|\s*$/.test(L[i + 1] || '')) { const r = []; while (i < L.length && /^\s*\|/.test(L[i])) r.push(L[i++].trim().replace(/^\||\|$/g, '').split('|')); const c = (x, b) => `<tr>${x.map(y => `<${b}>${enLigne(y.trim())}</${b}>`).join('')}</tr>`; o.push(`<div class="tab"><table>${c(r[0], 'th')}${r.slice(2).map(x => c(x, 'td')).join('')}</table></div>`); continue; }
    if (/^\s*([-*•]|\d+[.)])\s+/.test(l)) { const num = /^\s*\d/.test(l), it = []; while (i < L.length && (m = L[i].match(/^(\s*)([-*•]|\d+[.)])\s+(.*)/) || (it.length && /^\s{2,}\S/.test(L[i])))) { if (m) it.push([m[1].length, m[3]]); else it.at(-1)[1] += ' ' + L[i].trim(); i++; } o.push(`<${num ? 'ol' : 'ul'}>${it.map(([n, x]) => `<li${n > 1 ? ' class="sous"' : ''}>${enLigne(x)}</li>`).join('')}</${num ? 'ol' : 'ul'}>`); continue; }
    if (/^>\s?/.test(l)) { const c = []; while (i < L.length && /^>\s?/.test(L[i])) c.push(L[i++].replace(/^>\s?/, '')); o.push(`<blockquote>${enLigne(c.join('\n'))}</blockquote>`); continue; }
    const c = [l]; i++; while (i < L.length && L[i].trim() && !/^\s*(```|#{1,4}\s|[-*•]\s|\d+[.)]\s|>|\|)/.test(L[i])) c.push(L[i++]); o.push(`<p>${enLigne(c.join('\n')).replace(/\n/g, '<br>')}</p>`);
  }
  return o.join('');
}
