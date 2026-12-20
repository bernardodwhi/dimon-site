/* Dimon — a prateleira de Peças: os cartazes que giravam na hélice do topo descem em fila,
   ainda curvos e girando, e pousam um a um numa prateleira, já retos. Um cartaz por projeto.
   A descida acompanha a rolagem da página. Com o mouse, o cartaz apontado se adianta; o clique abre a ficha,
   pela mesma linha do índice em texto que fica logo abaixo (o índice continua sendo o caminho de teclado).
   As contas de arranjo e de pose são funções puras, exportadas para a conferência fora do navegador. */
import * as THREE from 'three';

export const CW = 1, CH = 1.3, PASSO_Y = 1.8, TABUA = 0.05, FUNDO_TABUA = 0.46, INCLINA = 0.09, FOV = 26;
/* a etiqueta de cada cartaz, pendurada na frente da tábua: largura, altura e folga abaixo da tábua */
export const ETIQ_L = 1.26, ETIQ_A = 0.15, ETIQ_FOLGA = 0.05;

/* o cartaz que representa o projeto na prateleira, quando não é a capa da ficha: aqui vale a assinatura ou o ícone,
   que se leem melhor em tamanho pequeno do que um recorte de tela. Só vale se o cartaz for mesmo do projeto. */
const ROSTO = { 'legal-tape': 'legal-tape-assinatura', bmyguide: 'bmyguide-icone' };
export function rostoDe(p) {
  const r = ROSTO[p.id];
  return r && Array.isArray(p.cartazes) && p.cartazes.indexOf(r) >= 0 ? r : p.capa;
}

/* quantos cartazes em cada prateleira: duas prateleiras em telas largas, três em telas estreitas */
export function linhasPara(n, aspecto) {
  if (aspecto >= 1.25) return [Math.ceil(n / 2), Math.floor(n / 2)].filter(Boolean);
  const b = Math.floor(n / 3), r = n % 3;
  return (r === 1 ? [b, b + 1, b] : r === 2 ? [b + 1, b, b + 1] : [b, b, b]).filter(Boolean);
}

/* onde cada cartaz pousa (o ponto é o meio da base do cartaz) e de onde a câmera olha */
export function arranjo(n, aspecto, larguraPx) {
  const linhas = linhasPara(n, aspecto), R = linhas.length, largas = aspecto >= 1.25;
  /* as etiquetas só entram onde dá para ler: telas largas, com a cena a partir de 1000 px */
  const etiquetas = largas && (larguraPx || 0) >= 1000, rodape = etiquetas ? ETIQ_FOLGA + ETIQ_A + 0.08 : 0;
  const vao = largas ? 0.34 : 0.2, margem = largas ? 0.55 : 0.3;
  const tabuas = linhas.map((_, r) => ((R - 1) / 2 - r) * PASSO_Y - CH / 2);
  const alvos = [];
  linhas.forEach((m, r) => { for (let j = 0; j < m; j++) alvos.push({ x: (j - (m - 1) / 2) * (CW + vao), y: tabuas[r], z: -0.06, linha: r }); });
  const largura = Math.max(...linhas) * (CW + vao) - vao + 2 * margem, altura = R * PASSO_Y + 0.6 + rodape;
  const topo = tabuas[0] + CH, base = tabuas[R - 1] - TABUA - rodape, centroY = (topo + base) / 2;
  const t = Math.tan((FOV * Math.PI) / 360);
  const dist = Math.max(altura / 2 / t, largura / 2 / (t * aspecto));
  return {
    linhas, tabuas, alvos, largura, altura, centroY, dist, etiquetas, vao, camY: tabuas[0] + 1.3,
    /* os cartazes chegam de cima e da direita, o lado em que a hélice fica no topo da página */
    origem: { x: largura * 0.24, y: altura / 2 + 0.9, z: 0.9 },
  };
}

/* quanto do caminho o cartaz i já fez, dado o avanço geral P (0 a 1): cada um sai um pouco depois do anterior */
export function avanco(i, n, P) {
  const s = 0.16;
  return Math.min(1, Math.max(0, P * (1 + (n - 1) * s) - i * s));
}

