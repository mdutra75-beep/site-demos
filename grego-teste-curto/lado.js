/* Celular: seções alternadas. Nas marcadas com data-lado, o título fica parado e os cartões
   passam para o lado conforme a página rola para baixo. As demais seguem na vertical. */
(() => {
  const secoes = [...document.querySelectorAll('section[data-lado]')];
  if (!secoes.length) return;
  const raiz = document.documentElement;
  const tela = matchMedia('(max-width: 800px) and (min-height: 540px)');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const RITMO = .7;  // quanto de rolagem para cada 1px que os cartões andam
  const PAUSA = 50;  // respiro no começo e no fim de cada seção
  let ligado = false;

  const itens = secoes.map(sec => {
    const fixo = sec.querySelector(':scope > div');
    const vitrine = document.createElement('div'), trilho = document.createElement('div'), barra = document.createElement('div');
    vitrine.className = 'lado-vitrine'; trilho.className = 'lado-trilho'; barra.className = 'lado-barra';
    barra.setAttribute('aria-hidden', 'true'); barra.innerHTML = '<span><i></i><b>🐾</b></span>';
    [...fixo.children].filter(el => !el.matches('.cabeca') && !el.querySelector(':scope > .cabeca')).forEach(el => trilho.appendChild(el));
    vitrine.appendChild(trilho); fixo.append(vitrine, barra); fixo.classList.add('lado-fixo');
    return { sec, fixo, vitrine, trilho, barra, dist: 0, curso: 1 };
  });

  const pinta = () => {
    if (!ligado) return;
    itens.forEach(o => {
      const r = o.sec.getBoundingClientRect();
      if (r.top > innerHeight * 1.2 || r.bottom < -innerHeight * .2) return;
      const p = Math.min(1, Math.max(0, (-r.top - PAUSA) / Math.max(1, o.curso - 2 * PAUSA)));
      const chegada = Math.min(1, Math.max(0, r.top / innerHeight)) * 70;
      o.trilho.style.transform = `translate3d(${chegada - p * o.dist}px,0,0)`;
      o.barra.style.setProperty('--p', p);
    });
  };

  const mede = () => {
    if (!ligado) return false;
    let mudou = false;
    itens.forEach(o => {
      o.dist = Math.max(0, o.trilho.offsetWidth - o.vitrine.clientWidth);
      o.curso = Math.round(o.dist * RITMO) + 2 * PAUSA;
      const altura = o.fixo.offsetHeight + o.curso + 'px';
      if (o.sec.style.height !== altura) { o.sec.style.height = altura; mudou = true; }
    });
    pinta();
    return mudou;
  };
  const refaz = () => { if (mede()) window.ScrollTrigger?.refresh(); };

  const liga = () => {
    ligado = tela.matches && !calmo.matches;
    raiz.classList.toggle('lado-on', ligado);
    if (!ligado) itens.forEach(o => { o.sec.style.height = ''; o.trilho.style.transform = ''; });
    mede();
  };

  itens.forEach(o => {
    // arrastar o dedo para o lado também anda
    let x = 0, y = 0, deLado = null;
    o.vitrine.addEventListener('touchstart', e => { x = e.touches[0].clientX; y = e.touches[0].clientY; deLado = null; }, { passive: true });
    o.vitrine.addEventListener('touchmove', e => {
      if (!ligado) return;
      const dx = e.touches[0].clientX - x, dy = e.touches[0].clientY - y;
      if (deLado === null && Math.abs(dx) + Math.abs(dy) > 8) deLado = Math.abs(dx) > Math.abs(dy);
      if (deLado) { x += dx; y += dy; scrollBy({ top: -dx * RITMO, behavior: 'instant' }); }
    }, { passive: true });
    // teclado: traz para a tela o cartão focado
    o.trilho.addEventListener('focusin', e => {
      if (!ligado || !o.dist || !e.target.matches(':focus-visible')) return;
      const el = e.target.closest('article, .retrato') || e.target;
      const andar = Math.min(o.dist, Math.max(0, el.getBoundingClientRect().left - o.trilho.getBoundingClientRect().left - 20));
      scrollTo({ top: o.sec.getBoundingClientRect().top + scrollY + PAUSA + andar / o.dist * (o.curso - 2 * PAUSA), behavior: 'instant' });
    });
    // imagens ao lado carregam antes de aparecer
    new IntersectionObserver(([e], ob) => {
      if (!e.isIntersecting) return;
      o.sec.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'); ob.disconnect();
    }, { rootMargin: '120% 0px' }).observe(o.sec);
  });
  const visto = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('visto'); }), { threshold: .5 });
  document.querySelectorAll('[data-lado] .regra').forEach(r => visto.observe(r));

  liga();
  addEventListener('scroll', pinta, { passive: true });
  addEventListener('resize', refaz);
  tela.addEventListener('change', () => { liga(); window.ScrollTrigger?.refresh(); });
  addEventListener('load', refaz);
  document.fonts?.ready.then(refaz);
})();
