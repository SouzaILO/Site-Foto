// Usado pelas opções 1 a 4: foto e filme em tela cheia, menu que acompanha a rolagem.
(() => {
  const view = document.createElement('dialog');
  view.className = 'view';
  view.setAttribute('aria-label', 'Foto aberta');
  view.innerHTML = `<img alt="" />
    <div class="view__text"><p class="view__desc"></p><p class="view__info"></p></div>
    <div class="view__nav">
      <button type="button" data-ir="-1">Anterior</button>
      <button type="button" data-ir="1">Próxima</button>
      <button type="button" data-fechar>Fechar</button>
    </div>`;
  document.body.append(view);
  const grande = view.querySelector('img');
  const desc = view.querySelector('.view__desc');
  const info = view.querySelector('.view__info');
  let grupo = [], aberta = 0, player = null;

  // aceita link do Vimeo, do YouTube ou arquivo de vídeo
  const criarPlayer = (url, titulo) => {
    const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);
    const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+)|.*[?&]h=(\w+))?/);
    const el = document.createElement(yt || vm ? 'iframe' : 'video');
    if (yt || vm) {
      const h = vm && (vm[2] || vm[3]);
      el.src = yt
        ? `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0&playsinline=1`
        : `https://player.vimeo.com/video/${vm[1]}?autoplay=1&dnt=1&title=0&byline=0&portrait=0${h ? `&h=${h}` : ''}`;
      el.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
      el.allowFullscreen = true;
      el.referrerPolicy = 'strict-origin-when-cross-origin';
      el.title = titulo || 'Filme';
    } else {
      el.src = url;
      el.controls = el.autoplay = el.playsInline = true;
    }
    el.className = 'view__video';
    return el;
  };
  const tirarPlayer = () => { player?.remove(); player = null; };

  // Base e Criativas: a foto aberta é o arquivo original. A próxima já vai carregando (menos no celular)
  let proxima = null;
  const adiantar = () => {
    const item = grupo[(aberta + 1) % grupo.length];
    if (item?.dataset.cheia && !item.dataset.video && innerWidth > 760 && !navigator.connection?.saveData) { proxima = new Image(); proxima.src = item.dataset.cheia; }
  };
  const mostrar = n => {
    aberta = (n + grupo.length) % grupo.length;
    const item = grupo[aberta], foto = item.querySelector('img');
    // a foto da grade aparece na hora, atrás, enquanto o arquivo maior carrega
    grande.removeAttribute('srcset');
    grande.removeAttribute('src');
    grande.style.background = `url("${foto.currentSrc || foto.src}") center / contain no-repeat`;
    const cheia = item.dataset.cheia;
    if (proxima && !proxima.complete && proxima.getAttribute('src') !== cheia) proxima.src = ''; // a que não vai ser vista não disputa a conexão
    // enquanto o original chega, aparece a cópia de 3600 px
    if (cheia) grande.style.background = [foto.getAttribute('src'), foto.currentSrc].filter(Boolean).map(u => `url("${u}") center / contain no-repeat`).join(', ');
    grande.sizes = '(max-width: 760px) 200vw, 3000px'; // no computador, sempre o arquivo maior
    if (foto.srcset && !cheia) grande.srcset = foto.srcset;
    grande.onload = cheia ? adiantar : null;
    grande.src = cheia || foto.getAttribute('src');
    grande.alt = foto.alt;
    desc.textContent = item.dataset.desc || item.querySelector('span')?.textContent || '';
    info.textContent = item.dataset.info || '';
    tirarPlayer();
    grande.hidden = !!item.dataset.video;
    if (item.dataset.video) {
      player = criarPlayer(item.dataset.video, item.dataset.desc);
      grande.after(player);
    }
  };

  const ligar = seletor => {
    const itens = [...document.querySelectorAll(seletor)];
    itens.forEach(item => item.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      grupo = itens.filter(x => !x.closest('[hidden]')); // respeita o filtro
      // a foto da abertura abre no meio das outras do mesmo tema
      if (item.closest('.capa__foto')) {
        const src = item.querySelector('img').getAttribute('src');
        const par = [...document.querySelectorAll('[data-grupo]')].find(x => x !== item && x.querySelector('img').getAttribute('src') === src);
        if (par) { grupo = [...document.querySelectorAll(`[data-grupo="${par.dataset.grupo}"]`)]; return mostrar(grupo.indexOf(par)), view.showModal(); }
      }
      mostrar(grupo.indexOf(item));
      view.showModal();
    }));
  };
  [...new Set([...document.querySelectorAll('[data-grupo]')].map(b => b.dataset.grupo))].forEach(g => ligar(`[data-grupo="${g}"]`));

  view.addEventListener('click', e => {
    if (e.target.dataset.ir) mostrar(aberta + Number(e.target.dataset.ir));
    else if ('fechar' in e.target.dataset) view.close();
    // metade esquerda da tela volta, metade direita avança; no filme, o clique é do player
    else if (e.target === grande || (e.target === view && !player)) mostrar(aberta + (e.clientX < innerWidth / 2 ? -1 : 1));
  });
  view.addEventListener('mousemove', e => {
    const passa = e.target === grande || (e.target === view && !player);
    view.style.cursor = passa ? (e.clientX < innerWidth / 2 ? 'w-resize' : 'e-resize') : '';
  });
  view.addEventListener('close', tirarPlayer);
  view.addEventListener('keydown', e => {
    if (e.target.tagName === 'VIDEO') return; // no vídeo, as setas avançam e voltam o filme
    if (e.key === 'ArrowRight') mostrar(aberta + 1);
    if (e.key === 'ArrowLeft') mostrar(aberta - 1);
  });
})();

(() => {
  const links = [...document.querySelectorAll('.menu nav a')].filter(a => !a.dataset.filtro && !a.dataset.zona && a.pathname === location.pathname && a.hash && document.querySelector(a.hash));
  if (!links.length) return;
  const secoes = links.map(a => document.querySelector(a.hash));
  const marcar = () => {
    let atual = -1;
    secoes.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.2) atual = i; });
    if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) atual = secoes.length - 1;
    links.forEach((a, i) => a.classList.toggle('is-on', i === atual));
  };
  addEventListener('scroll', marcar, { passive: true });
  marcar();
})();

// o nome pequeno do menu só aparece depois que o nome grande sai da tela
(() => {
  const nome = document.querySelector('.capa h1');
  if (nome) new IntersectionObserver(([e]) => document.body.classList.toggle('na-capa', e.isIntersecting)).observe(nome);
})();

// modo claro e escuro
(() => {
  const raiz = document.documentElement, botao = document.querySelector('.modo');
  if (!botao) return;
  const rotulo = () => {
    const claro = raiz.dataset.modo === 'claro';
    if (botao.matches('.chave')) return botao.setAttribute('aria-checked', claro);
    botao.textContent = claro ? 'Escuro' : 'Claro';
    botao.setAttribute('aria-label', claro ? 'Mudar para fundo preto' : 'Mudar para fundo branco');
  };
  botao.addEventListener('click', () => {
    if (raiz.dataset.modo === 'claro') delete raiz.dataset.modo; else raiz.dataset.modo = 'claro';
    try { localStorage.setItem('modo', raiz.dataset.modo || 'escuro'); } catch {}
    rotulo();
  });
  rotulo();
})();