/* a pose do cartaz i quando já fez q do caminho (0 = saindo da hélice, 1 = pousado) */
export function pose(i, q, alvo, origem) {
  const e = 1 - Math.pow(1 - q, 3);
  const fi = (1 - q) * (Math.PI * 2.2 + i * 0.63), raio = 0.95 * (1 - q);
  return {
    x: origem.x + (alvo.x - origem.x) * e + Math.sin(fi) * raio,
    y: origem.y + (alvo.y - origem.y) * e,
    z: origem.z + (alvo.z - origem.z) * e + Math.cos(fi) * raio,
    rotY: fi,
    rotX: -INCLINA * e,
    rotZ: (1 - e) * 0.22 * Math.sin(i * 1.7),
    curva: Math.pow(1 - q, 1.5) / 2.1,
    opacidade: Math.min(1, q / 0.12),
  };
}

/* curva um ponto do cartaz como na hélice: k é o inverso do raio; k = 0 deixa o cartaz reto */
export function curvar(x0, k) {
  if (k < 1e-4) return [x0, 0];
  const R = 1 / k, th = x0 * k;
  return [Math.sin(th) * R, Math.cos(th) * R - R];
}

if (typeof document !== 'undefined') preparar();

function preparar() {
  const caixa = document.getElementById('prateleira'), tela = document.getElementById('prateleiraTela');
  const legenda = document.getElementById('prateleiraLegenda');
  const projetos = (window.DimonProjetos && window.DimonProjetos.lista) || [];
  const linhasIndice = Array.from(document.querySelectorAll('#pecasLista .peca'));
  if (!caixa || !tela) return;
  /* sem projetos, ou sem as linhas do índice (que abrem as fichas), a prateleira não tem o que fazer */
  if (!projetos.length || linhasIndice.length !== projetos.length) { caixa.hidden = true; return; }
  let renderer = null;
  try { renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }
  if (!renderer) { caixa.hidden = true; return; }
  iniciar(renderer, caixa, tela, legenda, projetos, linhasIndice);
}

