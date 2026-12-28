/* ---------- dictée : tu parles, l'onde défile dans la barre, puis le texte arrive dans la discussion ---------- */
const gpu = navigator.gpu ? navigator.gpu.requestAdapter().then(a => !!a && !a.info?.isFallbackAdapter).catch(() => false) : Promise.resolve(false); let aGpu = false; gpu.then(v => { aGpu = v; });
const mo = o => Math.round(o / 1e6) + ' Mo';
const ditDictee = () => A.note || { telecharge: `Téléchargement de la dictée, ${A.pct || 0} %`, ouvre: 'J’ouvre ton micro', ecoute: '', ecrit: 'J’écris ce que tu as dit' }[A.etat];
const boutonsDictee = () => A.etat === 'telecharge' ? '<button class="btn t" data-dictnon>Annuler</button>' : `<button class="btn r t carre" aria-label="Arrêter et garder le texte" title="Arrêter et garder le texte" data-dictfin ${A.etat === 'ecrit' ? 'disabled' : ''}>${I('stop')}</button><button class="btn r p" aria-label="Envoyer ce que je viens de dire" title="Envoyer (Entrée)" data-dictenvoi ${A.etat === 'ecrit' ? 'disabled' : ''}>${I('up')}</button>`;
const ondeDictee = () => `<div class="onde" data-etat="${A.etat}"><canvas aria-hidden="true"></canvas><span role="status">${esc(ditDictee())}</span></div>`;
function passer(e, note) { if (!A) return; A.etat = e; A.note = note || ''; const o = $('.onde'), b = $('.dictee'); if (!o || !b) return; o.dataset.etat = e; $('span', o).textContent = ditDictee(); b.innerHTML = boutonsDictee(); }
function dessiner() { // une barre par paquet de son ; la plus récente entre par la droite
  if (!A) return; requestAnimationFrame(dessiner); const c = $('.onde canvas'); if (!c) return; const d = devicePixelRatio || 1, l = c.clientWidth, h = c.clientHeight; if (!l) return; if (c.width !== Math.round(l * d)) c.width = Math.round(l * d); if (c.height !== Math.round(h * d)) c.height = Math.round(h * d);
  const x = c.getContext('2d'), PAS = 6, doux = R.animations !== false && !matchMedia('(prefers-reduced-motion:reduce)').matches && A.etat === 'ecoute', glisse = doux ? Math.min(1, (performance.now() - A.dernier) / 64) : 1; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, l, h); x.fillStyle = getComputedStyle(c).color;
  for (let i = 0; i * PAS < l + PAS; i++) { const px = l - (i + glisse) * PAS + PAS - 3, v = A.niv[A.niv.length - 1 - i] || 0, t = Math.max(2, Math.sqrt(v) * h); x.globalAlpha = Math.max(0, Math.min(1, px / 70, (l - px) / 24)) * (v > .02 ? 1 : .45); x.beginPath(); x.roundRect(px, (h - t) / 2, 2.5, t, 1.25); x.fill(); }
}
function lacher(dire, neuf) { if (!A) return; const t = A.etat === 'telecharge'; clearTimeout(A.garde); A = null; prisme.faire(t ? 'voixAnnuler' : 'voixFermer', !!neuf); if (dire) toast(dire); rendre(); }
async function dicter() {
  if (A) return; await gpu; const e = S.voix = await faire('voixEtat');
  if (!e.pret && !e.telecharge && !await dialogue('Télécharger la dictée ?', `Gratuite, ${mo(aGpu ? e.rapide.octets : e.octets)}, à prendre une seule fois. Ta voix est transformée en texte sur ce PC : elle n’est jamais envoyée.`, 'Télécharger')) return;
  if (A) return; const a = A = { etat: e.pret ? 'ouvre' : 'telecharge', cle: cle(), niv: [], dernier: 0, fort: 0, pct: 0, bouts: [] }; rendre(); dessiner();
  try { if (!e.pret) { const r = S.voix = await faire('voixTelecharger', aGpu ? 'rapide' : 'ecoute'); if (A !== a) return; if (!r.pret) return lacher(); passer('ouvre'); } await faire('voixOuvrir'); } catch { if (A === a) lacher(); }
}
function finirDictee(envoi) { // carré rouge : le texte reste dans la barre ; flèche : il part tout de suite
  if (A?.etat === 'ouvre') return lacher(); if (A?.etat !== 'ecoute') return; const a = A; a.envoi = envoi; passer('ecrit'); a.garde = setTimeout(() => { if (A === a) poser(a.bouts.join(' '), 'L’écriture s’est bloquée. J’ai gardé ce qui était déjà écrit.'); }, 90000); faire('voixOrdre', 'fini').catch(() => { if (A === a) lacher(); });
}
function poser(texte, souci) {
  const a = A, k = a.cle; clearTimeout(a.garde); A = null; prisme.faire('voixFermer', !!souci); const t0 = $('.comp textarea'), avant = (t0?.value || S.brouillon[k] || '').trimEnd(), v = [avant, texte.trim()].filter(Boolean).join(/https?:\/\/|\n/.test(avant) ? '\n' : ' '); S.brouillon[k] = v; if (t0) t0.value = v; rendre(); if (souci) toast(souci);
  const t = $('.comp textarea'); if (!t) return; t.focus(); t.setSelectionRange(v.length, v.length); if (a.envoi && v && !souci) envoyer().catch(() => { });
}
prisme.ecouter((t, d) => {
  if (t !== 'voix') return; const [q, v] = [d.t, d.d];
  if (q === 'telecharge') { S.voixPct = v; if (A?.etat === 'telecharge') { A.pct = v; const e = $('.onde span'); if (e) e.textContent = ditDictee(); } else if (S.vue === 'set' && S.sec === 'voix') { const e = $('[data-pct]'); if (e) e.textContent = v + ' %'; } }
  if (q === 'etat') { S.voix = v; if (S.vue === 'set' && S.sec === 'voix') rendre(); } if (!A) return;
  if (q === 'pret' && A.etat === 'ouvre') { A.micro = v; A.depuis = Date.now(); passer('ecoute'); }
  if (q === 'niveau' && A.etat === 'ecoute') { A.niv.push(v); $('.pipo.perche')?.style.setProperty('--n', v.toFixed(2)); if (A.niv.length > 600) A.niv.splice(0, 200); A.dernier = performance.now(); A.fort = Math.max(A.fort, v); if (A.note && A.fort >= .015) passer('ecoute'); else if (!A.note && A.fort < .015 && Date.now() - A.depuis > 6000) passer('ecoute', `Je n’entends rien sur « ${A.micro} ». Change de micro dans Réglages, Dictée.`); }
  if (q === 'bout') A.bouts.push(v); if (q === 'texte') poser(v); if (q === 'rien' && A.envoi && $('.comp textarea')?.value.trim()) poser(''); else if (q === 'rien') lacher('Je n’ai rien entendu. Rapproche-toi du micro et réessaie.'); if (q === 'erreur') A.bouts.length ? poser(A.bouts.join(' '), v) : lacher(v, true);
});
const micros = () => navigator.mediaDevices.enumerateDevices().then(l => { S.micros = l.filter(d => d.kind === 'audioinput' && !['default', 'communications'].includes(d.deviceId)).map(d => d.label).filter(Boolean); if (S.vue === 'set' && S.sec === 'voix') rendre(); }).catch(() => { S.micros = []; });
navigator.mediaDevices.ondevicechange = () => { S.micros = null; if (S.vue === 'set' && S.sec === 'voix') rendre(); };
SEC.voix = () => {
  if (!S.micros) { S.micros = []; micros(); }
  if (!S.voix) { faire('voixEtat').then(e => { S.voix = e; if (S.sec === 'voix') rendre(); }); return page('Dictée', '', ''); } const e = S.voix, prise = (pret, k) => pret ? '<span class="st ok">Prêt</span><button class="btn t" data-voixretirer>Retirer</button>' : e.telecharge ? (e.quoi?.includes(k) ? `<span data-pct>${S.voixPct || 0} %</span><button class="btn t" data-voixannuler>Annuler</button>` : '') : `<button class="btn t" data-voixprendre="${k}">Télécharger</button>`;
  return page('Dictée', 'Clique sur le micro de la barre de message et parle. Le carré rouge garde le texte pour que tu le relises, la flèche l’envoie.', rows([['Modèle d’écoute', `Gratuit, ${mo(aGpu && !e.pret ? e.rapide.octets : e.octets)}. Ta voix est transformée en texte sur ce PC et n’est jamais envoyée.`, prise(e.pret, aGpu && !e.pret ? 'rapide' : 'ecoute')], ...(aGpu && e.pret ? [['Écoute rapide', `${mo(e.rapide.octets)}, pour ta carte graphique : le texte arrive bien plus vite.`, e.rapide.pret ? '<span class="st ok">Prêt</span>' : prise(false, 'rapide')]] : []), ['Micro', 'Change-le si Prisme ne t’entend pas.', `<select data-r="voixMicro"><option value="">Celui de Windows</option>${S.micros.map(m => `<option value="${esc(m)}" ${R.voixMicro === m ? 'selected' : ''}>${esc(m)}`).join('')}</select>`]]));
};
Object.assign(D, { dicter, dictfin: () => finirDictee(false), dictenvoi: () => finirDictee(true), dictnon: () => lacher(), voixannuler: () => faire('voixAnnuler'), voixprendre: k => { S.voix = { ...S.voix, telecharge: true, quoi: [k] }; S.voixPct = 0; rendre(); return faire('voixTelecharger', k); }, voixretirer: async () => { if (await dialogue('Retirer le modèle d’écoute ?', 'Tu pourras le télécharger à nouveau.', 'Retirer')) { lacher(); S.voix = await faire('voixRetirer', 'ecoute'); rendre(); } } });
