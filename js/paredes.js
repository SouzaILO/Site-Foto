// Fotos inteiras em linhas completas. Cada parte (.tela) cabe numa tela; com muitas fotos, passa a rolar.
(() => {
  const partes = [...document.querySelectorAll('.tela')].filter(t => t.querySelector('.parede')), vao = 4;
  const soma = l => l.reduce((a, b) => a + b, 0);
  // divide as proporções em n linhas parecidas
  const dividir = (r, n) => {
    const media = soma(r) / n, linhas = Array.from({ length: n }, () => []);
    let s = 0;
    r.forEach(x => { linhas[Math.min(n - 1, Math.floor((s + x / 2) / media))].push(x); s += x; });
    return linhas.filter(l => l.length);
  };
  const altura = (linhas, W) => soma(linhas.map(l => (W - vao * (l.length - 1)) / soma(l))) + vao * (linhas.length - 1);

  const arrumar = parte => {
    const paredes = [...parte.querySelectorAll('.parede')].filter(p => p.offsetParent);
    if (!paredes.length) return;
    const W = paredes[0].parentElement.clientWidth - (paredes[0].parentElement === parte ? parseFloat(getComputedStyle(parte).paddingLeft) + parseFloat(getComputedStyle(parte).paddingRight) : 0);
    // na tela inicial entram as fotos que enchem a tela; as outras ficam em Ver todas
    const escolhe = paredes.map(p => !('rola' in parte.dataset) && !!p.closest('.tema, .exibicao'));
    if (innerWidth <= 760) paredes.forEach((p, i) => { if (escolhe[i]) [...p.children].forEach((f, k) => { f.hidden = k >= (p.closest('.exibicao') ? 10 : 8); }); });
    const prop = paredes.map((p, i) => [...p.children].filter(f => innerWidth > 760 || !f.hidden).map(f => +f.style.getPropertyValue('--r')));
    const minimo = r => innerWidth > 760 && 'rola' in parte.dataset && paredes.length === 1 && r.length > 4 ? 2 : 1; // um tema com poucas fotos: duas linhas, sem sobra embaixo
    const linhasPara = (r, alvo) => Math.min(r.length, Math.max(minimo(r), Math.round(soma(r) * alvo / W)));
    const montar = alvo => prop.map(r => dividir(r, linhasPara(r, alvo)));
    let escolha = montar(innerWidth <= 760 ? 190 : paredes.length === 1 ? 430 : 320), escala = 1;
    if (innerWidth > 760 && !('rola' in parte.dataset)) {
      // espaço que sobra na tela depois dos títulos
      const usado = soma(paredes.map(p => p.offsetHeight)), est = getComputedStyle(parte);
      const conteudo = parte.lastElementChild.getBoundingClientRect().bottom - parte.getBoundingClientRect().top + parseFloat(est.paddingBottom);
      const livre = innerHeight - (conteudo - usado);
      let melhor = 0;
      const modos = prop.map((r, i) => {
        const cortes = escolhe[i] && r.length > 4 ? Array.from({ length: r.length - 3 }, (_, k) => r.slice(0, k + 4)) : [r];
        return cortes.flatMap(c => [...new Set(Array.from({ length: 37 }, (_, k) => linhasPara(c, 180 + k * 20)))].map(n => dividir(c, n)));
      });
      const combinar = i => i === modos.length ? [[]] : modos[i].flatMap(m => combinar(i + 1).map(resto => [m, ...resto]));
      combinar(0).forEach(m => {
        const h = soma(m.map(l => altura(l, W))), e = Math.min(1, livre / h);
        const cada = m.flat().map(l => (W - vao * (l.length - 1)) / soma(l) * e), min = Math.min(...cada), max = Math.max(...cada);
        const nota = h * e * W * e * e * Math.sqrt(min / max) * Math.pow(soma(m.map(l => l.flat().length)), 0.2); // ocupa a tela com fotos de tamanho parecido
        if (min >= 180 && nota > melhor) { melhor = nota; escolha = m; escala = e; }
      });
    }
    paredes.forEach((p, i) => {
      const fotos = [...p.children], largura = Math.floor(W * escala);
      p.style.width = largura + 'px';
      let k = 0;
      const mostra = escolha[i].flat().length;
      fotos.forEach((f, n) => { f.hidden = n >= mostra; });
      escolha[i].forEach(l => {
        const h = (largura - vao * (l.length - 1) - 0.5) / soma(l);
        l.forEach(r => {
          const f = fotos[k++], px = Math.ceil(r * h * 1.4) + 'px';
          f.style.width = r * h + 'px';
          f.querySelectorAll('img').forEach(i => { i.sizes = px; }); // com folga, para nunca vir menor que o espaço
        });
      });
    });
  };
  const tudo = () => partes.forEach(arrumar);

  // o submenu escolhe o tema pelo endereço: fotografia.html#editorial, fotografia.html#retrato
  const titulo = document.querySelector('.na-fotografia h1'), temas = [...document.querySelectorAll('.tema')];
  const verTema = () => {
    const tema = temas.find(t => '#' + t.dataset.tema.toLowerCase() === location.hash);
    temas.forEach(t => { t.hidden = !!tema && t !== tema; t.querySelector('.tema__topo').hidden = !!tema; });
    titulo.textContent = tema ? tema.querySelector('h3').textContent : 'Fotografia';
    document.querySelectorAll('.menu nav a[href^="fotografia.html"]').forEach(a => {
      const on = a.hash === (tema ? location.hash : '');
      a.classList.toggle('is-on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  };
  if (titulo) { verTema(); addEventListener('hashchange', () => { verTema(); scrollTo({ top: 0, behavior: 'instant' }); tudo(); }); }

  // ao chegar por um link (#sobre), encaixa de novo depois que as fotos se arrumam
  let mexeu = false;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(t => addEventListener(t, () => { mexeu = true; }, { passive: true, once: true }));
  const encaixar = () => { const alvo = !mexeu && location.hash.length > 1 && document.querySelector(location.hash); if (alvo) alvo.scrollIntoView({ behavior: 'instant' }); };
  tudo(); encaixar();
  document.fonts?.ready.then(() => { tudo(); encaixar(); });
  addEventListener('load', encaixar);
  let w = innerWidth, h = innerHeight;
  addEventListener('resize', () => { if (innerWidth === w && (innerWidth <= 760 || innerHeight === h)) return; w = innerWidth; h = innerHeight; tudo(); });
})();
