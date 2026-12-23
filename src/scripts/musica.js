// Reproductor de canciones navideñas de Openverse, con volumen y espectro
const $ = (s) => document.querySelector(s);
const control = $('#volumen');
const altavoz = $('#altavoz');
const deslizador = $('#deslizador');
const saltar = $('#saltar');
const lienzo = $('#espectro');
const pincel = lienzo.getContext('2d');
const enlace = $('#pista');
const portada = $('#portada');
const abrir = $('#abrir');
const reproductor = new Audio();

let audio, analizador, ganancia;
let pistas = [];
let actual = 0;
let silenciado = false;

// La lista se pide al cargar para poder reproducir dentro del primer toque
const lista = fetch('/api/musica')
  .then((r) => (r.ok ? r.json() : []))
  .then((l) => { pistas = l.sort(() => Math.random() - 0.5); })
  .catch(() => {});

function iniciarMusica() {
  audio = new AudioContext();
  analizador = audio.createAnalyser();
  analizador.fftSize = 64;
  ganancia = audio.createGain();
  audio.createMediaElementSource(reproductor).connect(analizador).connect(ganancia).connect(audio.destination);
  aplicarVolumen();
  reproducir();
  dibujar();
}

function reproducir() {
  const pista = pistas[actual];
  saltar.hidden = pistas.length < 2;
  enlace.hidden = !pista;
  if (!pista) return;
  reproductor.src = `/api/pista?u=${encodeURIComponent(pista.url)}`;
  enlace.textContent = `♪ ${pista.titulo}\n${pista.autor} (${pista.licencia})`;
  enlace.href = pista.fuente;
  reproductor.play().catch(() => {});
}

function siguiente() {
  actual = (actual + 1) % (pistas.length || 1);
  reproducir();
}

// Si una canción no carga, se descarta y se pasa a la siguiente
reproductor.addEventListener('error', () => {
  pistas.splice(actual, 1);
  actual %= pistas.length || 1;
  reproducir();
});
reproductor.addEventListener('ended', siguiente);
saltar.addEventListener('click', siguiente);

// Espectro simétrico: los graves al centro y las barras crecen arriba y abajo
function dibujar() {
  const datos = new Uint8Array(analizador.frequencyBinCount);
  analizador.getByteFrequencyData(datos);
  pincel.clearRect(0, 0, lienzo.width, lienzo.height);
  pincel.fillStyle = '#ffd98a';
  const mitad = lienzo.width / 2;
  const ancho = mitad / 20;
  for (let i = 0; i < 20; i++) {
    const alto = Math.max(3, (datos[i] / 255) * lienzo.height);
    const y = (lienzo.height - alto) / 2;
    pincel.fillRect(mitad + i * ancho, y, ancho - 2, alto);
    pincel.fillRect(mitad - (i + 1) * ancho, y, ancho - 2, alto);
  }
  requestAnimationFrame(dibujar);
}

// Volumen y silencio
function aplicarVolumen() {
  const mudo = silenciado || deslizador.value === '0';
  $('#nivel').textContent = `${silenciado ? 0 : deslizador.value} %`;
  altavoz.classList.toggle('apagado', mudo);
  altavoz.title = altavoz.ariaLabel = mudo ? 'Activar sonido' : 'Silenciar';
  if (ganancia) ganancia.gain.value = silenciado ? 0 : deslizador.value / 100;
}

function cambiarVolumen(valor) {
  deslizador.value = valor;
  silenciado = false;
  aplicarVolumen();
}

deslizador.addEventListener('input', () => cambiarVolumen(deslizador.value));

// Rueda del ratón sobre el control: pasos de 5 %
control.addEventListener('wheel', (e) => {
  e.preventDefault();
  cambiarVolumen(Number(deslizador.value) - Math.sign(e.deltaY) * 5);
}, { passive: false });

// El deslizador aparece con el cursor encima y se oculta al alejarlo
let espera;
let arrastrando = false;
const mostrar = (visible) => {
  clearTimeout(espera);
  control.classList.toggle('abierto', visible);
};
const ocultarPronto = () => {
  clearTimeout(espera);
  espera = setTimeout(() => !arrastrando && mostrar(false), 300);
};
control.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && mostrar(true));
control.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && ocultarPronto());
deslizador.addEventListener('pointerdown', () => { arrastrando = true; });
document.addEventListener('pointerup', () => {
  if (!arrastrando) return;
  arrastrando = false;
  if (!control.matches(':hover')) ocultarPronto();
});
// Toque fuera: cierra. Teclado: se abre al enfocar
document.addEventListener('pointerdown', (e) => !control.contains(e.target) && mostrar(false));
control.addEventListener('focusin', (e) => e.target.matches(':focus-visible') && mostrar(true));
control.addEventListener('focusout', (e) => !control.contains(e.relatedTarget) && mostrar(false));

// Clic en el altavoz: silencia. En táctil, el primer toque abre el deslizador
let tactil = false;
altavoz.addEventListener('pointerdown', (e) => { tactil = e.pointerType !== 'mouse'; });
altavoz.addEventListener('click', () => {
  if (tactil && !control.classList.contains('abierto')) {
    tactil = false;
    return mostrar(true);
  }
  silenciado = !silenciado;
  if (!silenciado && deslizador.value === '0') deslizador.value = 60;
  aplicarVolumen();
});

// Si el navegador permite sonar solo, arranca; si lo bloquea, pide un toque
async function iniciar() {
  const prueba = new AudioContext();
  const permitido = prueba.state === 'running';
  prueba.close();
  if (!permitido) portada.hidden = false;
  await lista;
  if (permitido) return iniciarMusica();
  abrir.disabled = false;
  abrir.textContent = 'Abrir tarjeta 🎄';
}
abrir.addEventListener('click', () => {
  portada.hidden = true;
  iniciarMusica();
});
iniciar();
