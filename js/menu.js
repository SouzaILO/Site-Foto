// O submenu de Fotografia abre com o mouse ou o teclado e só fecha ao sair do menu, para os outros itens não pularem sob o mouse.
(() => {
  const menu = document.querySelector('.menu'), nav = menu.querySelector('nav'), foto = nav.querySelector('a');
  const abrir = () => nav.classList.add('sub-aberto'), fechar = () => nav.classList.remove('sub-aberto');
  foto.addEventListener('pointerenter', abrir);
  foto.addEventListener('focus', () => { if (foto.matches(':focus-visible')) abrir(); });
  menu.addEventListener('pointerleave', fechar);
  menu.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget) && !menu.matches(':hover')) fechar(); });
  menu.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
})();
