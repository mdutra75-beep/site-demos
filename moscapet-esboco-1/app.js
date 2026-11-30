(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const raiz = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D = window.DADOS;
  const zap = msg => `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(msg)}`;

  /* ---------- WhatsApp ---------- */
  $$('[data-zap]').forEach(a => { a.href = zap(a.dataset.zap); a.target = '_blank'; a.rel = 'noopener'; });

  /* ---------- Instagram: cartões das publicações ---------- */
  const endereco = p => `https://www.instagram.com/${p.tipo}/${p.codigo}/`;
  $('#insta').innerHTML = D.posts.map((p, i) => `
    <div class="car-item"><article class="post moldura" data-abre data-grupo="posts" data-post="${i}" data-titulo="${p.titulo}">
      <div class="post-tela" data-src="${endereco(p)}embed/"></div>
      <div class="post-pe"><b>${p.titulo}</b><button type="button" class="mais">Abrir <span aria-hidden="true">→</span></button></div>
      <span class="cobre" aria-hidden="true"></span>
    </article></div>`).join('');

  /* ---------- carrosséis ---------- */
  $$('.car').forEach(car => {
    const itens = $$('.car-item', car), n = itens.length;
    let atual = 0, antes = [], visivel = false, parado = false, x0 = null, arrastou = false;
    const mostra = () => {
      const passo = itens[0].offsetWidth + (innerWidth < 640 ? 10 : 22);
      itens.forEach((el, i) => {
        let d = ((i - atual) % n + n) % n;
        if (d > n / 2) d -= n;
        el.classList.toggle('sem', antes[i] !== undefined && Math.abs(d - antes[i]) > 1.5);
        antes[i] = d;
        el.style.transform = `translateX(${d * passo}px) translateY(${Math.min(Math.abs(d), 3) * 9}px) scale(${1 - Math.min(Math.abs(d), 3) * .07}) rotate(${Math.max(-3, Math.min(3, d)) * 1.1}deg)`;
        el.style.zIndex = 10 - Math.abs(Math.round(d));
        el.classList.toggle('centro-car', d === 0);
        el.inert = Math.abs(d) > 2;
        const tela = $('.post-tela', el);
        if (tela && visivel && Math.abs(d) <= 3 && !tela.firstChild) {
          const f = document.createElement('iframe');
          f.src = tela.dataset.src; f.title = 'Publicação do Instagram'; f.loading = 'lazy'; f.tabIndex = -1; f.setAttribute('scrolling', 'no');
          tela.appendChild(f); ajusta(tela);
        }
      });
    };
    const ajusta = tela => { const f = tela.firstChild; if (!f) return; const k = tela.clientWidth / 326; f.style.transformOrigin = '0 0'; f.style.transform = `scale(${k})`; };
    const anda = k => { atual = ((atual + k) % n + n) % n; mostra(); };
    $('.ant', car).onclick = () => { anda(-1); parado = true; };
    $('.prox', car).onclick = () => { anda(1); parado = true; };
    car.addEventListener('pointerdown', e => { if (!e.target.closest('.seta')) { x0 = e.clientX; arrastou = false; } });
    addEventListener('pointerup', e => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 45) { arrastou = true; anda(dx < 0 ? 1 : -1); }
    });
    car.addEventListener('pointercancel', () => x0 = null);
    car.addEventListener('click', e => { if (arrastou) { e.stopPropagation(); e.preventDefault(); arrastou = false; } }, true);
    car.addEventListener('dragstart', e => e.preventDefault());
    car.addEventListener('pointerenter', () => parado = true);
    car.addEventListener('pointerleave', () => parado = false);
    car.addEventListener('focusin', () => parado = true);
    car.addEventListener('focusout', () => parado = false);
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) mostra(); }, { rootMargin: '250px' }).observe(car);
    if (!calmo) setInterval(() => { if (visivel && !parado && !document.hidden && !$('#janela').open) anda(1); }, +car.dataset.auto);
    addEventListener('resize', () => { mostra(); $$('.post-tela', car).forEach(ajusta); });
    mostra();
  });

  /* ---------- janela ---------- */
  const janela = $('#janela'), jFoto = $('.j-foto img', janela), jIlus = $('.j-foto .ilus', janela), jMinis = $('.j-minis', janela);
  const ILUS = D.ilus;
  let lista = [], pos = 0, lenis;
  const foto = (nome, alt) => { jFoto.src = `assets/${nome}.webp`; jFoto.alt = alt; jIlus.hidden = !ILUS.includes(nome); jFoto.classList.toggle('contida', nome.startsWith('dorm')); jFoto.style.animation = 'none'; void jFoto.offsetWidth; jFoto.style.animation = ''; };
  const encaixa = () => {
    const f = $('.j-foto iframe', janela); if (!f || janela.classList.contains('com-video')) return;
    const caixa = $('.j-foto', janela), w = caixa.clientWidth, h = caixa.clientHeight;
    const k = Math.min(w / 326, h / 470);
    f.style.cssText = `width:326px;height:${Math.round(h / k)}px;left:${(w - 326 * k) / 2}px;transform-origin:0 0;transform:scale(${k})`;
  };
  addEventListener('resize', () => { if (janela.open) encaixa(); });
  const preenche = () => {
    const c = lista[pos];
    const titulo = c.dataset.titulo || $('h3', c).textContent;
    const post = c.dataset.post !== undefined ? D.posts[+c.dataset.post] : null;
    $('#j-titulo').textContent = titulo;
    $('#j-tag').textContent = post ? D.insta : (c.dataset.tag || '');
    $('.j-foto iframe', janela)?.remove();
    jMinis.innerHTML = '';
    janela.classList.toggle('com-post', !!post);
    jFoto.hidden = !!post || !!c.dataset.video;
    if (c.dataset.video) {
      jIlus.hidden = true; janela.classList.add('com-video');
      const f = document.createElement('iframe');
      f.src = c.dataset.video; f.title = titulo; f.allow = 'autoplay; fullscreen; picture-in-picture';
      $('.j-foto', janela).appendChild(f);
      $('#j-texto').innerHTML = $('.det', c).innerHTML;
    } else janela.classList.remove('com-video');
    if (post) {
      jIlus.hidden = true;
      const f = document.createElement('iframe');
      f.src = endereco(post) + 'embed/'; f.title = titulo; f.setAttribute('scrolling', 'no');
      $('.j-foto', janela).appendChild(f);
      requestAnimationFrame(() => requestAnimationFrame(encaixa));
      $('#j-texto').innerHTML = `<p>${post.texto}</p><p><a href="${endereco(post)}" target="_blank" rel="noopener">Abrir no Instagram para curtir e comentar</a></p>`;
    } else if (!c.dataset.video) {
      const fotos = c.dataset.fotos.split(' ');
      foto(fotos[0], titulo);
      if (fotos.length > 1) fotos.forEach((nome, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.setAttribute('aria-pressed', !i); b.setAttribute('aria-label', 'Foto ' + (i + 1));
        b.innerHTML = `<img src="assets/${nome}.webp" alt="">`;
        b.onclick = () => { foto(nome, titulo); $$('button', jMinis).forEach(x => x.setAttribute('aria-pressed', x === b)); };
        jMinis.appendChild(b);
      });
      $('#j-texto').innerHTML = $('.det', c).innerHTML;
    }
    $('#j-zap').href = zap(`Olá! Vi no site "${titulo}" e quero saber mais.`);
    $('#j-zap').target = '_blank'; $('#j-zap').rel = 'noopener';
    $('.j-nav', janela).hidden = lista.length < 2;
    $('.j-corpo', janela).scrollTop = 0;
  };
  const abre = c => {
    lista = $$(`[data-abre][data-grupo="${c.dataset.grupo}"]`); pos = lista.indexOf(c);
    preenche(); janela.showModal(); raiz.classList.add('travado'); lenis?.stop();
  };
  const vira = k => { pos = (pos + k + lista.length) % lista.length; preenche(); const caixa = $('.j-caixa', janela); caixa.animate([{ transform: `translateX(${k * 36}px)`, opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }); };
  document.addEventListener('click', e => {
    if (e.target.closest('a,input,select,label,dialog')) return;
    const c = e.target.closest('[data-abre]');
    if (c) abre(c);
  });
  $('.j-fechar', janela).onclick = () => janela.close();
  $('.j-ant', janela).onclick = () => vira(-1);
  $('.j-prox', janela).onclick = () => vira(1);
  janela.addEventListener('click', e => { if (e.target === janela) janela.close(); });
  janela.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') vira(-1); if (e.key === 'ArrowRight') vira(1); });
  janela.addEventListener('close', () => { raiz.classList.remove('travado'); $('.j-foto iframe', janela)?.remove(); lenis?.start(); });

  /* ---------- pedido ---------- */
  $('#pedido').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target), br = d => d ? d.split('-').reverse().join('/') : 'a combinar';
    const extras = f.getAll('extra');
    open(zap(`Olá! Quero consultar uma hospedagem.${f.get('especie') ? '\nEspécie: ' + f.get('especie') : ''}\nPet: ${f.get('cao') || 'a informar'}\nPorte: ${f.get('porte')}\nEntrada: ${br(f.get('entrada'))}\nSaída: ${br(f.get('saida'))}${extras.length ? '\nTambém quero: ' + extras.join(', ') : ''}`), '_blank', 'noopener');
  });

  /* ---------- menu e topo ---------- */
  const topo = $('.topo'), menu = $('#menu'), sand = $('.sanduiche');
  const fechaMenu = () => { menu.classList.remove('aberto'); sand.setAttribute('aria-expanded', 'false'); };
  sand.onclick = () => sand.setAttribute('aria-expanded', menu.classList.toggle('aberto'));
  document.addEventListener('click', e => { if (!e.target.closest('.sanduiche')) fechaMenu(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') fechaMenu(); });
  const rola = () => {
    topo.classList.toggle('rolou', scrollY > 30);
    $('.progresso').style.transform = `scaleX(${scrollY / Math.max(1, raiz.scrollHeight - innerHeight)})`;
  };
  addEventListener('scroll', rola, { passive: true }); rola();
  const marca = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$('a', menu).forEach(a => a.classList.toggle('ativo', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section, footer').forEach(s => marca.observe(s));

  /* ---------- movimento ---------- */
  if (calmo || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const alvo = $(a.getAttribute('href')); if (!alvo) return;
    e.preventDefault(); fechaMenu();
    lenis ? lenis.scrollTo(alvo, { offset: -10, duration: 1.4 }) : alvo.scrollIntoView();
  }));

  const estreito = innerWidth < 800;
  const curto = v => { if (estreito && v.x) v.x = Math.sign(v.x) * Math.min(Math.abs(v.x), 28); if (estreito && v.rotate) v.rotate /= 2; return v; };
  const entre = (alvo, de, ate = {}, st = {}) => gsap.fromTo(alvo, curto(de), {
    x: 0, y: 0, xPercent: 0, yPercent: 0, scale: 1, rotate: 0, rotateX: 0, rotateY: 0, ease: 'none', ...ate,
    scrollTrigger: { trigger: st.trigger || alvo, start: 'top 98%', end: 'top 62%', scrub: .6, ...st }
  });

  // abertura
  gsap.from('.hero-texto>*', { y: 46, opacity: 0, duration: 1.1, stagger: .12, ease: 'power3.out', delay: .1 });
  gsap.from('.fato', { y: 70, scale: .92, duration: 1, stagger: .09, ease: 'back.out(1.5)', delay: .45, clearProps: 'transform' });
  gsap.to('.hero-midia', { yPercent: 16, scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-texto', { y: -70, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.fromTo('.faixa', { xPercent: 0 }, { xPercent: -1.4, ease: 'none', scrollTrigger: { trigger: '.faixa', start: 'top bottom', end: 'bottom top', scrub: true } });

  // títulos
  $$('.cabeca').forEach(h => {
    if (h.closest('.estrutura') && matchMedia('(min-width:901px) and (min-height:560px)').matches) return;
    entre($('.sobre', h), { x: -70 }, {}, { trigger: h });
    entre($('.titulo', h), { x: -110, rotate: 1.5, transformOrigin: '0 100%' }, {}, { trigger: h, end: 'top 66%' });
    entre($('.chamada', h), { x: 90 }, {}, { trigger: h, end: 'top 62%' });
  });
  $$('.subtitulo').forEach(t => entre(t, { x: -90 }));

  // fotos dos cartões deslizam dentro da moldura
  $$('.cartao-foto img').forEach(i => {
    if (i.closest('.pista') || i.closest('.pilha') || i.closest('.inteira')) return;
    gsap.fromTo(i, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: i.closest('.cartao'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  $$('#porque .cartao').forEach((c, i) => entre(c, innerWidth <= 640 ? { x: (i % 2 ? 1 : -1) * 60 } : { y: 90 + (i % 3) * 50, rotate: (i % 3 - 1) * 4 }, { clearProps: '' }));
  $$('.passo').forEach((p, i) => {
    const lado = matchMedia('(max-width:900px)').matches ? 1 : (i % 2 ? 1 : -1);
    entre($('.cartao', p), { x: lado * 90, rotate: lado * 3 }, {}, { trigger: p });
    entre($('.marca', p), { y: 90, scale: .6 }, {}, { trigger: p, end: 'top 45%' });
  });
  const linha = $('.linha');
  gsap.fromTo('.trilha i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: linha, start: 'top 55%', end: 'bottom 55%', scrub: true } });
  gsap.fromTo('.trilha b', { top: '0%' }, { top: '100%', ease: 'none', scrollTrigger: { trigger: linha, start: 'top 55%', end: 'bottom 55%', scrub: true } });

  $$('.regra').forEach((r, i) => {
    entre(r, { rotateY: -55, y: 50 + i * 14 }, {}, { trigger: '.regras', end: 'top 55%' });
    gsap.fromTo($$('circle,path', r), { strokeDashoffset: (k, el) => el.tagName === 'circle' ? 132 : 34 }, { strokeDashoffset: 0, duration: .9, delay: i * .13, stagger: .35, scrollTrigger: { trigger: '.regras', start: 'top 78%', toggleActions: 'play none none reverse' } });
  });
  $$('.malinha .cartao').forEach((c, i) => entre(c, { rotateX: -38, y: 60 + i * 24, transformOrigin: '50% 100%' }, {}, { trigger: '.malinha' }));
  $$('.pergunta').forEach((c, i) => {
    entre(c, { y: 70 + (i % 3) * 45, scale: .9 });
    gsap.fromTo($('.num', c), { yPercent: 45 }, { yPercent: -5, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom 30%', scrub: true } });
  });
  gsap.fromTo('.raios', { rotate: 0 }, { rotate: 110, ease: 'none', scrollTrigger: { trigger: '.casa', start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.retrato>img').forEach((im, i) => entre(im, { clipPath: i === 1 ? 'inset(12% 12% 12% 12% round 12px)' : 'inset(22% 0% 0% 0% round 12px)' }, { clipPath: 'inset(0% 0% 0% 0% round 12px)' }, { trigger: '.retrato', end: 'top 55%' }));
  $$('#casa .cartao').forEach((c, i) => entre(c, { y: 80 + i * 40, rotate: (i - 1) * 3 }));
  $$('.passos-reserva .cartao').forEach((c, i) => entre(c, { x: 60 + i * 30, rotate: 4 }, {}, { trigger: '.passos-reserva' }));
  entre('.pedido', { y: 90, scale: .92 });
  entre('.car-insta', { x: 220 }, {}, { end: 'top 55%' });
  entre('.car-aval', { x: -220 }, {}, { end: 'top 55%' });
  entre('.contato', { x: -80, rotate: -2 }, {}, { trigger: '.pe' });
  entre('.mapa', { x: 80, rotate: 2 }, {}, { trigger: '.pe' });
  $$('.centro .botao').forEach(b => gsap.fromTo(b, { scale: .8 }, { scale: 1, ease: 'back.out(2)', duration: .8, scrollTrigger: { trigger: b.parentElement, start: 'top 92%', toggleActions: 'play none none reverse' } }));

  $$('.voa .cartao').forEach((c, i) => entre(c, { y: 70 + (i % 4) * 40, rotate: (i % 2 ? 4 : -4) }));
  const mm = gsap.matchMedia();
  // pista lateral da estrutura
  mm.add('(min-width:901px) and (min-height:560px)', () => {
    raiz.classList.add('pista-on');
    const pista = $('.pista');
    const dist = () => Math.max(0, pista.scrollWidth - raiz.clientWidth);
    const anda = gsap.to(pista, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.pista-janela', start: 'top top', end: () => '+=' + dist() * 1.15, pin: true, scrub: .5, invalidateOnRefresh: true, anticipatePin: 1, refreshPriority: 1 } });
    $$('.cartao:not(.alto) .cartao-foto', pista).map(f => f.parentElement).forEach(c => gsap.fromTo($('img', c), { xPercent: -5, scale: 1.14 }, { xPercent: 5, scale: 1.14, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: anda, start: 'left right', end: 'right left', scrub: true } }));
    gsap.from('.pista .cartao', { y: 120, rotate: 5, stagger: .1, ease: 'power3.out', duration: .9, clearProps: 'transform', scrollTrigger: { trigger: '.pista-janela', start: 'top 60%' } });
    return () => { raiz.classList.remove('pista-on'); gsap.set(pista, { clearProps: 'transform' }); };
  });
  mm.add('(max-width:900px), (max-height:559px)', () => {
    $$('.pista .cartao').forEach((c, i) => entre(c, { x: (i % 2 ? 1 : -1) * 70, rotate: (i % 2 ? 3 : -3) }));
  });
  // pilha de serviços
  mm.add('(min-width:801px) and (min-height:540px)', () => {
    const itens = $$('.pilha-item');
    itens.forEach((el, i) => {
      gsap.fromTo($('img', el), { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 20%', scrub: true } });
      entre($('.cartao-texto', el), { x: 90 }, {}, { trigger: el, end: 'top 30%' });
      if (itens[i + 1]) gsap.fromTo($('.cartao', el), { scale: 1, filter: 'brightness(1)' }, { scale: .93, filter: 'brightness(.86)', immediateRender: false, ease: 'none', scrollTrigger: { trigger: itens[i + 1], start: 'top 85%', end: 'top 20%', scrub: true } });
    });
  });
  mm.add('(max-width:800px), (max-height:539px)', () => {
    $$('.pilha .cartao').forEach((c, i) => entre(c, { x: (i % 2 ? 1 : -1) * 60, scale: .9 }));
  });

  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
