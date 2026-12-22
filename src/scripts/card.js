const tarjeta = document.querySelector('.tarjeta');
const paginas = document.querySelectorAll('section');
let actual = 0;

document.querySelectorAll('[data-paso]').forEach((b) => b.addEventListener('click', () => {
  actual = (actual + Number(b.dataset.paso) + paginas.length) % paginas.length;
  paginas.forEach((p, i) => p.classList.toggle('activa', i === actual));
  tarjeta.dataset.slide = actual;
  document.querySelector('#contador').textContent = `${actual + 1} / ${paginas.length}`;
}));

// Petición simulada: primero falla por CORS y luego responde 200
const respuestas = [
  ['GET /api/navidad', 'Enviar petición'],
  ['CORS error: el Grinch bloqueó tu origen.', 'Permitir el origen'],
  ['200 OK\n{ "mensaje": "Commits sin conflictos y vacaciones sin 404",\n  "deberes": null }', 'Volver a empezar'],
];
let paso = 0;
const boton = document.querySelector('#enviar');
boton.addEventListener('click', () => {
  paso = (paso + 1) % respuestas.length;
  [document.querySelector('#respuesta').textContent, boton.textContent] = respuestas[paso];
});

// Fondos: se cruzan con un desvanecido cada cierto tiempo
const ESPERA = 12000;
const capas = document.querySelectorAll('.fondo');
const pausa = document.querySelector('#pausa');
const credito = document.querySelector('#credito');
let visible = 0;
let pausado = false;
let temporizador;

async function cargarFondo() {
  const res = await fetch('/api/fondo');
  if (!res.ok) throw new Error('Sin fondo');
  const datos = await res.json();
  const foto = new Image();
  foto.src = datos.imagen;
  await foto.decode();
  return datos;
}

async function cambiarFondo(primero = false) {
  try {
    const { imagen, fuente } = await cargarFondo();
    if (pausado && !primero) return;
    const siguiente = 1 - visible;
    capas[siguiente].style.setProperty('--foto', `url("${imagen}")`);
    capas[siguiente].classList.add('visible');
    capas[visible].classList.remove('visible');
    visible = siguiente;
    tarjeta.classList.add('con-foto');
    credito.href = fuente;
    credito.hidden = false;
    pausa.hidden = false;
  } catch {
    // Sin ninguna foto todavía: se muestra el diseño ilustrado
  }
  tarjeta.classList.remove('cargando');
  programar();
}

function programar() {
  clearTimeout(temporizador);
  if (!pausado) temporizador = setTimeout(cambiarFondo, ESPERA);
}

pausa.addEventListener('click', () => {
  pausado = !pausado;
  pausa.textContent = pausado ? 'Reanudar fondo' : 'Detener fondo';
  programar();
});

cambiarFondo(true);
