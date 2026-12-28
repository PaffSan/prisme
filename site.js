/* Clair ou sombre : le choix posé dans <head> est gardé d'une page à l'autre, et suivi par la démonstration */
const H = document.documentElement, bt = document.getElementById('look'), cadre = document.querySelector('.vraie iframe');
const dire = m => cadre?.contentWindow?.postMessage(m, '*');
const look = s => { H.dataset.look = s ? 'sombre' : 'clair'; bt.textContent = s ? 'Clair' : 'Sombre'; bt.setAttribute('aria-label', s ? 'Passer en clair' : 'Passer en sombre'); dire({ sombre: s }); };
look(H.dataset.look === 'sombre');
bt.onclick = () => { look(H.dataset.look !== 'sombre'); try { localStorage.setItem('look', H.dataset.look); } catch {} };
addEventListener('message', e => { if (e.data === 'pret') dire({ sombre: H.dataset.look === 'sombre' }); });
if (cadre) new ResizeObserver(([x]) => { cadre.style.transform = `scale(${x.contentRect.width / 1240})`; }).observe(cadre.parentElement);

document.querySelectorAll('[data-pipo]').forEach(e => { e.innerHTML = pipo(e.dataset.pipo); });
const bas = document.querySelector('.end .pipo');
if (bas) new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { o.disconnect(); bas.dataset.h = 'coucou'; } }, { threshold: .9 }).observe(bas);

/* Les onglets de l'accueil */
const app = document.getElementById('app');
if (app) {
  const l = (n, k, t) => `<div class="li ${k === '-' ? 'm' : k === '+' ? 'p' : ''}"><i>${n}</i><b>${k}</b><span>${t}</span></div>`;
  const f = (nom, a, r) => `<div class="fi">${nom}<span><span class="vf">+${a}</span> <span class="rf">-${r}</span></span></div>`;
  const C = '<h3 class="cl">Claude</h3>', G = '<h3 class="gp">ChatGPT</h3>', q = t => `<p class="q">${t}</p>`;
  const V = [
    [q('Le menu prend trop de place sur téléphone. Tu peux le replier ?') + C + '<p>C’est fait. Sous 700 pixels, il se replie derrière un bouton.</p>' + q('Vérifie son travail.') + G + '<p>Le repli de Claude est bon. Il manquait la fermeture au clavier, je l’ai ajoutée.</p>',
      f('menu.js', 3, 1) + l(12, '', "const menu = $('.menu')") + l(13, '-', 'menu.hidden = false') + l(13, '+', 'menu.hidden = largeur &lt; 700') + l(14, '+', 'bouton.onclick = basculer') + l(15, '+', "quandTouche('Échap', fermer)") + l(16, '', '')],
    [q('Passe le bouton d’achat en vert.') + C + '<p>Voilà la modification. Je l’écris dans le fichier ?</p>',
      f('style.css', 2, 2) + l(40, '', '.acheter {') + l(41, '-', '&nbsp;&nbsp;background: #888;') + l(42, '-', '&nbsp;&nbsp;color: #ddd;') + l(41, '+', '&nbsp;&nbsp;background: #0c6b31;') + l(42, '+', '&nbsp;&nbsp;color: #fff;') + l(43, '', '}') + '<div class="fin"><button class="b pt" data-ok>Accepter</button><button class="b pt vide" data-non>Refuser</button></div>'],
    [q('Une base de données ou un simple fichier pour mon petit site ?') + C + '<p>Un fichier. Tu as vingt recettes et une seule personne qui écrit.</p>' + G + '<p>D’accord, tant que tu restes seul. À deux, vous pouvez effacer le travail de l’autre.</p>',
      '<div class="ms"><h3>Leur conclusion</h3><p>Commence avec un fichier. Passe à une base de données le jour où quelqu’un d’autre écrit des recettes.</p></div>'],
    [q('Ajoute une page contact avec mon adresse et un plan.') + C + '<p>Je crée la page et j’ajoute le lien dans le menu.</p>',
      '<div class="ms"><h3>Tu parles, Prisme écrit</h3><p>Ta voix devient du texte sur ton PC. Elle n’est jamais envoyée. Relis, corrige si besoin, puis envoie.</p></div>']];
  const T = [...document.querySelectorAll('[role=tab]')];
  const va = i => { T.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; }); app.setAttribute('aria-labelledby', T[i].id); app.innerHTML = `<div class="ms">${V[i][0]}</div><div class="di">${V[i][1]}</div>`; };
  T.forEach((t, i) => { t.onclick = () => va(i); t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + T.length) % T.length; va(n); T[n].focus(); } }; });
  va(0);
  app.onclick = e => {
    const oui = e.target.closest('[data-ok]'), non = e.target.closest('[data-non]'); if (!oui && !non) return;
    const d = app.querySelector('.di'), fin = d.querySelector('.fin');
    if (oui) d.classList.add('ok'); else { d.querySelectorAll('.p').forEach(x => x.remove()); d.querySelectorAll('.m').forEach(x => { x.className = 'li'; x.children[1].textContent = ''; }); }
    fin.tabIndex = -1; fin.textContent = oui ? 'Écrit dans style.css.' : 'Refusé. Le fichier n’a pas changé.'; fin.focus();
  };
}
