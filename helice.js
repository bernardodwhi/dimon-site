/* Dimon — a hélice do topo: os trabalhos da casa em cartões curvos numa espiral que afunila.
   Arrastar gira, rolar a página também. Parada, ela sossega sozinha depois de alguns segundos.
   Fica presa na tela do topo até o fim do Ateliê e chega mais perto no caminho.
   O clique num cartaz abre a ficha do projeto: o palco emite o evento «cartaz», ouvido por projetos.js. */
import * as THREE from 'three';

const doc = document.documentElement;
const palco = document.getElementById('palco');
const canvas = document.getElementById('helice');
const abertura = document.getElementById('abertura');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const NOMES = [
  'legal-tape-icone', 'espaco-alma', 'orbian-assinatura', 'painel-fibonacci', 'billie', 'legal-tape-audiencia',
  'bmyguide-icone', 'clair', 'orbian-simbolo', 'pegaso', 'legal-tape-assinatura', 'seu-nome-na-lista',
  'billie-ipsis', 'bmyguide-poster', 'legal-tape-papel', 'legal-tape-pontos',
];

let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { renderer = null; }
if (!renderer) doc.classList.add('no-webgl'); else iniciar();

function iniciar() {
  const BG = 0x12110f;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(BG, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(BG, 9.3, 14.4);
  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 60);
  camera.position.set(0, 0, 11.4);

  const eixo = new THREE.Group(); eixo.rotation.set(0.07, 0, -0.07); scene.add(eixo);
  const helice = new THREE.Group(); eixo.add(helice);

  const N = NOMES.length, PASSO = 0.63, DY = 0.37 * 13 / (N - 1), CW = 1.08, CH = 1.404;
  const loader = new THREE.TextureLoader();
  const cartas = [], alvos = [];
  let sujo = true;

  NOMES.forEach((nome, i) => {
    const r = 2.3 - i * 0.05, y0 = ((N - 1) / 2 - i) * DY;
    const g = new THREE.PlaneGeometry(CW, CH, 14, 1), pos = g.attributes.position;
    for (let k = 0; k < pos.count; k++) { const th = pos.getX(k) / r; pos.setXYZ(k, Math.sin(th) * r, pos.getY(k), Math.cos(th) * r - r); }
    pos.needsUpdate = true;
    const tex = loader.load('cards/' + nome + '.jpg', () => { sujo = true; });
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const frente = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0 }));
    /* o verso mostra a mesma imagem, desespelhada e mais escura, para quem olha por dentro da espiral */
    const gv = g.clone(), uv = gv.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setX(k, 1 - uv.getX(k));
    const verso = new THREE.Mesh(gv, new THREE.MeshBasicMaterial({ map: tex, color: 0x9a9690, side: THREE.BackSide, transparent: true, opacity: 0 }));
    frente.userData.nome = nome; verso.userData.nome = nome; alvos.push(frente, verso);
    const braco = new THREE.Group(); braco.add(frente, verso);
    const pivo = new THREE.Group(); pivo.rotation.y = i * PASSO; pivo.add(braco); helice.add(pivo);
    cartas.push({ braco, frente, verso, y0, r });
  });

  function medir() {
    const w = palco.clientWidth, h = palco.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    /* em palcos estreitos a hélice recua para caber na largura */
    camera.position.z = 11.4 * Math.max(1, 0.86 / camera.aspect);
    scene.fog.near = camera.position.z - 2.1; scene.fog.far = camera.position.z + 4.4;
    camera.updateProjectionMatrix(); sujo = true;
  }
  new ResizeObserver(medir).observe(palco); medir();

  /* estado */
  let rot = 0.9, vel = 0, acordado = 1, ultimo = performance.now(), antes = ultimo;
  const inicio = ultimo, INTRO = reduce ? 0 : 1.7;
  let arrastando = false, px = 0, sy = window.scrollY, visivel = true, montado = false;
  let x0 = 0, y0 = 0, t0 = 0, tAponta = 0;
  const tocar = () => { ultimo = performance.now(); };

  /* qual cartaz está sob o ponteiro: o primeiro que o raio encontra, frente ou verso */
  const raio = new THREE.Raycaster(), ponto = new THREE.Vector2();
  function cartazEm(e) {
    const b = canvas.getBoundingClientRect(); if (!b.width || !b.height) return null;
    ponto.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    raio.setFromCamera(ponto, camera);
    const hit = raio.intersectObjects(alvos, false);
    return hit.length ? hit[0].object.userData.nome : null;
  }

  palco.addEventListener('pointerdown', (e) => {
    x0 = e.clientX; y0 = e.clientY; t0 = performance.now();
    arrastando = true; px = e.clientX; vel = 0; palco.classList.add('pegando');
    try { palco.setPointerCapture(e.pointerId); } catch (_) {}
    tocar();
  });
  palco.addEventListener('pointermove', (e) => {
    if (!arrastando) {
      /* com o mouse sobre um cartaz, o cursor avisa que ele abre */
      if (e.pointerType !== 'mouse') return;
      const agora = performance.now(); if (agora - tAponta < 90) return; tAponta = agora;
      palco.classList.toggle('aponta', !!(montado && cartazEm(e)));
      return;
    }
    const dx = e.clientX - px; px = e.clientX;
    rot += dx * 0.0062; vel = dx * 0.0062 * 55; tocar(); sujo = true;
  });
  const soltar = () => { arrastando = false; palco.classList.remove('pegando'); tocar(); };
  palco.addEventListener('pointerup', (e) => {
    soltar();
    /* toque curto e sem arrasto: abre a ficha do cartaz tocado */
    if (!montado || Math.hypot(e.clientX - x0, e.clientY - y0) > 6 || performance.now() - t0 > 600) return;
    const nome = cartazEm(e);
    if (nome) { vel = 0; palco.dispatchEvent(new CustomEvent('cartaz', { detail: { nome } })); }
  });
  palco.addEventListener('pointercancel', soltar);
  palco.addEventListener('pointerleave', () => { palco.classList.remove('aponta'); });
  addEventListener('scroll', () => {
    const y = window.scrollY, d = y - sy; sy = y;
    if (!reduce) { rot += d * 0.0021; tocar(); }
    sujo = true;
  }, { passive: true });
  new IntersectionObserver((es) => { visivel = es[0].isIntersecting; if (visivel) { antes = performance.now(); requestAnimationFrame(quadro); } }).observe(palco);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { antes = performance.now(); requestAnimationFrame(quadro); } });

  const suave = (t) => 1 - Math.pow(1 - t, 3);
  let rodando = false;
  function quadro(agora) {
    if (rodando) return; rodando = true;
    requestAnimationFrame(function passo(t) {
      rodando = false;
      if (!visivel || document.hidden) return;
      const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
      const tIntro = INTRO ? (t - inicio) / 1000 : 99;
      let mexe = sujo; sujo = false;

      if (!montado) {
        cartas.forEach((c, i) => {
          const p = INTRO ? suave(Math.min(1, Math.max(0, (tIntro - i * 0.055) / 0.95))) : 1;
          c.braco.position.set(0, c.y0 - (1 - p) * 1.3, c.r * (1 + (1 - p) * 0.55));
          c.frente.material.opacity = p; c.verso.material.opacity = p;
        });
        mexe = true;
        if (tIntro > 0.95 + N * 0.055) {
          montado = true;
          cartas.forEach((c) => { c.frente.material.transparent = false; c.verso.material.transparent = false; c.frente.material.needsUpdate = true; c.verso.material.needsUpdate = true; });
        }
      }
      if (!reduce) {
        const alvo = t - ultimo < 5200 ? 1 : 0;
        acordado += (alvo - acordado) * Math.min(1, dt * 1.6);
        if (!arrastando) { rot += (vel + 0.11 * acordado) * dt; vel *= Math.exp(-2.4 * dt); }
        if (Math.abs(vel) > 0.0005 || acordado > 0.004) mexe = true;
      } else if (!arrastando && Math.abs(vel) > 0.0005) { rot += vel * dt; vel *= Math.exp(-4 * dt); mexe = true; }

      helice.rotation.y = rot;
      /* presa na tela, a hélice chega mais perto enquanto o Ateliê passa */
      const curso = abertura ? abertura.offsetHeight - window.innerHeight : 0;
      const p = reduce || curso < 40 ? 0 : Math.min(1, Math.max(0, window.scrollY / curso));
      const perto = p * p * (3 - 2 * p);
      eixo.scale.setScalar(1 + 0.2 * perto);
      eixo.position.x = 0.3 * perto;
      helice.position.y = 0.5 * perto;
      if (mexe) renderer.render(scene, camera);
      if (mexe || arrastando || !montado) quadro(); else setTimeout(() => { if (sujo || arrastando) quadro(); else vigia(); }, 120);
    });
  }
  /* parada: confere de vez em quando se há algo novo para desenhar */
  function vigia() { if (sujo || arrastando) { antes = performance.now(); quadro(); } else if (visivel && !document.hidden) setTimeout(vigia, 120); }
  quadro();
}
