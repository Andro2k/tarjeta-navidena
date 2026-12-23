const escena = document.querySelector('.escena');
const giro = document.querySelector('.giro');
const [frente, reverso] = giro.children;
let angulo = 0;
let inicio = null;
let tipo = 'mouse';

function girar(pasos) {
  angulo += pasos * 180;
  giro.style.transition = '';
  giro.style.transform = `rotateY(${angulo}deg)`;
  const atras = Math.abs(angulo / 180) % 2 === 1;
  frente.inert = atras;
  reverso.inert = !atras;
  document.querySelector('#girar-atras').hidden = !atras;
}

document.querySelectorAll('.girar').forEach((b) => b.addEventListener('click', () => girar(1)));

// PC: un clic en la tarjeta (fuera de botones y enlaces) la voltea
escena.addEventListener('click', (e) => {
  if (tipo === 'mouse' && !e.target.closest('button, a, input, #dock, #portada')) girar(1);
});

// Celular: la tarjeta sigue al dedo mientras se arrastra
escena.addEventListener('pointerdown', (e) => {
  tipo = e.pointerType;
  if (tipo !== 'mouse' && !e.target.closest('button, a, input, #dock, #portada')) inicio = e.clientX;
});
escena.addEventListener('pointermove', (e) => {
  if (inicio === null) return;
  const grados = ((e.clientX - inicio) / escena.clientWidth) * 180;
  giro.style.transition = 'none';
  giro.style.transform = `rotateY(${angulo + grados}deg)`;
});
function soltar(e) {
  if (inicio === null) return;
  const dx = e.type === 'pointercancel' ? 0 : e.clientX - inicio;
  inicio = null;
  girar(Math.abs(dx) > 60 ? Math.sign(dx) : 0);
}
escena.addEventListener('pointerup', soltar);
escena.addEventListener('pointercancel', soltar);
