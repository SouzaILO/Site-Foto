// Contador de visitas (Google Analytics). Só começa depois que a pessoa aceita; sem resposta ou com "Recusar", nada do Google é carregado.
(() => {
  const ID = 'G-1MCF6VB2Z7', NO_AR = location.hostname === 'iagolsouza.com.br';
  let guardado = null;
  try { guardado = localStorage.getItem('visitas'); } catch {}
  const contar = () => {
    if (!NO_AR || window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.append(s);
  };
  // espera a página terminar, para o contador não disputar com as fotos
  const depois = f => document.readyState === 'complete' ? setTimeout(f, 300) : addEventListener('load', () => setTimeout(f, 300), { once: true });
  const parar = () => {
    window['ga-disable-' + ID] = true;
    for (const c of document.cookie.split('; ')) { const n = c.split('=')[0]; if (/^_ga/.test(n)) for (const d of ['', '; domain=.' + location.hostname]) document.cookie = n + '=; max-age=0; path=/' + d; }
  };
  let aviso = null;
  const perguntar = () => {
    if (aviso) return;
    aviso = document.createElement('section');
    aviso.className = 'aviso';
    aviso.setAttribute('aria-label', 'Cookies');
    aviso.innerHTML = '<p>Este site usa cookies do Google para contar as visitas.</p><div><button type="button" data-r="nao">Recusar</button><button type="button" data-r="sim">Aceitar</button></div>';
    aviso.addEventListener('click', e => {
      const r = e.target.dataset.r;
      if (!r) return;
      try { localStorage.setItem('visitas', r); } catch {}
      if (r === 'sim') { window['ga-disable-' + ID] = false; contar(); } else parar();
      aviso.remove(); aviso = null;
    });
    document.body.append(aviso);
  };
  if (guardado === 'sim') depois(contar); else if (guardado !== 'nao') depois(perguntar);
  // no rodapé, para mudar de ideia
  const rodape = document.querySelector('.rodape');
  if (rodape) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'cookies'; b.textContent = 'Cookies';
    b.addEventListener('click', perguntar);
    rodape.append(' · ', b);
  }
})();
