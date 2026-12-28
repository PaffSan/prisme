/* ---------- Pipo réagit à ce qui se dit. Tout est lu ici, sur ce PC : rien n'est envoyé, aucune IA n'est utilisée ---------- */
const HUMEURS = [ // la première règle qui correspond gagne ; le texte arrive en minuscules, sans accents
  ['triste', /(marche|fonctionne|va|charge|repond|comprend[s]?) (toujours |vraiment |plus du tout |du tout )?pas\b|(marche|fonctionne) plus|pas (tres |vraiment |si |assez )?(bien|top|terrible|beau|belle|bon|ouf|fini)\b|doesn'?t work|not working/],
  ['fete', /\b(ca|il|elle|tout) (marche|fonctionne)\b|\b(reussi|gagne|bravo|felicitations?|victoire|youpi|hourra|genial\w*|incroyable|excellent\w*|parfait\w*|anniversaire|it works|yes|awesome|perfect|publiee?)\b|🎉/],
  ['rire', /\b(mdr+|lol+|ptdr+|xptdr|a?(ha){2,}h?|(hi){2,}|marrant|drole|blague)\b|😂|🤣/],
  ['amour', /\b(je t'aime|j'aime (beaucoup|bien|trop)|j'adore|adorable|mignonn?e?s?|merci|love|cute|thanks?)\b|<3|❤|😍/],
  ['cool', /\b(stylee?s?|trop bien|la classe|trop classe|badass|cool|carrement|gg|frais|une dinguerie)\b|😎/],
  ['dort', /\b(bonne nuit|fatiguee?|dodo|dormir|me coucher|good night)\b|😴/],
  ['triste', /\b(bugs?|bugg?\w+|plante|crash\w*|erreurs?|errors?|nul|nulle|pourrie?|triste|marre|enervee?|galere|ratee?|perdue?|dommage|impossible|broken|sad)\b|😢|😭/],
  ['surpris', /\b(quoi|serieux|serieusement|wtf|wow|waouh?|omg|oh non|attention|urgent)\b ?[?!]*|[?!]{2,}|😱/],
  ['coucou', /\b(salut|coucou|bonjour|bonsoir|hello|hey|yo|wesh|pipo)\b|👋/],
  ['code', /\b(code[sr]?|fichiers?|fonctions?|scripts?|python|javascript|html|css|sites?|applis?|serveurs?|programmes?|terminal|commandes?|git\w*|build|file|function)\b/],
  ['pense', /\?\s*$|\b(pourquoi|comment|explique\w*|combien|idees?|reflechi\w*|why|how)\b/]
];
const lireHumeur = t => { const s = String(t || '').toLowerCase().replace(/\bstyle(?=\s+(css|de code))/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'"); return HUMEURS.find(([, r]) => r.test(s))?.[0] || null; };
const phrase = t => t.trimEnd().split(/(?<=[.!?\n])\s+/).at(-1).slice(-90); // ce qui vient d'être écrit
let hum = null, humFin = 0;
const humeurPipo = () => hum || (A ? 'ecoute' : S.vue === 'chat' && cours() ? (S.convs.find(c => c.id === S.conv?.id)?.attend ? 'surpris' : 'pense') : 'calme');
const montrerPipo = () => { const p = $('.comp .pipo'); if (p && p.dataset.h !== humeurPipo() && !p.classList.contains('saute')) p.dataset.h = humeurPipo(); };
function ressentir(h, ms = 3200) { if (!h || R.pipo === false) return; hum = h; clearTimeout(humFin); humFin = setTimeout(() => { hum = null; montrerPipo(); }, ms); montrerPipo(); }
let humT = 0; document.addEventListener('input', e => {
  if (!e.target.matches?.('.comp textarea')) return; const v = e.target.value, p = $('.comp .pipo'); if (p) { p.style.setProperty('--x', '-.8'); p.style.setProperty('--y', '.8'); } // il regarde ce que tu écris
  clearTimeout(humT); humT = setTimeout(() => ressentir(lireHumeur(phrase(v))), 350);
});
const envoyerAvant = envoyer; envoyer = async function () { const h = lireHumeur($('.comp textarea')?.value), n = S.conv?.messages.length, c = S.conv?.id; clearTimeout(humT); await envoyerAvant(); if (S.vue === 'chat' && (S.conv?.id !== c || S.conv.messages.length !== n)) ressentir(h, 2600); };
const enRoute = new Set();
prisme.ecouter((t, d) => {
  if (t === 'voix' && d.t === 'bout') ressentir(lireHumeur(phrase(d.d)), 2600);
  if (t === 'message' && S.conv?.id === d.conv) {
    if (d.m.etat === 'cours') enRoute.add(d.m.id);
    else if (enRoute.delete(d.m.id)) { const h = lireHumeur(d.m.blocs.filter(b => b.t === 'texte').map(b => b.x).join(' ').slice(0, 220)); ressentir(d.m.etat === 'erreur' ? 'triste' : d.m.etat === 'arrete' ? 'surpris' : ['fete', 'rire', 'amour', 'cool', 'coucou'].includes(h) ? h : 'content', 3600); }
  }
  if (t === 'convs') montrerPipo();
});
new ResizeObserver(([e]) => H.classList.toggle('etroit', e.contentRect.width < 930)).observe($('.main')); // assez de place : Pipo se tient à côté de la barre
ressentir('coucou', 4200);
