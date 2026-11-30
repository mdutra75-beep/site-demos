(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const raiz = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D = window.DADOS, IM = window.IMOVEIS || [];
  const zap = msg => `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(msg)}`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const semAcento = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const reais = v => v ? 'R$ ' + v.toLocaleString('pt-BR') : 'Consulte';
  const metros = m => m >= 1000 ? (m / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' km' : m + ' m';
  const local = x => [x.b, x.cd && x.cd !== x.b ? x.cd : ''].filter(Boolean).join(' · ') || 'Itapoá';
  const ZAPSVG = $('.flutua').innerHTML;
  const sufixo = x => !x.p ? '' : x.f === 'alugar' ? '<small> /mês</small>' : x.f === 'temporada' ? '<small> /diária</small>' : '';
  let lenis;

  $$('[data-zap]').forEach(a => { a.href = zap(a.dataset.zap); a.target = '_blank'; a.rel = 'noopener'; });

  const detalhes = {};
  const carrega = ref => detalhes[ref] ||= fetch(`im/${ref}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { delete detalhes[ref]; throw e; });

  /* ================= BUSCA ================= */
  const VAZIO = { f: 'comprar', txt: '', tp: '', b: '', pmin: '', pmax: '', q: 0, s: 0, v: 0, mar: 0, wc: '', area: '', terreno: '', e: '', mb: '', k: [], l: 0, fav: false, ordem: 'recentes' };
  const estado = structuredClone(VAZIO);
  const PRECOS = {
    comprar: [200000, 300000, 400000, 500000, 600000, 800000, 1000000, 1500000, 2000000, 3000000],
    alugar: [1000, 1500, 2000, 2500, 3000, 4000, 6000, 10000],
    temporada: [200, 300, 500, 800, 1200, 2000]
  };
  const form = $('#filtros'), rapida = $('#rapida'), grade = $('#resultados');
  let favoritos = new Set(), achados = [], mostrados = 0;
  const celular = matchMedia('(max-width:639px)'), medidas = []; // no celular, algumas seções deslizam de lado
  try { favoritos = new Set(JSON.parse(localStorage.getItem('pc-favoritos') || '[]')); } catch (e) { /* sem armazenamento */ }

  const opcoes = (sel, lista, atual, primeiro) => {
    sel.innerHTML = `<option value="">${primeiro}</option>` + lista.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('');
    sel.value = lista.some(([v]) => String(v) === String(atual)) ? atual : '';
  };
  const contagem = (lista, campo) => {
    const c = {};
    lista.forEach(x => { if (x[campo]) c[x[campo]] = (c[x[campo]] || 0) + 1; });
    return Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([v, n]) => [v, `${v} (${n})`]);
  };
  const montaOpcoes = () => {
    const base = IM.filter(x => x.f === estado.f);
    const tipos = contagem(base, 'tp'), bairros = contagem(base, 'b').sort((a, b) => a[0].localeCompare(b[0]));
    if (estado.tp && estado.tp.includes('|')) tipos.unshift([estado.tp, 'Vários tipos']);
    opcoes(form.tp, tipos, estado.tp, 'Todos'); opcoes(form.b, bairros, estado.b, 'Todos');
    const p = PRECOS[estado.f].map(v => [v, reais(v)]);
    opcoes(form.pmin, p, estado.pmin, 'Sem mínimo'); opcoes(form.pmax, p, estado.pmax, 'Sem máximo');
    opcoes(form.e, contagem(base, 'e'), estado.e, 'Todos'); opcoes(form.mb, contagem(base, 'mb'), estado.mb, 'Tanto faz');
  };
  const opcoesRapida = () => {
    const f = rapida.f.value, base = IM.filter(x => x.f === f);
    opcoes(rapida.tp, contagem(base, 'tp'), rapida.tp.value, 'Todos');
    opcoes(rapida.b, contagem(base, 'b').sort((a, b) => a[0].localeCompare(b[0])), rapida.b.value, 'Todos');
    opcoes(rapida.pmax, PRECOS[f].map(v => [v, reais(v)]), rapida.pmax.value, 'Qualquer valor');
  };

  const chip = (txt, attrs) => `<button type="button" class="chip" aria-pressed="false" ${attrs}>${txt}</button>`;
  $$('[data-num]', form).forEach(fs => fs.insertAdjacentHTML('beforeend', [1, 2, 3, 4].map(n => chip(n + '+', `data-campo="${fs.dataset.num}" data-valor="${n}"`)).join('')));
  $('[data-mar]', form).insertAdjacentHTML('beforeend', [100, 300, 600, 1000].map(n => chip('até ' + metros(n), `data-campo="mar" data-valor="${n}"`)).join(''));
  const MARCAS = [...new Set(IM.flatMap(x => x.k))].sort();
  $('[data-marcas]', form).insertAdjacentHTML('beforeend', MARCAS.map(m => chip(m, `data-marca="${esc(m)}"`)).join(''));

  const passa = x => {
    const e = estado;
    if (x.f !== e.f) return false;
    if (e.fav && !favoritos.has(x.r)) return false;
    if (e.tp && !e.tp.split('|').includes(x.tp)) return false;
    if (e.b && x.b !== e.b) return false;
    if (e.pmin && x.p < +e.pmin) return false;
    if (e.pmax && (!x.p || x.p > +e.pmax)) return false;
    if (e.q && x.q < e.q) return false;
    if (e.s && x.s < e.s) return false;
    if (e.v && x.v < e.v) return false;
    if (e.mar && !(x.m && x.m <= e.mar)) return false;
    if (e.wc && x.wc < +e.wc) return false;
    if (e.area && x.a < +e.area) return false;
    if (e.terreno && x.tr < +e.terreno) return false;
    if (e.e && x.e !== e.e) return false;
    if (e.mb && x.mb !== e.mb) return false;
    if (e.l && !x.l) return false;
    if (e.k.length && !e.k.every(k => x.k.includes(k))) return false;
    if (e.txt) {
      const alvo = semAcento([x.r, x.t, x.tp, x.b, x.bl, x.k.join(' '), x.st].join(' '));
      if (!semAcento(e.txt).split(/\s+/).filter(Boolean).every(p => alvo.includes(p))) return false;
    }
    return true;
  };
  const ordena = {
    recentes: (a, b) => b.d.localeCompare(a.d),
    menor: (a, b) => (a.p || 1e12) - (b.p || 1e12),
    maior: (a, b) => b.p - a.p,
    mar: (a, b) => (a.m || 1e9) - (b.m || 1e9),
    area: (a, b) => (b.a || b.tr) - (a.a || a.tr)
  };

  const fichaDe = x => [
    x.q && `${x.q} quarto${x.q > 1 ? 's' : ''}`, x.s && `${x.s} suíte${x.s > 1 ? 's' : ''}`, x.v && `${x.v} vaga${x.v > 1 ? 's' : ''}`,
    x.a ? `${x.a.toLocaleString('pt-BR')} m²` : (x.tr && `terreno ${x.tr.toLocaleString('pt-BR')} m²`)
  ].filter(Boolean);

  const cartaoImovel = x => {
    const selos = [x.st && `<span class="status">${esc(x.st)}</span>`, x.l && '<span>Lançamento</span>', x.m && `<span class="mar-selo">${x.m <= 10 ? 'Frente mar' : metros(x.m) + ' do mar'}</span>`].filter(Boolean).join('');
    return `<article class="cartao imovel moldura" data-abre data-grupo="imoveis" data-ref="${esc(x.r)}">
      <div class="cartao-foto"><img src="${esc(x.img)}" alt="${esc(x.t)}" loading="lazy" decoding="async">
        <div class="selos">${selos}</div>
        <button type="button" class="coracao" aria-pressed="${favoritos.has(x.r)}" aria-label="Guardar nos favoritos">♥</button>
        ${x.n > 1 ? `<button type="button" class="troca ant" aria-label="Foto anterior">‹</button><button type="button" class="troca prox" aria-label="Próxima foto">›</button><span class="contador">1/${x.n}</span>` : ''}
      </div>
      <div class="cartao-texto"><p class="etiqueta">${esc(x.tp)} · Ref. ${esc(x.r)}</p>
        <p class="preco">${reais(x.p)}${sufixo(x)}</p>
        <h3>${esc(x.t)}</h3><p class="local">📍 ${esc(local(x))}</p>
        <ul class="ficha">${fichaDe(x).map(i => `<li>${i}</li>`).join('')}</ul>
        <div class="acoes"><button type="button" class="mais">Ver o imóvel <span aria-hidden="true">→</span></button>
          <a href="${esc(zap(`Olá! Tenho interesse no imóvel ref. ${x.r} (${x.t}). Vi no site.`))}" target="_blank" rel="noopener" aria-label="Perguntar sobre este imóvel no WhatsApp">${ZAPSVG}</a></div>
      </div></article>`;
  };

  let espera;
  const atualizaRolagem = () => { clearTimeout(espera); espera = setTimeout(() => window.ScrollTrigger?.refresh(), 350); };
  const maisCartoes = (primeira) => {
    // celular: 2 linhas de 10 por vez; telas maiores: grade de 9 e depois 12
    const lote = achados.slice(mostrados, mostrados + (celular.matches ? 20 : primeira ? 9 : 12));
    grade.insertAdjacentHTML('beforeend', lote.map(cartaoImovel).join(''));
    mostrados += lote.length;
    const novos = [...grade.children].slice(-lote.length);
    if (primeira) grade.scrollLeft = 0;
    else if (celular.matches && lote.length) grade.scrollTo({ left: novos[0].offsetLeft - 20, behavior: calmo ? 'auto' : 'smooth' }); // leva até os que acabaram de entrar
    if (!calmo && lote.length) novos.forEach((c, i) => c.animate([{ opacity: 0, transform: celular.matches ? 'scale(.9)' : `translateY(60px) rotate(${(i % 3 - 1) * 3}deg) scale(.92)` }, { opacity: 1, transform: 'none' }], { duration: 620, delay: Math.min(i, 8) * 70, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
    medidas.forEach(m => m());
    const resta = achados.length - mostrados, b = $('#mostrar-mais');
    b.hidden = !resta; b.textContent = `Mostrar mais imóveis (restam ${resta})`;
    atualizaRolagem();
  };

  const rotuloAtivo = () => {
    const e = estado, r = [];
    if (e.txt) r.push(['txt', `“${e.txt}”`]);
    if (e.tp) r.push(['tp', e.tp.includes('|') ? e.tp.split('|').filter(t => IM.some(x => x.tp === t)).join(', ') : e.tp]);
    if (e.b) r.push(['b', e.b]);
    if (e.pmin) r.push(['pmin', 'a partir de ' + reais(+e.pmin)]);
    if (e.pmax) r.push(['pmax', 'até ' + reais(+e.pmax)]);
    if (e.q) r.push(['q', e.q + '+ quartos']);
    if (e.s) r.push(['s', e.s + '+ suítes']);
    if (e.v) r.push(['v', e.v + '+ vagas']);
    if (e.mar) r.push(['mar', 'até ' + metros(e.mar) + ' do mar']);
    if (e.wc) r.push(['wc', e.wc + '+ banheiros']);
    if (e.area) r.push(['area', 'área ' + e.area + '+ m²']);
    if (e.terreno) r.push(['terreno', 'terreno ' + e.terreno + '+ m²']);
    if (e.e) r.push(['e', e.e]);
    if (e.mb) r.push(['mb', e.mb]);
    if (e.l) r.push(['l', 'Lançamentos']);
    e.k.forEach(k => r.push(['k:' + k, k]));
    if (e.fav) r.push(['fav', 'Só favoritos']);
    return r;
  };

  const sincroniza = () => {
    ['txt', 'tp', 'b', 'pmin', 'pmax', 'wc', 'area', 'terreno', 'e', 'mb', 'ordem'].forEach(n => { if (document.activeElement !== form[n] || n !== 'txt') form[n].value = estado[n]; });
    $$('.chip[data-campo]', form).forEach(c => c.setAttribute('aria-pressed', estado[c.dataset.campo] === +c.dataset.valor));
    $$('.chip[data-marca]', form).forEach(c => c.setAttribute('aria-pressed', estado.k.includes(c.dataset.marca)));
    const abas = $$('.abas button', form), i = abas.findIndex(b => b.dataset.fin === estado.f);
    abas.forEach((b, k) => { b.setAttribute('aria-pressed', k === i); $('b', b).textContent = `(${IM.filter(x => x.f === b.dataset.fin).length})`; });
    $('.abas i', form).style.transform = `translateX(${i * 100}%)`;
    $('#so-favoritos').setAttribute('aria-pressed', estado.fav);
    $('#so-favoritos b').textContent = favoritos.size;
  };

  const busca = () => {
    montaOpcoes(); sincroniza();
    achados = IM.filter(passa).sort(ordena[estado.ordem]);
    mostrados = 0; grade.innerHTML = '';
    $('#contagem').textContent = achados.length === 1 ? '1 imóvel encontrado' : `${achados.length} imóveis encontrados`;
    $('#ativos').innerHTML = rotuloAtivo().map(([k, t]) => `<button type="button" data-tira="${esc(k)}" aria-label="Remover filtro ${esc(t)}">${esc(t)}</button>`).join('');
    const nada = !achados.length;
    $('#vazio').hidden = !nada;
    if (nada) {
      const temp = estado.f === 'temporada' && !IM.some(x => x.f === 'temporada');
      $('#vazio h3').textContent = temp ? 'Temporada: consulte a disponibilidade' : 'Nada com essa combinação';
      $('#vazio p').textContent = temp ? 'Informe as datas e o número de pessoas que a equipe procura para você.' : 'Tire um filtro ou peça para a equipe procurar para você.';
      $('#vazio-zap').href = zap(temp ? 'Olá! Procuro um imóvel para temporada em Itapoá.' : `Olá! Procuro um imóvel: ${rotuloAtivo().map(r => r[1]).join(', ') || 'quero ajuda'}.`);
    }
    maisCartoes(true);
  };

  const aplica = (mudanca, limpa) => {
    if (limpa) Object.assign(estado, structuredClone(VAZIO));
    Object.assign(estado, mudanca);
    if (Array.isArray(estado.tp)) estado.tp = estado.tp.join('|');
    busca();
  };

  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('change', e => { const n = e.target.name; if (n && n !== 'txt') aplica({ [n]: e.target.value }); });
  let digita;
  form.txt.addEventListener('input', () => { clearTimeout(digita); digita = setTimeout(() => aplica({ txt: form.txt.value.trim() }), 280); });
  form.addEventListener('click', e => {
    const c = e.target.closest('.chip'), fin = e.target.closest('[data-fin]');
    if (fin) aplica({ f: fin.dataset.fin, tp: '', b: '', pmin: '', pmax: '', e: '', mb: '' });
    else if (c?.dataset.campo) aplica({ [c.dataset.campo]: estado[c.dataset.campo] === +c.dataset.valor ? 0 : +c.dataset.valor });
    else if (c?.dataset.marca) aplica({ k: estado.k.includes(c.dataset.marca) ? estado.k.filter(k => k !== c.dataset.marca) : [...estado.k, c.dataset.marca] });
  });
  $('#mais-filtros').onclick = e => {
    const b = e.currentTarget, ex = $('#extra'), abre = ex.hidden;
    ex.hidden = !abre; b.setAttribute('aria-expanded', abre); b.textContent = abre ? 'Menos filtros' : 'Mais filtros';
    if (abre && !calmo) $$(':scope > *', ex).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(-20px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 90, fill: 'backwards', easing: 'ease-out' }));
    atualizaRolagem();
  };
  $('#so-favoritos').onclick = () => aplica({ fav: !estado.fav });
  $('#limpar').onclick = () => aplica({ f: estado.f }, true);
  $('#ativos').onclick = e => {
    const k = e.target.dataset.tira; if (!k) return;
    if (k.startsWith('k:')) aplica({ k: estado.k.filter(m => m !== k.slice(2)) }); else aplica({ [k]: VAZIO[k] });
  };
  $('#mostrar-mais').onclick = () => maisCartoes(false);

  const vaiBusca = () => { const alvo = $('#filtros'); lenis ? lenis.scrollTo(alvo, { offset: -96, duration: 1.3 }) : alvo.scrollIntoView(); };
  rapida.f.onchange = opcoesRapida;
  rapida.addEventListener('submit', e => { e.preventDefault(); aplica({ f: rapida.f.value, tp: rapida.tp.value, b: rapida.b.value, pmax: rapida.pmax.value }, true); setTimeout(vaiBusca, 60); });

  grade.addEventListener('click', e => {
    const card = e.target.closest('.imovel'); if (!card) return;
    const x = IM.find(i => i.r === card.dataset.ref);
    const cora = e.target.closest('.coracao'), troca = e.target.closest('.troca');
    if (cora) {
      e.stopPropagation();
      favoritos.has(x.r) ? favoritos.delete(x.r) : favoritos.add(x.r);
      try { localStorage.setItem('pc-favoritos', JSON.stringify([...favoritos])); } catch (err) { /* sem armazenamento */ }
      cora.setAttribute('aria-pressed', favoritos.has(x.r));
      $('#so-favoritos b').textContent = favoritos.size;
      if (estado.fav) busca();
    } else if (troca) {
      e.stopPropagation();
      carrega(x.r).then(d => {
        const n = d.fotos.length, k = troca.classList.contains('prox') ? 1 : -1;
        const i = ((+card.dataset.foto || 0) + k + n) % n; card.dataset.foto = i;
        const im = $('.cartao-foto img', card); im.src = d.fotos[i][0];
        if (!calmo) im.animate([{ transform: `translateX(${k * 40}px)`, opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'ease-out' });
        $('.contador', card).textContent = `${i + 1}/${n}`;
      }).catch(() => {});
    }
  });

  /* ================= INSTAGRAM + CARROSSÉIS ================= */
  const endereco = p => `https://www.instagram.com/${p.tipo}/${p.codigo}/`;
  $('#insta').innerHTML = D.posts.map((p, i) => `
    <div class="car-item"><article class="post moldura" data-abre data-grupo="posts" data-post="${i}" data-titulo="${esc(p.titulo)}">
      <div class="post-tela" data-src="${endereco(p)}embed/"></div>
      <div class="post-pe"><b>${esc(p.titulo)}</b><button type="button" class="mais">Abrir <span aria-hidden="true">→</span></button></div>
      <span class="cobre-toque" aria-hidden="true"></span></article></div>`).join('');

  const ajusta = tela => { const f = $('iframe', tela); if (!f) return; f.style.transformOrigin = '0 0'; f.style.transform = `scale(${tela.clientWidth / 326})`; };
  const incorpora = tela => {
    if ($('iframe', tela)) return;
    const f = document.createElement('iframe');
    f.src = tela.dataset.src; f.title = 'Publicação do Instagram'; f.loading = 'lazy'; f.tabIndex = -1; f.setAttribute('scrolling', 'no');
    tela.appendChild(f); ajusta(tela);
  };
  const retrato = $('.retrato .post-tela');
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { incorpora(retrato); o.disconnect(); } }, { rootMargin: '300px' }).observe(retrato);

  $$('.car').forEach(car => {
    const itens = $$('.car-item', car), n = itens.length;
    let atual = 0, antes = [], visivel = false, parado = false, x0 = null, arrastou = false;
    const mostra = () => {
      const passo = itens[0].offsetWidth + (innerWidth < 640 ? 10 : 24);
      itens.forEach((el, i) => {
        let d = ((i - atual) % n + n) % n; if (d > n / 2) d -= n;
        el.classList.toggle('sem', antes[i] !== undefined && Math.abs(d - antes[i]) > 1.5); antes[i] = d;
        const a = Math.min(Math.abs(d), 3);
        el.style.transform = `translateX(${d * passo}px) translateY(${a * 9}px) scale(${1 - a * .07}) rotate(${Math.max(-3, Math.min(3, d)) * 1.1}deg)`;
        el.style.zIndex = 10 - Math.abs(Math.round(d));
        el.classList.toggle('centro-car', d === 0);
        el.inert = Math.abs(d) > 2;
        const tela = $('.post-tela', el);
        if (tela && visivel && Math.abs(d) <= 3) incorpora(tela);
      });
    };
    const anda = k => { atual = ((atual + k) % n + n) % n; mostra(); };
    $('.ant', car).onclick = () => anda(-1);
    $('.prox', car).onclick = () => anda(1);
    car.addEventListener('pointerdown', e => { if (!e.target.closest('.seta')) { x0 = e.clientX; arrastou = false; } });
    addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 45) { arrastou = true; anda(dx < 0 ? 1 : -1); } });
    car.addEventListener('pointercancel', () => x0 = null);
    car.addEventListener('click', e => { if (arrastou) { e.stopPropagation(); e.preventDefault(); arrastou = false; } }, true);
    car.addEventListener('dragstart', e => e.preventDefault());
    car.addEventListener('pointerenter', () => parado = true);
    car.addEventListener('pointerleave', () => parado = false);
    car.addEventListener('focusin', () => parado = true);
    car.addEventListener('focusout', () => parado = false);
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) mostra(); }, { rootMargin: '250px' }).observe(car);
    if (!calmo) setInterval(() => { if (visivel && !parado && !document.hidden && !$('#janela').open) anda(1); }, +car.dataset.auto);
    addEventListener('resize', () => { mostra(); $$('.post-tela').forEach(ajusta); });
    mostra();
  });

  /* ================= JANELA ================= */
  const janela = $('#janela'), jCaixa = $('.j-foto', janela), jFoto = $('.j-foto>img', janela), jIlus = $('.j-foto .ilus', janela), faixaMini = $('.j-minis>div', janela), jLegenda = $('.j-legenda', janela);
  let lista = [], pos = 0, fotos = [], iFoto = 0, pedido = 0;
  const ILUS = /assets\/(chaves|contrato|conversa|planta)\./;

  const foto = (i, k = 0) => {
    if (!fotos.length) return;
    iFoto = (i + fotos.length) % fotos.length;
    const [u, legenda] = fotos[iFoto];
    jFoto.src = u; jFoto.alt = legenda || $('#j-titulo').textContent;
    jIlus.hidden = !ILUS.test(u);
    jLegenda.textContent = fotos.length > 1 ? `${iFoto + 1}/${fotos.length}${legenda && legenda.length < 40 ? ' · ' + legenda : ''}` : '';
    if (k && !calmo) jFoto.animate([{ transform: `translateX(${k * 50}px)`, opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
    const botoes = $$('button', faixaMini);
    botoes.forEach((b, j) => b.setAttribute('aria-pressed', j === iFoto));
    if (botoes[iFoto]) {
      const caixa = faixaMini.parentElement.clientWidth, total = faixaMini.scrollWidth;
      const x = Math.max(0, Math.min(total - caixa, botoes[iFoto].offsetLeft - faixaMini.offsetLeft - caixa / 2 + 39));
      faixaMini.style.transform = `translateX(${-x}px)`;
    }
  };
  const poeFotos = l => {
    fotos = l;
    faixaMini.style.transform = '';
    faixaMini.innerHTML = l.length > 1 ? l.map((f, i) => `<button type="button" data-i="${i}" aria-label="Foto ${i + 1}"><img src="${esc(f[0])}" alt="" loading="lazy"></button>`).join('') : '';
    $('.foto-ant', janela).hidden = $('.foto-prox', janela).hidden = l.length < 2;
    foto(0);
  };
  faixaMini.addEventListener('click', e => { const b = e.target.closest('button'); if (b) foto(+b.dataset.i); });
  $('.foto-ant', janela).onclick = () => foto(iFoto - 1, -1);
  $('.foto-prox', janela).onclick = () => foto(iFoto + 1, 1);
  let toque = null;
  jCaixa.addEventListener('pointerdown', e => { if (!e.target.closest('button')) toque = e.clientX; });
  jCaixa.addEventListener('pointerup', e => { if (toque === null) return; const dx = e.clientX - toque; toque = null; if (Math.abs(dx) > 45) foto(iFoto + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); });
  jFoto.draggable = false;

  const encaixa = () => {
    const f = $('iframe', jCaixa); if (!f) return;
    const w = jCaixa.clientWidth, h = jCaixa.clientHeight, k = Math.min(w / 326, h / 470);
    f.style.cssText = `width:326px;height:${Math.round(h / k)}px;left:${(w - 326 * k) / 2}px;transform-origin:0 0;transform:scale(${k})`;
  };
  addEventListener('resize', () => { if (janela.open) encaixa(); });

  const tabela = pares => `<div class="tabela">${pares.filter(p => p[1]).map(([r, v]) => `<div><small>${r}</small><b>${esc(v)}</b></div>`).join('')}</div>`;
  const abreImovel = (x, vez) => {
    janela.classList.add('imovel-aberto');
    $('#j-tag').textContent = `${x.tp} · ${local(x)} · Ref. ${x.r}`;
    $('#j-titulo').textContent = x.t;
    const preco = `<p class="preco">${reais(x.p)}${sufixo(x)}</p>`;
    $('#j-texto').innerHTML = preco + '<p>Carregando os detalhes…</p>';
    poeFotos([[x.img, '']]);
    carrega(x.r).then(d => {
      if (vez !== pedido) return;
      poeFotos(d.fotos);
      const resumo = tabela([['Quartos', x.q || ''], ['Suítes', x.s || ''], ['Banheiros', x.wc || ''], ['Vagas', x.v || ''],
        ['Área', x.a ? x.a.toLocaleString('pt-BR') + ' m²' : ''], ['Terreno', x.tr ? x.tr.toLocaleString('pt-BR') + ' m²' : ''], ['Do mar', !x.m ? '' : x.m <= 10 ? 'Frente mar' : metros(x.m)],
        ['Estágio', x.e], ['Mobília', x.mb], ['Entrega', d.entrega], ['Ano', d.ano], ['Bairro', x.b]]);
      const grupos = d.grupos.map(([n, its]) => `<h4>${esc(n)}</h4><ul class="etiquetas">${its.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`).join('');
      const onde = d.lat ? `<iframe title="Mapa do imóvel" loading="lazy" src="https://www.google.com/maps?q=${d.lat},${d.lng}&z=15&hl=pt-BR&output=embed"></iframe>
        <p><a href="https://www.google.com/maps/dir/?api=1&destination=${d.lat},${d.lng}" target="_blank" rel="noopener">Abrir a rota no Google Maps</a></p><p>Localização aproximada: confirme o endereço com a equipe.</p>` : '';
      const paineis = [['Resumo', resumo + '<p>Valores e disponibilidade sujeitos a alteração.</p>'], ['Descrição', d.desc ? `<p class="descricao">${esc(d.desc)}</p>` : ''], ['Comodidades', grupos], ['Mapa', onde]].filter(p => p[1]);
      $('#j-texto').innerHTML = preco + `<div class="j-abas" role="tablist">${paineis.map((p, i) => `<button type="button" role="tab" aria-selected="${!i}" data-aba="${i}">${p[0]}</button>`).join('')}</div><div class="j-painel" role="tabpanel">${paineis[0][1]}</div>`;
      $('.j-abas').onclick = ev => {
        const b = ev.target.closest('[data-aba]'); if (!b) return;
        $$('.j-abas button').forEach(o => o.setAttribute('aria-selected', o === b));
        const p = $('.j-painel'); p.innerHTML = paineis[+b.dataset.aba][1]; p.style.animation = 'none'; void p.offsetWidth; p.style.animation = '';
      };
    }).catch(() => { if (vez === pedido) $('#j-texto').innerHTML = preco + '<p>Não foi possível carregar os detalhes agora. Chame no WhatsApp que a equipe envia.</p>'; });
  };

  const preenche = () => {
    const c = lista[pos], vez = ++pedido;
    $('iframe', jCaixa)?.remove();
    janela.classList.remove('com-post', 'imovel-aberto');
    jFoto.hidden = false;
    const x = c.dataset.ref && IM.find(i => i.r === c.dataset.ref);
    const post = c.dataset.post !== undefined ? D.posts[+c.dataset.post] : c.dataset.postCodigo ? D.posts.find(p => c.dataset.postCodigo.endsWith(p.codigo)) || { tipo: c.dataset.postCodigo.split('/')[0], codigo: c.dataset.postCodigo.split('/')[1], texto: '' } : null;
    const titulo = x ? x.t : c.dataset.titulo || $('h3', c).textContent;
    let msg = `Olá! Vi no site "${titulo}" e quero saber mais.`;
    if (x) { msg = `Olá! Tenho interesse no imóvel ref. ${x.r} (${x.t}). Vi no site.`; abreImovel(x, vez); }
    else {
      $('#j-titulo').textContent = titulo;
      $('#j-tag').textContent = post ? '@patriciaclaudino_' : (c.dataset.tag || '');
      if (post) {
        janela.classList.add('com-post'); poeFotos([]); faixaMini.innerHTML = ''; jFoto.hidden = true; jIlus.hidden = true; jLegenda.textContent = '';
        $('.foto-ant', janela).hidden = $('.foto-prox', janela).hidden = true;
        const f = document.createElement('iframe');
        f.src = endereco(post) + 'embed/'; f.title = titulo; f.setAttribute('scrolling', 'no'); jCaixa.appendChild(f);
        requestAnimationFrame(() => requestAnimationFrame(encaixa));
        $('#j-texto').innerHTML = `<p>${esc(post.texto)}</p><p><a href="${endereco(post)}" target="_blank" rel="noopener">Abrir no Instagram para curtir e comentar</a></p>`;
      } else {
        $('#j-texto').innerHTML = $('.det', c).innerHTML;
        poeFotos(c.dataset.fotos.split(' ').map(u => [u, '']));
      }
    }
    $('#j-zap').href = zap(msg); $('#j-zap').target = '_blank'; $('#j-zap').rel = 'noopener';
    $('.j-nav', janela).hidden = lista.length < 2;
    $('.j-corpo', janela).scrollTop = 0;
  };
  const abre = c => {
    lista = $$(`[data-abre][data-grupo="${c.dataset.grupo}"]`); pos = lista.indexOf(c);
    preenche(); janela.showModal(); raiz.classList.add('travado'); lenis?.stop(); requestAnimationFrame(() => foto(iFoto));
  };
  const vira = k => { pos = (pos + k + lista.length) % lista.length; preenche(); if (!calmo) $('.j-caixa', janela).animate([{ transform: `translateX(${k * 36}px)`, opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }); };
  document.addEventListener('click', e => {
    if (e.target.closest('a,input,select,label,dialog,.coracao,.troca')) return;
    const c = e.target.closest('[data-abre]'); if (c) abre(c);
  });
  janela.addEventListener('click', e => {
    const f = e.target.closest('[data-filtro]');
    if (f) { const filtro = JSON.parse(f.dataset.filtro); janela.close(); aplica(filtro, true); setTimeout(vaiBusca, 80); return; }
    if (e.target === janela) janela.close();
  });
  $('.j-fechar', janela).onclick = () => janela.close();
  $('.j-ant', janela).onclick = () => vira(-1);
  $('.j-prox', janela).onclick = () => vira(1);
  janela.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') foto(iFoto - 1, -1); if (e.key === 'ArrowRight') foto(iFoto + 1, 1); });
  janela.addEventListener('close', () => { pedido++; raiz.classList.remove('travado'); $('iframe', jCaixa)?.remove(); lenis?.start(); });

  /* ---------- pedido ---------- */
  $('#pedido').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target), l = (r, v) => v ? `\n${r}: ${v}` : '';
    open(zap(`Olá! ${f.get('modo')}.${l('Nome', f.get('nome'))}${l('Tipo', f.get('tipo'))}${l('Bairro', f.get('bairro'))}${l('Valor', f.get('valor'))}${l('Detalhes', f.get('obs'))}`), '_blank', 'noopener');
  });

  /* ---------- menu e topo ---------- */
  const topo = $('.topo'), menu = $('#menu'), sand = $('.sanduiche');
  const fechaMenu = () => { menu.classList.remove('aberto'); sand.setAttribute('aria-expanded', 'false'); };
  sand.onclick = () => sand.setAttribute('aria-expanded', menu.classList.toggle('aberto'));
  document.addEventListener('click', e => { if (!e.target.closest('.sanduiche')) fechaMenu(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') fechaMenu(); });
  const rola = () => { topo.classList.toggle('rolou', scrollY > 30); $('.progresso').style.transform = `scaleX(${scrollY / Math.max(1, raiz.scrollHeight - innerHeight)})`; };
  addEventListener('scroll', rola, { passive: true }); rola();
  const marca = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('a', menu).forEach(a => a.classList.toggle('ativo', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section, footer').forEach(s => marca.observe(s));

  /* ---------- celular: barra que mostra a posição em cada faixa que desliza ---------- */
  const FAIXAS = '.resultados, .pista, .linha ol, #itapoa .quatro';
  $$(FAIXAS).forEach(t => {
    t.insertAdjacentHTML('afterend', '<div class="posicao" aria-hidden="true"><i><b></b></i><span>Deslize →</span></div>');
    const p = t.nextElementSibling;
    const mede = () => {
      const total = t.scrollWidth || 1, ve = t.clientWidth;
      p.hidden = total - ve < 8;
      p.style.setProperty('--tam', `${ve / total * 100}%`);
      p.style.setProperty('--ini', `${t.scrollLeft / total * 100}%`);
    };
    t.addEventListener('scroll', mede, { passive: true });
    new ResizeObserver(mede).observe(t);
    medidas.push(mede);
  });

  opcoesRapida();
  busca();

  /* ================= MOVIMENTO ================= */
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
  const entre = (alvo, de, ate = {}, st = {}) => gsap.fromTo(alvo, curto(de), { x: 0, y: 0, xPercent: 0, yPercent: 0, scale: 1, rotate: 0, rotateX: 0, rotateY: 0, ease: 'none', ...ate, scrollTrigger: { trigger: st.trigger || alvo, start: 'top 98%', end: 'top 62%', scrub: .6, ...st } });

  gsap.from('.hero-texto>*', { y: 46, opacity: 0, duration: 1.1, stagger: .12, ease: 'power3.out', delay: .1 });
  gsap.from('.busca-rapida', { y: 60, duration: 1, ease: 'back.out(1.4)', delay: .35, clearProps: 'transform' });
  gsap.from('.fato', { y: 70, scale: .92, duration: 1, stagger: .09, ease: 'back.out(1.5)', delay: .5, clearProps: 'transform' });
  gsap.to('.hero-midia', { yPercent: 14, scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-texto', { y: -60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.fromTo('.faixa', { xPercent: 0 }, { xPercent: -1.4, ease: 'none', scrollTrigger: { trigger: '.faixa', start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.onda').forEach(o => gsap.fromTo(o, { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: o.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

  $$('.cabeca').forEach(h => {
    if (h.closest('.lane') && matchMedia('(min-width:901px) and (min-height:560px)').matches) return;
    entre($('.sobre', h), { x: -70 }, {}, { trigger: h });
    entre($('.titulo', h), { x: -110, rotate: 1.5, transformOrigin: '0 100%' }, {}, { trigger: h, end: 'top 66%' });
    entre($('.chamada', h), { x: 90 }, {}, { trigger: h, end: 'top 62%' });
  });
  entre('.filtros', { y: 80, scale: .94 }, {}, { end: 'top 70%' });
  $$('#selecoes .cartao').forEach((c, i) => entre(c, { y: 90 + (i % 3) * 50, rotate: (i % 3 - 1) * 4 }));
  if (celular.matches) $$('.pista, .linha ol, #itapoa .quatro').forEach(t => entre(t, { x: 90 }, {}, { end: 'top 66%' }));
  else $$('#itapoa .cartao').forEach((c, i) => entre(c, { y: 70 + i * 40, rotate: (i % 2 ? 4 : -4) }));
  $$('.cartao-foto img').forEach(i => {
    if (i.closest('.pista') || i.closest('.pilha') || i.closest('.resultados')) return;
    gsap.fromTo(i, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: i.closest('.cartao'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  if (!celular.matches) $$('.passo').forEach((p, i) => {
    const lado = matchMedia('(max-width:900px)').matches ? 1 : (i % 2 ? 1 : -1);
    entre($('.cartao', p), { x: lado * 90, rotate: lado * 3 }, {}, { trigger: p });
    entre($('.marca', p), { y: 90, scale: .6 }, {}, { trigger: p, end: 'top 45%' });
  });
  const linha = $('.linha');
  gsap.fromTo('.trilha i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: linha, start: 'top 55%', end: 'bottom 55%', scrub: true } });
  gsap.fromTo('.trilha b', { top: '0%' }, { top: '100%', ease: 'none', scrollTrigger: { trigger: linha, start: 'top 55%', end: 'bottom 55%', scrub: true } });
  entre('.retrato', { x: -90, rotate: -4 }, {}, { trigger: '.quem-grade' });
  $$('.quem-cartoes .cartao').forEach((c, i) => entre(c, { x: 80 + i * 30, rotate: 2 }));
  entre('.pedido', { y: 90, scale: .92 });
  entre('.car-insta', { x: 220 }, {}, { end: 'top 55%' });
  entre('.car-aval', { x: -220 }, {}, { end: 'top 55%' });
  entre('.contato', { x: -80, rotate: -2 }, {}, { trigger: '.pe' });
  entre('.mapa', { x: 80, rotate: 2 }, {}, { trigger: '.pe' });
  $$('.centro .botao:not(#mostrar-mais)').forEach(b => gsap.fromTo(b, { scale: .8 }, { scale: 1, ease: 'back.out(2)', duration: .8, scrollTrigger: { trigger: b.parentElement, start: 'top 92%', toggleActions: 'play none none reverse' } }));

  const mm = gsap.matchMedia();
  mm.add('(min-width:901px) and (min-height:560px)', () => {
    raiz.classList.add('pista-on');
    const pista = $('.pista');
    const dist = () => Math.max(0, pista.scrollWidth - raiz.clientWidth);
    const anda = gsap.to(pista, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.pista-janela', start: 'top top', end: () => '+=' + dist() * 1.1, pin: true, scrub: .5, invalidateOnRefresh: true, anticipatePin: 1, refreshPriority: 1 } });
    $$('.cartao', pista).forEach(c => gsap.fromTo($('img', c), { xPercent: -5, scale: 1.14 }, { xPercent: 5, scale: 1.14, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: anda, start: 'left right', end: 'right left', scrub: true } }));
    gsap.from('.pista .cartao', { y: 120, rotate: 5, stagger: .08, ease: 'power3.out', duration: .9, clearProps: 'transform', scrollTrigger: { trigger: '.pista-janela', start: 'top 60%' } });
    return () => { raiz.classList.remove('pista-on'); gsap.set(pista, { clearProps: 'transform' }); };
  });
  mm.add('(min-width:640px) and (max-width:900px), (min-width:640px) and (max-height:559px)', () => { $$('.pista .cartao').forEach((c, i) => entre(c, { x: (i % 2 ? 1 : -1) * 70, rotate: (i % 2 ? 3 : -3) })); });
  mm.add('(min-width:801px) and (min-height:540px)', () => {
    const itens = $$('.pilha-item');
    itens.forEach((el, i) => {
      gsap.fromTo($('img', el), { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 20%', scrub: true } });
      entre($('.cartao-texto', el), { x: 90 }, {}, { trigger: el, end: 'top 30%' });
      if (itens[i + 1]) gsap.fromTo($('.cartao', el), { scale: 1, filter: 'brightness(1)' }, { scale: .93, filter: 'brightness(.86)', immediateRender: false, ease: 'none', scrollTrigger: { trigger: itens[i + 1], start: 'top 85%', end: 'top 20%', scrub: true } });
    });
  });
  mm.add('(max-width:800px), (max-height:539px)', () => { $$('.pilha .cartao').forEach((c, i) => entre(c, { x: (i % 2 ? 1 : -1) * 60, scale: .9 })); });

  ScrollTrigger.sort(); ScrollTrigger.refresh();
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
