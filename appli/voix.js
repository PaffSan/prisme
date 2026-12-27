/* ---------- mode vocal : tu parles, l'IA répond à voix haute ---------- */
Object.assign(P, { micro: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21', muet: 'M9 9v2a3 3 0 0 0 5 2.200M15 10V6a3 3 0 0 0-5.800-1M5.500 11a6.500 6.500 0 0 0 10.500 5.100M18.500 11a6.500 6.500 0 0 1-.6 2.700M12 17.500V21M4 4l16 16', appel: 'M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4' });
const parleur = window.speechSynthesis;
const voixFr = () => parleur.getVoices().filter(v => v.localService && /^fr/i.test(v.lang)), voixChoisie = () => { const l = voixFr(); return l.find(v => v.name === R.voixNom) || l.find(v => /julie/i.test(v.name)) || l[0]; };
const nomVoix = v => v.name.replace(/^Microsoft /, '').replace(/ (Desktop|- ).*$/, '');
parleur.onvoiceschanged = () => { if (S.vue === 'set' && S.sec === 'voix') rendre(); };
const mo = o => Math.round(o / 1e6) + ' Mo';
const DIT = { telecharge: ['Téléchargement de l’écoute', 'Une seule fois. Tu peux annuler quand tu veux.'], ouvre: ['Je prépare l’écoute', 'Quelques secondes.'], ecoute: ['Je t’écoute', 'Parle, puis arrête-toi une seconde.'], entend: ['Je t’écoute', 'Continue, je note.'], ecrit: ['J’écris ce que tu as dit', ''], reflechit: ['Réfléchit', 'Échap pour arrêter.'], accord: ['Attend ton accord', 'Réponds sur l’écran.'], parle: ['Te répond', 'Échap pour lui couper la parole.'], muet: ['Micro coupé', 'Rallume-le pour parler.'] };
const etatAppel = () => { const [t, d] = DIT[A.etat]; return `<b>${['reflechit', 'accord', 'parle'].includes(A.etat) ? N[S.ia] + ' ' + (A.etat === 'accord' ? 'attend ton accord' : t.toLowerCase()) : t}${A.etat === 'telecharge' ? `, ${A.pct || 0} %` : ''}</b><small>${d}</small>`; };
const boutonsAppel = () => (['reflechit', 'parle'].includes(A.etat) ? `<button class="btn" data-couper>${I('stop')}Couper</button>` : ['ecoute', 'entend', 'muet'].includes(A.etat) ? `<button class="btn r" data-muet aria-pressed="${A.etat === 'muet'}" aria-label="${A.etat === 'muet' ? 'Rallumer le micro' : 'Couper le micro'}" title="${A.etat === 'muet' ? 'Rallumer le micro' : 'Couper le micro'}">${I(A.etat === 'muet' ? 'muet' : 'micro')}</button>` : '') + `<button class="btn rouge" data-raccrocher>${A.etat === 'telecharge' ? 'Annuler' : 'Raccrocher'}</button>`;
const barreAppel = () => `<div class="comp glass appel" data-lens data-etat="${A.etat}"><span class="orbe">${ai(S.ia, 'l')}</span><div class="dit" role="status">${etatAppel()}</div><div class="cmd">${boutonsAppel()}</div></div>`;
function passer(e) { if (!A || A.etat === e) return; A.etat = e; const b = $('.appel'); if (!b) return; b.dataset.etat = e; $('.dit', b).innerHTML = etatAppel(); $('.cmd', b).innerHTML = boutonsAppel(); if (e !== 'ecoute' && e !== 'entend') b.style.setProperty('--n', 0); }
const ecouter = () => { if (!A) return; if (A.muet) return passer('muet'); faire('voixOrdre', 'ecouter').catch(() => { }); passer('ecoute'); };
function raccrocher(dire) { if (!A) return; const t = A.etat === 'telecharge'; clearTimeout(A.t); A = null; parleur.cancel(); prisme.faire(t ? 'voixAnnuler' : 'voixFermer'); if (dire) toast(dire); rendre(); }
async function appeler() {
  if (A) return; const e = await faire('voixEtat'), a = { etat: e.pret ? 'ouvre' : 'telecharge', conv: S.vue === 'chat' ? S.conv.id : null, lu: 0, file: 0, vus: new Set(), pct: 0 };
  if (!e.pret && !e.telecharge && !await dialogue('Télécharger l’écoute ?', `Un modèle gratuit de ${mo(e.octets)}, à prendre une seule fois. Ta voix est comprise sur ce PC : elle n’est jamais envoyée. Seul le texte part vers l’IA que tu as choisie.`, 'Télécharger')) return;
  if (A) return; A = a; rendre();
  try { if (!e.pret) { const r = await faire('voixTelecharger'); if (A !== a) return; if (!r.pret) return raccrocher(); passer('ouvre'); } await faire('voixOuvrir'); if (!voixFr().length) toast('Windows n’a pas de voix française. Les réponses seront seulement écrites.'); } catch { if (A === a) raccrocher(); }
}
/* ce que l'IA écrit, transformé en phrases à lire */
function propre(t) { return t.split('\n').filter(l => !/^\s*\|/.test(l) && !/^\s*([-*_]\s*){3,}$/.test(l)).join('\n').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/https?:\/\/\S+/g, 'un lien').replace(/^\s*(#{1,6}|[-*•>]|\d+\.)\s+/gm, '').replace(/[*`~]|__/g, '').replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim(); }
function decouper(t, fini) { // [phrases, caractères lus] ; attend la fin d'une phrase ou d'un bloc de code
  const l = []; let i = 0; for (;;) {
    const r = t.slice(i), code = r.match(/^\s*```/); if (code) { const f = r.indexOf('\n```', code[0].length); if (f < 0) { if (fini) { l.push('Le code est à l’écran.'); i = t.length; } break; } l.push('Le code est à l’écran.'); i += f + 4; continue; }
    const m = r.match(/^\s*[^\n]*?(?:[.!?…]+[»")*]*(?=\s)|\n)/); let n = m ? m[0].length : fini ? r.length : 0; if (!n) break; const c = r.slice(0, n).indexOf('```'); if (c > 0) n = c; const p = propre(r.slice(0, n)); if (/[\p{L}\p{N}]/u.test(p)) l.push(p); i += n;
  } return [l, i];
}
function lireHaut(t, libre) {
  const v = voixChoisie(); if (!v) return; const u = new SpeechSynthesisUtterance(t), a = A; u.voice = v; u.lang = v.lang; u.rate = +R.voixVitesse || 1; if (libre) { parleur.cancel(); lireHaut.u = u; return parleur.speak(u); }
  a.file++; (a.u ??= new Set()).add(u); u.onstart = () => { if (A === a && a.etat !== 'accord') passer('parle'); }; u.onend = u.onerror = () => { if (a.u.delete(u)) a.file--; if (A === a) suite(); }; parleur.speak(u);
}
const messageA = () => S.conv?.id === A.conv ? S.conv.messages.findLast(m => m.role === 'ia') : null;
function avancer() { // appelé à chaque nouveau morceau de réponse
  if (!A?.msg) return; const m = messageA(); if (!m || m.id !== A.msg || A.coupe) return; const fini = m.etat !== 'cours', t = m.blocs.filter(b => b.t === 'texte' && b.x.trim()).map(b => b.x).join('\n\n'), [l, n] = decouper(t.slice(A.lu), fini); A.lu += n; l.forEach(p => lireHaut(p));
  const at = m.blocs.find(b => b.etat === 'attente'); if (at && !A.vus.has(at.id)) { A.vus.add(at.id); lireHaut(at.t === 'question' ? 'J’ai une question, elle est à l’écran.' : 'J’ai besoin de ton accord, regarde l’écran.'); }
  if (fini && m.etat === 'erreur' && !A.rate) { A.rate = true; lireHaut('Je n’ai pas pu répondre. La raison est à l’écran.'); } suite();
}
function suite() { // qui a la parole ?
  if (!A?.msg) return; const m = messageA(); if (!m) return; const at = m.blocs.some(b => b.etat === 'attente');
  if (at) return passer('accord'); if (A.file > 0) return passer('parle'); if (m.etat === 'cours') return passer('reflechit'); A.msg = null; clearTimeout(A.t); A.t = setTimeout(ecouter, 250); // laisse la voix s'éteindre avant de rouvrir le micro
}
function couper() { if (!A) return; A.coupe = true; parleur.cancel(); const m = messageA(); if (m?.etat === 'cours') faire('arreter', A.conv).catch(() => { }); A.file = 0; A.u?.clear(); A.msg = null; clearTimeout(A.t); A.t = setTimeout(ecouter, 250); }
async function direA(texte) { // ta phrase devient un message
  const a = A; passer('reflechit'); try {
    if (cours()) { passer('reflechit'); return ecouter(); }
    const c = await faire('envoyer', { id: a.conv, texte, ia: S.ia, duo: false, mode: S.mode, modele: R.modeles[S.ia], effort: 'low', fichiers: S.joints, projet: S.projet, oral: true });
    S.joints = []; if (A !== a) return; const neuf = a.conv !== c.id; a.conv = c.id; a.msg = c.messages.at(-1).id; a.lu = 0; a.coupe = a.rate = false; S.conv = c; S.vue = 'chat'; if (neuf) { S.fichiers = {}; faire('git', c.id).then(g => { S.depot = g.depot; }).catch(() => { }); } rendre(true); avancer();
  } catch { if (A === a) ecouter(); }
}
prisme.ecouter((t, d) => {
  if (t === 'message' && A && d.conv === A.conv) return avancer();
  if (t !== 'voix') return; const [q, v] = [d.t, d.d];
  if (q === 'telecharge') { S.voixPct = v; if (A?.etat === 'telecharge') { A.pct = v; const e = $('.appel .dit'); if (e) e.innerHTML = etatAppel(); } else if (S.vue === 'set' && S.sec === 'voix') { const e = $('[data-pct]'); if (e) e.textContent = v + ' %'; } }
  if (q === 'etat') { S.voix = v; if (S.vue === 'set' && S.sec === 'voix') rendre(); } if (!A) return;
  if (q === 'pret') ecouter(); if (q === 'niveau') $('.appel')?.style.setProperty('--n', v.toFixed(2));
  if (q === 'parole' && A.etat === 'ecoute') passer('entend'); if (q === 'ecrit') passer('ecrit'); if (q === 'rien') passer('ecoute'); if (q === 'texte' && A.etat === 'ecrit') direA(v); if (q === 'erreur') raccrocher(v);
});
SEC.voix = () => {
  if (!S.voix) { faire('voixEtat').then(e => { S.voix = e; if (S.sec === 'voix') rendre(); }); return page('Voix', '', ''); } const e = S.voix, l = voixFr(), v = voixChoisie();
  return page('Voix', 'Parle à ton IA avec le bouton d’appel, à côté du bouton envoyer.', '<h2>Écoute</h2>' + rows([['Modèle d’écoute', `Gratuit, ${mo(e.octets)}. Ta voix est comprise sur ce PC et n’est jamais envoyée. Seul le texte part vers l’IA choisie.`, e.telecharge ? `<span data-pct>${S.voixPct || 0} %</span><button class="btn t" data-voixannuler>Annuler</button>` : e.pret ? '<span class="st ok">Prêt</span><button class="btn t" data-voixretirer>Retirer</button>' : '<button class="btn t" data-voixprendre>Télécharger</button>']]) + '<h2>Réponse</h2>' + rows(l.length ? [['Voix', 'Les voix françaises de Windows.', `<select data-r="voixNom">${l.map(x => `<option value="${esc(x.name)}" ${x === v ? 'selected' : ''}>${esc(nomVoix(x))}`).join('')}</select><button class="btn t" data-voixtest>Écouter</button>`], ['Vitesse', '', sel('voixVitesse', { '0.85': 'Lente', 1: 'Normale', '1.2': 'Rapide', '1.45': 'Très rapide' })]] : [['Aucune voix française', 'Ajoute-la dans Windows : Paramètres, Heure et langue, Voix.', '']]));
};
Object.assign(D, { appel: appeler, raccrocher: () => raccrocher(), couper, muet: () => { A.muet = !A.muet; if (A.muet) { faire('voixOrdre', 'pause'); passer('muet'); } else ecouter(); }, voixtest: () => lireHaut('Salut, c’est moi qui te répondrai pendant les appels.', true), voixannuler: () => faire('voixAnnuler'), voixprendre: () => { S.voix = { ...S.voix, telecharge: true }; S.voixPct = 0; rendre(); return faire('voixTelecharger'); }, voixretirer: async () => { if (await dialogue('Retirer le modèle d’écoute ?', 'Tu pourras le télécharger à nouveau.', 'Retirer')) { raccrocher(); S.voix = await faire('voixRetirer'); rendre(); } } });
