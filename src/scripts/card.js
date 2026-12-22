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