function iniciar(renderer, caixa, tela, legenda, projetos, linhasIndice) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = projetos.length;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x12110f, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 2, 0.1, 80);
  let arr = null, pedido = false, visivel = false, antes = 0;

  function pedir() { if (pedido || !visivel || document.hidden) return; pedido = true; requestAnimationFrame(quadro); }

  /* um clarão suave atrás das prateleiras, para os cartazes escuros não sumirem no fundo da página */
  const clarao = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: degrade((g, c) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(241,237,228,.13)'); r.addColorStop(0.55, 'rgba(241,237,228,.05)'); r.addColorStop(1, 'rgba(241,237,228,0)');
    g.fillStyle = r; g.fillRect(0, 0, c.width, c.height);
  }), transparent: true, depthWrite: false }));
  clarao.position.z = -0.7; clarao.renderOrder = -2; scene.add(clarao);

  /* a sombra de apoio de cada cartaz sobre a tábua */
  const texSombra = degrade((g, c) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(0,0,0,.6)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, c.width, c.height);
  });

  function degrade(pinta) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    pinta(c.getContext('2d'), c);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  /* tábuas: caixas compridas, mais claras em cima do que na frente */
  const corTabua = [0x1e1c19, 0x1e1c19, 0x35322c, 0x141311, 0x211f1c, 0x1e1c19].map((c) => new THREE.MeshBasicMaterial({ color: c }));
  const corFilete = new THREE.MeshBasicMaterial({ color: 0x6f6a5f });
  const tabuas = new THREE.Group(); scene.add(tabuas);

  /* cartazes */
  const cartas = [], alvosRaio = [];
  projetos.forEach((p, i) => {
    const g = new THREE.PlaneGeometry(CW, CH, 14, 1); g.translate(0, CH / 2, 0);
    const pos = g.attributes.position, x0 = new Float32Array(pos.count);
    for (let k = 0; k < pos.count; k++) x0[k] = pos.getX(k);
    const mat = new THREE.MeshBasicMaterial({ color: 0x1a1916, transparent: true, opacity: 0 });
    const frente = new THREE.Mesh(g, mat);
    /* o verso mostra a mesma imagem, desespelhada e mais escura, como na hélice */
    const gv = new THREE.BufferGeometry(); gv.setAttribute('position', pos); gv.setIndex(g.index);
    const uv = g.attributes.uv.clone(); for (let k = 0; k < uv.count; k++) uv.setX(k, 1 - uv.getX(k)); gv.setAttribute('uv', uv);
    const matV = new THREE.MeshBasicMaterial({ color: 0x1a1916, side: THREE.BackSide, transparent: true, opacity: 0 });
    const verso = new THREE.Mesh(gv, matV);
    frente.userData.i = i; verso.userData.i = i; alvosRaio.push(frente, verso);
    const grupo = new THREE.Group(); grupo.rotation.order = 'YXZ'; grupo.add(frente, verso); scene.add(grupo);
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(CW * 1.25, 0.42), new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, opacity: 0, depthWrite: false }));
    sombra.rotation.x = -Math.PI / 2; sombra.renderOrder = -1; scene.add(sombra);
    /* a etiqueta: número em vermelhão e nome do projeto, desenhados numa tela 2D e pendurados na frente da tábua */
    const matE = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    const etiq = new THREE.Mesh(new THREE.PlaneGeometry(ETIQ_L, ETIQ_A), matE); etiq.visible = false; scene.add(etiq);
    cartas.push({ grupo, frente, verso, mat, matV, pos, x0, sombra, etiq, matE, k: -1, h: 0, d: 0, temImagem: false });

    /* a imagem do cartaz ganha um fio claro na borda, para todo cartaz ler como objeto, também os de fundo escuro */
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0);
      const fio = Math.max(2, Math.round(c.width * 0.008));
      x.strokeStyle = 'rgba(241,237,228,.26)'; x.lineWidth = fio; x.strokeRect(fio / 2, fio / 2, c.width - fio, c.height - fio);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      mat.map = t; matV.map = t; mat.color.set(0xffffff); matV.color.set(0x9a9690);
      mat.needsUpdate = true; matV.needsUpdate = true; cartas[i].temImagem = true; pedir();
    };
    img.src = 'cards/' + rostoDe(p) + '.jpg';
  });

  /* as etiquetas esperam a fonte da página; se ela não vier, saem na fonte do sistema */
  function etiquetar() {
    projetos.forEach((p, i) => {
      const c = document.createElement('canvas'); c.width = 840; c.height = 100;
      const x = c.getContext('2d'), num = (i < 9 ? '0' : '') + (i + 1), nome = String(p.titulo).toUpperCase();
      let corpo = 44;
      const fonte = () => { x.font = '600 ' + corpo + 'px "Hanken Grotesk", system-ui, sans-serif'; };
      fonte(); if ('letterSpacing' in x) x.letterSpacing = '5px';
      x.textBaseline = 'middle';
      let wn = x.measureText(num).width + 26;
      while (corpo > 26 && wn + x.measureText(nome).width > c.width - 8) { corpo -= 2; fonte(); wn = x.measureText(num).width + 26; }
      x.fillStyle = '#FF5A2B'; x.fillText(num, 4, 52);
      x.fillStyle = '#C3BDB0'; x.fillText(nome, 4 + wn, 52);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      if (cartas[i].matE.map) cartas[i].matE.map.dispose();
      cartas[i].matE.map = t; cartas[i].matE.needsUpdate = true;
    });
    pedir();
  }
  if (document.fonts && document.fonts.load) document.fonts.load('600 44px "Hanken Grotesk"').then(etiquetar, etiquetar); else etiquetar();

  function medir() {
    const w = tela.clientWidth, h = tela.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const antigo = arr ? arr.linhas.join() : '';
    arr = arranjo(N, camera.aspect, w);
    if (arr.linhas.join() !== antigo) {
      while (tabuas.children.length) { const m = tabuas.children.pop(); m.geometry.dispose(); }
      arr.tabuas.forEach((y) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(80, TABUA, FUNDO_TABUA), corTabua); m.position.set(0, y - TABUA / 2, 0); tabuas.add(m);
        /* um filete claro na quina da frente, onde a luz pegaria */
        const f = new THREE.Mesh(new THREE.BoxGeometry(80, 0.007, 0.004), corFilete); f.position.set(0, y - 0.0035, FUNDO_TABUA / 2 + 0.002); tabuas.add(f);
      });
    }
    clarao.scale.set(arr.largura * 1.5, arr.altura * 1.35, 1); clarao.position.y = arr.centroY;
    pedir();
  }

  /* estado */
  let P = reduce ? 1 : 0, apontado = -1, mx = 0, my = 0, cx = 0, cy = 0;
  let x0p = 0, y0p = 0, t0p = 0, tRaio = 0;
  const texto0 = legenda ? legenda.textContent : '';

  /* a descida acompanha a rolagem: começa quando a prateleira entra por baixo e termina com ela no terço de cima da tela */
  function alvoP() {
    if (reduce) return 1;
    const b = caixa.getBoundingClientRect(), vh = window.innerHeight || 1;
    return Math.min(1, Math.max(0, (vh * 0.92 - b.top) / (vh * 0.6)));
  }

  function apontar(i) {
    if (i === apontado) return;
    if (apontado >= 0 && linhasIndice[apontado]) linhasIndice[apontado].classList.remove('ativa');
    apontado = i;
    if (i >= 0 && linhasIndice[i]) linhasIndice[i].classList.add('ativa');
    if (legenda) legenda.textContent = i >= 0 ? (i < 9 ? '0' : '') + (i + 1) + ' · ' + projetos[i].titulo + ' · ' + projetos[i].categoria : texto0;
    caixa.classList.toggle('aponta', i >= 0);
    pedir();
  }

  const raio = new THREE.Raycaster(), ponto = new THREE.Vector2();
  function cartazEm(e) {
    const b = tela.getBoundingClientRect(); if (!b.width || !b.height) return -1;
    ponto.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    raio.setFromCamera(ponto, camera);
    const hit = raio.intersectObjects(alvosRaio, false);
    /* só vale cartaz que já pousou */
    for (let k = 0; k < hit.length; k++) { const i = hit[k].object.userData.i; if (avanco(i, N, P) >= 1) return i; }
    return -1;
  }

  caixa.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const b = tela.getBoundingClientRect();
    mx = ((e.clientX - b.left) / (b.width || 1)) * 2 - 1; my = ((e.clientY - b.top) / (b.height || 1)) * 2 - 1;
    const agora = performance.now();
    if (agora - tRaio > 50) { tRaio = agora; apontar(cartazEm(e)); }
    pedir();
  });
  caixa.addEventListener('pointerleave', () => { mx = 0; my = 0; apontar(-1); });
  caixa.addEventListener('pointerdown', (e) => { x0p = e.clientX; y0p = e.clientY; t0p = performance.now(); });
  caixa.addEventListener('pointerup', (e) => {
    /* toque curto e sem arrasto: abre a ficha do cartaz tocado, pela linha dele no índice */
    if (Math.hypot(e.clientX - x0p, e.clientY - y0p) > 8 || performance.now() - t0p > 600) return;
    const i = cartazEm(e);
    if (i >= 0 && linhasIndice[i]) linhasIndice[i].click();
  });

  /* o índice em texto conversa com a prateleira: a linha apontada ou em foco adianta o cartaz dela */
  const lista = document.getElementById('pecasLista');
  if (lista) {
    const de = (e) => { const bt = e.target && e.target.closest ? e.target.closest('.peca') : null; return bt ? linhasIndice.indexOf(bt) : -1; };
    lista.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') apontar(de(e)); });
    lista.addEventListener('pointerleave', () => apontar(-1));
    lista.addEventListener('focusin', (e) => apontar(de(e)));
    lista.addEventListener('focusout', () => apontar(-1));
  }

  addEventListener('scroll', pedir, { passive: true });
  new ResizeObserver(medir).observe(tela);
  new IntersectionObserver((es) => { visivel = es[0].isIntersecting; if (visivel) { antes = 0; pedir(); } }, { rootMargin: '20% 0px' }).observe(caixa);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { antes = 0; pedir(); } });
  medir();

  function quadro(t) {
    pedido = false;
    if (!arr) return;
    const dt = antes ? Math.min(0.05, (t - antes) / 1000) : 0.016; antes = t;
    let vivo = false;

    /* o avanço geral persegue o alvo da rolagem, sem saltar: quem chega pelo menu ainda vê a descida */
    const alvo = alvoP(), dP = alvo - P, passo = 0.95 * dt;
    if (Math.abs(dP) > 1e-4) { P += Math.max(-passo, Math.min(passo, dP)); vivo = true; } else P = alvo;

    for (let i = 0; i < N; i++) {
      const c = cartas[i], q = avanco(i, N, P), a = arr.alvos[i], s = pose(i, q, a, arr.origem);
      const hAlvo = i === apontado && q >= 1 ? 1 : 0, dAlvo = apontado >= 0 && i !== apontado ? 1 : 0;
      if (reduce) { c.h = hAlvo; c.d = dAlvo; } else {
        c.h += (hAlvo - c.h) * Math.min(1, dt * 9); c.d += (dAlvo - c.d) * Math.min(1, dt * 7);
        if (Math.abs(hAlvo - c.h) > 0.003 || Math.abs(dAlvo - c.d) > 0.003) vivo = true;
      }
      /* o apontado se adianta e se apruma; os outros escurecem um pouco */
      c.grupo.position.set(s.x, s.y + 0.06 * c.h, s.z + 0.2 * c.h);
      c.grupo.rotation.set(s.rotX * (1 - 0.7 * c.h), s.rotY, s.rotZ);
      c.grupo.scale.setScalar(1 + 0.04 * c.h);
      if (Math.abs(s.curva - c.k) > 1e-5) {
        for (let k = 0; k < c.pos.count; k++) { const xz = curvar(c.x0[k], s.curva); c.pos.setX(k, xz[0]); c.pos.setZ(k, xz[1]); }
        c.pos.needsUpdate = true; c.k = s.curva; c.frente.geometry.computeBoundingSphere(); c.verso.geometry.boundingSphere = c.frente.geometry.boundingSphere;
      }
      /* as cores dos materiais multiplicam a imagem em luz linear: 0,5 escurece cerca de um quarto à vista */
      const luz = 1 - 0.5 * c.d;
      if (c.temImagem) { c.mat.color.setScalar(luz); c.matV.color.set(0x9a9690).multiplyScalar(luz); }
      c.mat.opacity = s.opacidade; c.matV.opacity = s.opacidade;
      c.grupo.visible = s.opacidade > 0.001;
      const e = 1 - Math.pow(1 - q, 3);
      c.sombra.position.set(a.x, a.y + 0.002, a.z + 0.1); c.sombra.material.opacity = 0.75 * Math.pow(e, 6);
      /* a etiqueta acende quando o cartaz pousa; alinhada pela esquerda do cartaz */
      const eq = Math.min(1, Math.max(0, (q - 0.82) / 0.18));
      c.etiq.visible = arr.etiquetas && !!c.matE.map && eq > 0;
      if (c.etiq.visible) {
        c.etiq.position.set(a.x - CW / 2 + ETIQ_L / 2, a.y - TABUA - ETIQ_FOLGA - ETIQ_A / 2, FUNDO_TABUA / 2);
        c.matE.opacity = eq * eq * (1 - 0.45 * c.d);
      }
    }

    /* o olhar acompanha o mouse, de leve */
    if (reduce) { cx = 0; cy = 0; } else {
      cx += (mx - cx) * Math.min(1, dt * 4); cy += (my - cy) * Math.min(1, dt * 4);
      if (Math.abs(mx - cx) > 0.002 || Math.abs(my - cy) > 0.002) vivo = true;
    }
    camera.position.set(cx * 0.45, arr.camY - cy * 0.22, arr.dist);
    camera.lookAt(cx * 0.08, arr.centroY, 0);

    renderer.render(scene, camera);
    if (vivo) pedir();
  }
}
