/* Dimon — comportamento da página: cabeçalho, fichas dos projetos, seção Peças, viagem do Método e contato. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* cabeçalho: depois do topo ganha fundo e encolhe; some quando a página desce e volta ao primeiro gesto para cima.
     Fica sempre à vista no topo da página, com o foco do teclado dentro dele, com uma ficha aberta
     e para quem pede menos movimento. */
  var top = $('#top');
  /* a dica do topo sai assim que a página rola: com o palco preso, ela passaria por cima dos cartões */
  var dica = $('#dica');
  var TOPO = 40, FOLGA_DESCE = 10, FOLGA_SOBE = 4;   /* px: as folgas evitam que o tremor do dedo faça o cabeçalho piscar */
  var yAntes = Math.max(0, window.scrollY), yVirada = yAntes, descendo = false;
  function focoNoTopo() {
    var a = document.activeElement;
    if (!a || a === document.body || !top.contains(a)) return false;
    try { return a.matches(':focus-visible'); } catch (e) { return true; }
  }
  function onScroll() {
    /* o elástico do fim da página (iOS) não conta como subida */
    var y = Math.min(Math.max(0, window.scrollY), Math.max(0, doc.scrollHeight - window.innerHeight));
    top.classList.toggle('rolou', y > TOPO);
    if (dica) dica.classList.toggle('some', y > 60);
    /* o sentido conta desde a última virada, também dentro do topo: quem desce do alto da página
       vê o cabeçalho sair de uma vez, sem a faixa opaca aparecer antes */
    if (y !== yAntes && (y > yAntes) !== descendo) { descendo = y > yAntes; yVirada = yAntes; }
    if (reduce || y <= TOPO || focoNoTopo()) top.classList.remove('recolhe');
    else if (!doc.classList.contains('ficha-aberta') && y !== yAntes) {
      if (descendo && y - yVirada > FOLGA_DESCE) top.classList.add('recolhe');
      else if (!descendo && yVirada - y > FOLGA_SOBE) top.classList.remove('recolhe');
    }
    yAntes = y;
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  /* quem chega ao cabeçalho pelo teclado o traz de volta */
  top.addEventListener('focusin', function () { if (focoNoTopo()) top.classList.remove('recolhe'); });

  /* fichas dos projetos: abrem pelo clique num cartaz da hélice, pelo botão do Ateliê e pelas linhas de Peças */
  var fichas = null;
  if (window.DimonProjetos) {
    fichas = DimonProjetos.montar({
      onde: document.body,
      imagem: function (nome) { return 'cards/' + nome + '.jpg'; },
      palco: $('#palco'),
      gatilhos: [$('#verProjetos')],
      travar: function (sim) { doc.classList.toggle('ficha-aberta', !!sim); }
    });
  }

  /* peças: uma linha por projeto, criada da mesma lista das fichas. Nenhum texto é digitado de novo,
     e tudo entra por textContent. Cada linha é um botão que abre a ficha do projeto. */
  var pecasLista = $('#pecasLista'), pecasSec = $('#pecas');
  if (pecasLista && fichas) {
    DimonProjetos.lista.forEach(function (p, i) {
      var li = document.createElement('li'), bt = document.createElement('button');
      bt.type = 'button'; bt.className = 'peca';
      [['peca-n', (i < 9 ? '0' : '') + (i + 1)], ['peca-t', p.titulo], ['peca-c', p.categoria], ['peca-f', p.frase]].forEach(function (c) {
        var sp = document.createElement('span'); sp.className = c[0]; sp.textContent = c[1]; bt.appendChild(sp);
      });
      bt.addEventListener('click', function () { fichas.abrir(i); });
      li.appendChild(bt); pecasLista.appendChild(li);
    });
  } else if (pecasSec) {
    /* sem a lista não há o que mostrar: a seção e o seu link do menu saem */
    pecasSec.hidden = true;
    $$('a[href="#pecas"]').forEach(function (a) { a.hidden = true; });
  }

  /* método: a seção trava e os passos vêm do fundo, um a um, atravessando a tela */
  if (!reduce && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    doc.classList.add('viagem');
    var passos = $$('.passos li');
    var tl = gsap.timeline({ scrollTrigger: {
      trigger: '.metodo .wrap', start: 'top top', end: function () { return '+=' + Math.round(innerHeight * 3); },
      pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true
    } });
    passos.forEach(function (li, i) {
      var last = i === passos.length - 1;
      tl.fromTo(li, i === 0 ? { z: -700, opacity: 0.35 } : { z: -1600, opacity: 0 }, { z: 0, opacity: 1, duration: 0.45, ease: 'power2.out' }, i);
      if (!last) tl.fromTo(li, { z: 0, opacity: 1 }, { z: 640, opacity: 0, duration: 0.4, ease: 'power2.in', immediateRender: false }, i + 0.7);
    });
    tl.fromTo('#trilhoFill', { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: 3.45 }, 0);
    tl.fromTo('.condicoes', { opacity: 0 }, { opacity: 1, duration: 0.3 }, 3.3);
    tl.to({}, { duration: 0.3 });
    /* névoa entre um passo e o seguinte; foco de profundidade nos passos */
    var nevoa = $('.nevoa');
    passos.forEach(function (li, i) {
      var last = i === passos.length - 1;
      tl.fromTo(li, { filter: i === 0 ? 'blur(4px)' : 'blur(10px)' }, { filter: 'blur(0px)', duration: 0.45, ease: 'power2.out' }, i);
      if (last) return;
      tl.fromTo(li, { filter: 'blur(0px)' }, { filter: 'blur(8px)', duration: 0.4, ease: 'power2.in', immediateRender: false }, i + 0.7);
      if (nevoa) {
        tl.fromTo(nevoa, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1.3, duration: 0.4, ease: 'power1.in', immediateRender: false }, i + 0.6);
        tl.to(nevoa, { opacity: 0, scale: 2.2, duration: 0.45, ease: 'power1.out' }, i + 1);
      }
    });
    /* campo de peças em profundidade: vêm do fundo e passam pelo observador */
    var fundo = $('.fundo');
    if (fundo) {
      var seed = 7, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      var tons = ['var(--surface-3)', 'var(--ink)', 'var(--accent)', 'var(--surface-3)', 'var(--accent-dim)'];
      for (var n = 0; n < 26; n++) {
        var pc = document.createElement('i'), sz = 6 + Math.round(rnd() * 10), ang = rnd() * Math.PI * 2, rad = 14 + rnd() * 30;
        pc.style.cssText = 'width:' + sz + 'px;height:' + sz + 'px;left:' + (50 + Math.cos(ang) * rad).toFixed(1) + '%;top:' + (50 + Math.sin(ang) * rad * 0.8).toFixed(1) + '%;background:' + tons[n % 5];
        fundo.appendChild(pc);
        var t0 = rnd() * 2.5, d = 1 + rnd() * 0.3, rot = rnd() * 90;
        tl.fromTo(pc, { z: -2000, rotation: rot }, { z: 640, rotation: rot + 60, duration: d, ease: 'power1.in' }, t0);
        tl.fromTo(pc, { opacity: 0 }, { opacity: 0.75, duration: d * 0.35 }, t0);
        tl.to(pc, { opacity: 0, duration: d * 0.2 }, t0 + d * 0.8);
      }
    }
    addEventListener('load', function () { ScrollTrigger.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }

  /* contato: copiar o endereço */
  var copyBtn = $('#copyBtn'), copied = $('#copied'), nota = $('#fechoNota');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    var mail = copyBtn.getAttribute('data-mail');
    var ok = function () {
      nota.hidden = true; copied.textContent = 'Endereço copiado: ' + mail;
      setTimeout(function () { copied.textContent = ''; nota.hidden = false; }, 4000);
    };
    var falha = function () { nota.hidden = true; copied.textContent = 'Escreva para ' + mail; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(mail).then(ok, falha); else falha();
  });
})();
