/* Escola Aurora — o conteúdo já está no HTML; aqui entram a régua de idade, os ateliês,
   as janelas e o movimento por cima. Com "reduzir movimento": tudo parado e legível. */
(function () {
  var S = window.SITE;
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mouse = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var limita = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lenis = null;

  function linkWa(nivel, texto) {
    var u = S.unidades[nivel];
    return 'https://wa.me/' + u.whatsapp + '?text=' + encodeURIComponent(texto || ('Olá! Quero agendar uma visita: ' + u.nome + ' da Escola Aurora.'));
  }
  $$('[data-wa]').forEach(function (a) { a.href = linkWa(a.getAttribute('data-wa')); });

  /* ---------- menu ---------- */
  var barra = $('#barra'), menuBtn = $('.menu-btn');
  function menu(abre) {
    barra.classList.toggle('aberto', abre);
    menuBtn.setAttribute('aria-expanded', abre);
    menuBtn.setAttribute('aria-label', abre ? 'Fechar menu' : 'Abrir menu');
  }
  menuBtn.addEventListener('click', function () { menu(!barra.classList.contains('aberto')); });
  $$('.nav a, .topo-cta, .marca').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  if ('IntersectionObserver' in window) {
    var marca = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var a = $('.nav a[href="#' + e.target.id + '"]');
        if (a) a.classList.toggle('ativo', e.isIntersecting);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { marca.observe(s); });
  }

  /* ---------- WhatsApp flutuante: escolhe a unidade ---------- */
  var zapBtn = $('.zap-btn'), zapLista = $('#zap-lista');
  function zap(abre) { zapLista.hidden = !abre; zapBtn.setAttribute('aria-expanded', abre); }
  zapBtn.addEventListener('click', function () { zap(zapLista.hidden); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.zap')) zap(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { zap(false); menu(false); } });

  /* ---------- régua de idade ---------- */
  var regua = $('.regua'), input = $('#idade'), faixa = $('.regua-faixa'), rFoto = $('#r-foto');
  var marcas = $('.regua-marcas');
  S.idades.forEach(function (d, i) {
    var sp = document.createElement('span');
    sp.textContent = i === 0 ? '0' : d.n;
    sp.style.left = 'calc(22px + (100% - 44px) * ' + (i / 14) + ')';
    marcas.appendChild(sp);
  });
  /* as faixas de cor acompanham as posições da régua */
  function mostraIdade(i) {
    var d = S.idades[i], n = S.niveis[d.nivel], u = S.unidades[d.nivel];
    faixa.style.setProperty('--p', i / 14);
    input.value = i;
    input.setAttribute('aria-valuetext', d.n + ' ' + d.u + ': ' + d.turma);
    regua.setAttribute('data-nivel', d.nivel);
    $('#r-n').textContent = d.n;
    $('#r-u').textContent = d.u;
    $('#r-nivel').textContent = u.nome;
    $('#r-turma').textContent = d.turma;
    $('#r-pontos').innerHTML = n.pontos.map(function (p) { return '<li>' + p + '</li>'; }).join('');
    $('#r-onde').textContent = u.unidade + ' · ' + u.endereco;
    var idadeTxt = i === 0 ? 'um bebê' : 'uma criança de ' + d.n + ' ' + d.u;
    $('#r-wa').href = linkWa(d.nivel, 'Olá! Tenho ' + idadeTxt + ' e quero agendar uma visita (' + d.turma + ').');
    $('#r-wa-txt').textContent = 'WhatsApp ' + (d.nivel === 'bercario' ? 'do Berçário' : d.nivel === 'infantil' ? 'da Educação Infantil' : 'do Fundamental');
    if (rFoto.getAttribute('src') !== n.foto) {
      rFoto.classList.add('trocando');
      rFoto.onload = function () { rFoto.classList.remove('trocando'); };
      rFoto.src = n.foto;
    }
    rFoto.alt = n.alt;
    $('#r-mais').onclick = function () { abreFolha($('#nivel-' + d.nivel), this); };
    /* leva a escolha para o formulário de visita */
    var radio = $('#form-visita input[name="un"][value="' + d.nivel + '"]');
    if (mexeu && radio) { radio.checked = true; escolheUnidade(d.nivel); $('#form-visita input[name="idade"]').value = i === 0 ? 'bebê' : d.n + ' ' + d.u; }
  }
  var mexeu = false;
  input.addEventListener('input', function () { mexeu = true; mostraIdade(+input.value); });
  $$('.passo').forEach(function (b) {
    b.addEventListener('click', function () { mexeu = true; mostraIdade(limita(+input.value + +b.getAttribute('data-passo'), 0, 14)); });
  });

  /* ---------- janelas (cartões de etapas, mural e inspirações) ---------- */
  var folha = $('#folha'), midia = $('.folha-midia'), grupo = [], atual = 0, origem = null;
  function preenche(card) {
    var post = card.getAttribute('data-post'), img = $('img', card);
    midia.innerHTML = '';
    folha.classList.toggle('com-post', !!post);
    if (post) {
      var f = document.createElement('iframe');
      f.src = 'https://www.instagram.com/' + post + '/embed/';
      f.title = 'Publicação da Escola Aurora no Instagram';
      f.setAttribute('scrolling', 'auto');
      midia.appendChild(f);
    } else if (img) {
      var c = document.createElement('img');
      c.src = img.currentSrc || img.src; c.alt = img.alt;
      midia.appendChild(c);
    }
    $('#folha-titulo').textContent = $('h3', card).textContent;
    var corpo = $('.folha-texto');
    corpo.innerHTML = $('.mais', card).innerHTML;
    if (post) corpo.insertAdjacentHTML('beforeend', '<p><a href="https://www.instagram.com/' + post + '/" target="_blank" rel="noopener">Ver no Instagram da escola</a></p>');
    $$('[data-wa]', corpo).forEach(function (a) { a.href = linkWa(a.getAttribute('data-wa')); });
    $('.folha-corpo').scrollTop = 0;
  }
  function abreFolha(card, botao) {
    grupo = $$('.folha-card[data-grupo="' + card.getAttribute('data-grupo') + '"]');
    atual = grupo.indexOf(card);
    origem = botao || null;
    preenche(card);
    if (!folha.open) {
      if (folha.showModal) folha.showModal(); else folha.setAttribute('open', '');
      document.documentElement.classList.add('travado');
      if (lenis) lenis.stop();
    }
  }
  folha.addEventListener('close', function () {
    midia.innerHTML = '';
    document.documentElement.classList.remove('travado');
    if (lenis) lenis.start();
    if (origem) origem.focus({ preventScroll: true });
  });
  folha.addEventListener('click', function (e) { if (e.target === folha) folha.close(); });
  $('.folha-x').addEventListener('click', function () { folha.close(); });
  $$('.folha-nav button').forEach(function (b) {
    b.addEventListener('click', function () { atual = (atual + +b.getAttribute('data-ir') + grupo.length) % grupo.length; preenche(grupo[atual]); });
  });
  $$('.folha-card').forEach(function (card) {
    card.addEventListener('click', function (e) {
      if (card.dataset.arrastou === '1') { card.dataset.arrastou = ''; return; }
      if (e.target.closest('a')) return;
      abreFolha(card, $('.abre', card));
    });
  });

  /* ---------- mural: arrastar os bilhetes (só com mouse, no desenho solto) ---------- */
  var solto = window.matchMedia('(min-width:1000px) and (min-height:560px) and (pointer:fine)');
  var topoZ = 1;
  $$('.bilhete').forEach(function (b) {
    var x0, y0, dx = 0, dy = 0, preso = false, moveu = false;
    b.addEventListener('pointerdown', function (e) {
      if (!solto.matches || e.button !== 0) return;
      preso = true; moveu = false; b.dataset.arrastou = ''; x0 = e.clientX - dx; y0 = e.clientY - dy;
    });
    window.addEventListener('pointermove', function (e) {
      if (!preso) return;
      var nx = e.clientX - x0, ny = e.clientY - y0;
      if (!moveu && Math.abs(nx - dx) + Math.abs(ny - dy) < 6) return;
      if (!moveu) { moveu = true; b.classList.add('arrastando'); b.style.zIndex = ++topoZ; }
      var m = b.parentElement.getBoundingClientRect();
      var baseX = b.offsetLeft, baseY = b.offsetTop;
      dx = limita(nx, -baseX - 20, m.width - baseX - b.offsetWidth + 20);
      dy = limita(ny, -baseY - 20, m.height - baseY - b.offsetHeight + 20);
      b.style.translate = dx + 'px ' + dy + 'px';
    });
    window.addEventListener('pointerup', function () {
      if (!preso) return;
      preso = false; b.classList.remove('arrastando');
      if (moveu) { b.dataset.arrastou = '1'; setTimeout(function () { b.dataset.arrastou = ''; }, 60); }
    });
    window.addEventListener('resize', function () { if (!solto.matches) { dx = dy = 0; b.style.translate = ''; } });
  });

  /* ---------- ateliês: abas ---------- */
  var abas = $$('.abas button');
  function aba(i, foco) {
    abas.forEach(function (a, k) {
      var on = k === i;
      a.setAttribute('aria-selected', on);
      a.tabIndex = on ? 0 : -1;
      $('#' + a.getAttribute('aria-controls')).classList.toggle('on', on);
    });
    if (foco) abas[i].focus();
    if (abas[i].id === 't-traco') requestAnimationFrame(medeLousa);
  }
  abas.forEach(function (a, i) {
    a.addEventListener('click', function () { aba(i); });
    a.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      aba((i + (e.key === 'ArrowRight' ? 1 : -1) + abas.length) % abas.length, true);
    });
  });
  aba(0);

  /* mesa de luz: a luz segue o dedo ou o mouse */
  var mesa = $('.mesa');
  function luz(e) {
    var r = mesa.getBoundingClientRect();
    mesa.style.setProperty('--x', (e.clientX - r.left) + 'px');
    mesa.style.setProperty('--y', (e.clientY - r.top) + 'px');
  }
  mesa.addEventListener('pointermove', luz);
  mesa.addEventListener('pointerdown', luz);

  /* lousa: desenhar por cima da foto */
  var tela = $('.lousa canvas'), ctx = tela.getContext('2d'), cor = '#D71F43', riscando = false, ult = null;
  function medeLousa() {
    var r = tela.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    if (!r.width || (tela.width === Math.round(r.width * d) && tela.height === Math.round(r.height * d))) return;
    tela.width = Math.round(r.width * d); tela.height = Math.round(r.height * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function ponto(e) { var r = tela.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function risca(a, b) {
    ctx.strokeStyle = cor; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    /* traço de giz: um risco cheio e outros finos e falhados */
    for (var k = 0; k < 4; k++) {
      var j = k ? 4.5 : 0;
      ctx.globalAlpha = k ? .45 : .9; ctx.lineWidth = k ? 2 : 6;
      ctx.beginPath();
      ctx.moveTo(a.x + (Math.random() - .5) * j, a.y + (Math.random() - .5) * j);
      ctx.lineTo(b.x + (Math.random() - .5) * j, b.y + (Math.random() - .5) * j);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  tela.addEventListener('pointerdown', function (e) { medeLousa(); riscando = true; ult = ponto(e); tela.setPointerCapture(e.pointerId); risca(ult, { x: ult.x + .1, y: ult.y }); });
  tela.addEventListener('pointermove', function (e) { if (!riscando) return; var p = ponto(e); risca(ult, p); ult = p; });
  ['pointerup', 'pointercancel'].forEach(function (n) { tela.addEventListener(n, function () { riscando = false; }); });
  $$('.giz button').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.classList.contains('apagar')) { ctx.clearRect(0, 0, tela.width, tela.height); return; }
      cor = b.style.getPropertyValue('--g').trim();
      $$('.giz button[aria-pressed]').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
    });
  });

  /* ---------- perguntas da pesquisa ---------- */
  $$('.perguntas button').forEach(function (b) {
    b.addEventListener('click', function () { b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'); });
  });

  /* ---------- lupa ---------- */
  var lupa = $('.lupa'), lente = $('.lente'), foto = $('img', lupa), lx = .3, ly = .31, ZOOM = 2.3;
  function poeLente() {
    var w = foto.offsetWidth, h = foto.offsetHeight, t = lente.offsetWidth;
    if (!w) return;
    var cx = lx * w, cy = ly * h;
    lente.style.transform = 'translate(' + (cx - t / 2) + 'px,' + (cy - t / 2) + 'px)';
    /* a imagem usa object-fit: cover; a lente repete o mesmo recorte, ampliado */
    var nw = foto.naturalWidth || 3, nh = foto.naturalHeight || 2, esc = Math.max(w / nw, h / nh);
    var iw = nw * esc, ih = nh * esc, ox = (w - iw) / 2, oy = (h - ih) / 2;
    lente.style.backgroundImage = 'url("' + (foto.currentSrc || foto.src) + '")';
    lente.style.backgroundSize = (iw * ZOOM) + 'px ' + (ih * ZOOM) + 'px';
    lente.style.backgroundPosition = (t / 2 - 7 - (cx - ox) * ZOOM) + 'px ' + (t / 2 - 7 - (cy - oy) * ZOOM) + 'px';
  }
  var segurando = false;
  function move(e) { var r = foto.getBoundingClientRect(); lx = limita((e.clientX - r.left) / r.width, .04, .96); ly = limita((e.clientY - r.top) / r.height, .04, .96); poeLente(); }
  lente.addEventListener('pointerdown', function (e) { segurando = true; lente.setPointerCapture(e.pointerId); });
  lente.addEventListener('pointermove', function (e) { if (segurando) move(e); });
  ['pointerup', 'pointercancel'].forEach(function (n) { lente.addEventListener(n, function () { segurando = false; }); });
  lupa.addEventListener('pointermove', function (e) { if (mouse && !segurando) move(e); });
  lupa.addEventListener('click', move);
  foto.addEventListener('load', poeLente);
  window.addEventListener('resize', poeLente);
  poeLente();

  /* ---------- unidades, mapa e formulário ---------- */
  var mapa = $('#mapa'), mapaPronto = false;
  function srcMapa(n) { return 'https://www.google.com/maps?q=' + encodeURIComponent(S.unidades[n].consulta) + '&output=embed'; }
  function escolheUnidade(n) {
    $$('.unidade').forEach(function (u) { u.classList.toggle('on', u.getAttribute('data-un') === n); });
    mapa.setAttribute('data-src', srcMapa(n));
    if (mapaPronto) mapa.src = srcMapa(n);
  }
  $$('.unidade').forEach(function (u) {
    u.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      var n = u.getAttribute('data-un');
      escolheUnidade(n);
      var r = $('#form-visita input[value="' + n + '"]'); if (r) r.checked = true;
    });
  });
  $$('#form-visita input[name="un"]').forEach(function (r) { r.addEventListener('change', function () { escolheUnidade(r.value); }); });
  $('#form-visita').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, n = f.un.value, nome = f.nome.value.trim(), idade = f.idade.value.trim();
    var txt = 'Olá! ' + (nome ? 'Meu nome é ' + nome + '. ' : '') + 'Quero agendar uma visita (' + S.unidades[n].nome + ').' +
      (idade ? ' Idade da criança: ' + idade + '.' : '') + ' Prefiro visitar ' + f.periodo.value + '.';
    window.open(linkWa(n, txt), '_blank', 'noopener');
  });
  mostraIdade(3);

  /* ---------- carregar mapa e publicações só quando chegar perto ---------- */
  function perto(el, faz) {
    if (!('IntersectionObserver' in window)) { faz(); return; }
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); faz(); } }, { rootMargin: '600px' });
    o.observe(el);
  }
  perto(mapa, function () { mapaPronto = true; mapa.src = mapa.getAttribute('data-src'); });
  $$('.post').forEach(function (p) {
    perto(p, function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.instagram.com/' + p.getAttribute('data-post') + '/embed/';
      f.title = 'Publicação da Escola Aurora: ' + p.textContent.trim();
      f.loading = 'lazy';
      p.appendChild(f);
    });
  });

  /* ================= MOVIMENTO ================= */
  if (reduz || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  if (window.Lenis && mouse) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var alvo = $(a.getAttribute('href'));
        if (!alvo) return;
        e.preventDefault();
        var pai = alvo.parentElement.classList.contains('pin-spacer') ? alvo.parentElement : alvo;
        lenis.scrollTo(pai, { offset: -parseInt(getComputedStyle(barra).height, 10) + 2 });
        history.replaceState(null, '', a.getAttribute('href'));
      });
    });
  }

  /* --- amanhecer: o sol nasce e a janela se abre --- */
  var secao = $('.amanhecer'), palco = $('.am-palco'), janela = $('.am-janela'), sol = $('.am-sol'), raios = $('.am-raios');
  var q1 = $('.am-q'), q2 = $('.am-q2');
  if (window.scrollY < 40) {
    var nasce = gsap.timeline({ defaults: { ease: 'expo.out' } });
    nasce.from([sol, janela], { y: '16vh', duration: 1.4 }, 0)
      .from(raios, { rotation: -70, scale: .7, transformOrigin: '50% 50%', duration: 1.7 }, 0)
      .from('.amanhecer h1 .l', { y: 34, opacity: 0, filter: 'blur(8px)', duration: .9, stagger: .12 }, .2)
      .from('.selo-mat, .am-sub, .am-texto .botoes', { y: 18, opacity: 0, duration: .7, stagger: .08 }, .5);
  }
  var abre = { t: 0 };
  function medidas() {
    var w = palco.offsetWidth, h = palco.offsetHeight;
    /* centro do sol sem contar o deslocamento da entrada */
    var r = sol.offsetWidth / 3.3, cx = sol.offsetLeft + sol.offsetWidth / 2, cy = sol.offsetTop + sol.offsetWidth / 2;
    var fim = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 4;
    return { cx: cx, cy: cy, r: r, fim: fim, w: w, h: h };
  }
  var M = medidas(), m0;
  function pinta() {
    var t = abre.t;
    if (t <= 0.0001) {
      janela.style.clipPath = ''; q1.style.transform = ''; q2.style.transform = ''; q2.style.visibility = '';
      return;
    }
    if (!m0) m0 = new DOMMatrix(getComputedStyle(q1).transform);
    var k = gsap.parseEase('power2.inOut')(Math.min(t / .62, 1));
    janela.style.clipPath = 'circle(' + (M.r + (M.fim - M.r) * k) + 'px at ' + M.cx + 'px ' + M.cy + 'px)';
    var tr = 'translate(' + (m0.e * (1 - k)) + 'px,' + (m0.f * (1 - k)) + 'px) scale(' + (m0.a + (1 - m0.a) * k) + ')';
    q1.style.transform = tr; q2.style.transform = tr;
    /* o salto: depois de aberta, as duas fotos se alternam com a rolagem */
    q2.style.visibility = t > .66 && Math.floor((t - .66) / .085) % 2 === 0 ? 'visible' : '';
  }
  var hero = gsap.timeline({
    scrollTrigger: {
      trigger: secao, start: 'top top', end: function () { return '+=' + palco.offsetHeight * (window.innerWidth < 821 ? 1 : 1.5); }, pin: palco, scrub: .5, invalidateOnRefresh: true,
      onRefresh: function () { var t = abre.t; abre.t = 0; pinta(); m0 = null; M = medidas(); abre.t = t; pinta(); }
    }
  });
  hero.to(abre, { t: 1, duration: 1, ease: 'none', onUpdate: pinta }, 0)
    .to(raios, { rotation: 120, transformOrigin: '50% 50%', duration: .6, ease: 'none', immediateRender: false }, 0)
    .to('.am-texto', { y: -60, autoAlpha: 0, duration: .22, ease: 'power1.in', immediateRender: false }, 0)
    .fromTo(palco, { '--sombra': 0 }, { '--sombra': 1, duration: .2, immediateRender: false }, .45)
    .fromTo('.am-depois', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: .2 }, .55);

  /* --- manifesto que acende palavra por palavra --- */
  var frase = $('.acende');
  frase.innerHTML = frase.textContent.trim().split(/\s+/).map(function (p) { return '<span>' + p + '</span>'; }).join(' ');
  var palavras = $$('span', frase);
  ScrollTrigger.create({
    trigger: frase, start: 'top 82%', end: 'bottom 55%',
    onUpdate: function (st) { var n = st.progress * palavras.length; palavras.forEach(function (s, i) { s.style.opacity = i <= n ? 1 : .22; }); },
    onRefresh: function (st) { var n = st.progress * palavras.length; palavras.forEach(function (s, i) { s.style.opacity = i <= n ? 1 : .22; }); }
  });

  /* --- cartões das etapas sobem em alturas diferentes (movimento por cima, nada escondido) --- */
  var mm = gsap.matchMedia();
  mm.add('(min-width: 821px)', function () {
    $$('.nivel').forEach(function (c, i) {
      gsap.fromTo(c, { y: 40 + i * 45 }, { y: 0, ease: 'none', scrollTrigger: { trigger: '.niveis', start: 'top bottom', end: 'top 35%', scrub: .6 } });
    });
  });

  /* --- um dia na Aurora: o dia passa para o lado conforme a rolagem --- */
  var dia = $('.dia'), pinDia = $('.dia-pin'), trilho = $('.dia-trilho'), ceus = $$('.ceus i'), astro = $('.astro'), arco = $('.arco');
  function sob(p) {
    var passo = p * (ceus.length - 1);
    ceus.forEach(function (c, i) { c.style.opacity = i === 0 ? 1 : limita(passo - i + 1, 0, 1); });
    /* o sol percorre a mesma curva desenhada no arco (Bézier) */
    var t = p, u = 1 - t;
    var x = u * u * u * 8 + 3 * u * u * t * 90 + 3 * u * t * t * 310 + t * t * t * 392;
    var y = u * u * u * 84 + 3 * u * u * t * -18 + 3 * u * t * t * -18 + t * t * t * 84;
    astro.style.transform = 'translate(' + (x / 400 * arco.clientWidth) + 'px,' + (y / 90 * arco.clientHeight) + 'px) rotate(' + (p * 240) + 'deg)';
  }
  mm.add('(min-height: 540px)', function () {
    dia.classList.add('preso');
    var anda = function () { return Math.max(0, trilho.scrollWidth - document.documentElement.clientWidth); };
    gsap.to(trilho, {
      x: function () { return -anda(); }, ease: 'none',
      scrollTrigger: { trigger: dia, start: 'top top', end: function () { return '+=' + anda() * 1.05; }, pin: pinDia, scrub: .5, invalidateOnRefresh: true, onUpdate: function (st) { sob(st.progress); } }
    });
    return function () { dia.classList.remove('preso'); gsap.set(trilho, { clearProps: 'transform' }); };
  });

  /* --- linha do tempo anda para o lado --- */
  var hist = $('.historia'), linha = $('.linha');
  mm.add('(min-width: 821px) and (min-height: 540px)', function () {
    var anda = function () { return Math.max(0, linha.scrollWidth - $('.linha-janela').clientWidth + parseFloat(getComputedStyle(hist).paddingLeft) * 2); };
    if (anda() < 40) return;
    hist.classList.add('presa');
    gsap.to(linha, {
      x: function () { return -anda(); }, ease: 'none',
      scrollTrigger: { trigger: hist, start: 'top top', end: function () { return '+=' + anda(); }, pin: true, scrub: .5, invalidateOnRefresh: true }
    });
    return function () { hist.classList.remove('presa'); gsap.set(linha, { clearProps: 'transform' }); };
  });

  /* --- o "7" e o sol do rodapé --- */
  gsap.fromTo('.sete strong', { rotation: -9, scale: .86 }, { rotation: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.sete', start: 'top bottom', end: 'center 55%', scrub: .6 } });
  gsap.fromTo('.rp-sol', { rotation: -90, y: 50 }, { rotation: 0, y: 0, ease: 'none', scrollTrigger: { trigger: '.rodape', start: 'top bottom', end: 'bottom bottom', scrub: .6 } });

  ScrollTrigger.sort();
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
