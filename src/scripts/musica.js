// Música de Openverse (licencias libres). Si falla, suena
// «Jingle Bells» (dominio público) generada con Web Audio: [frecuencia en Hz, pulsos]
const C = 523.25, D = 587.33, E = 659.25, F = 698.46, G = 783.99;
const melodia = [
  [E,1],[E,1],[E,2],[E,1],[E,1],[E,2],[E,1],[G,1],[C,1.5],[D,.5],[E,4],
  [F,1],[F,1],[F,1.5],[F,.5],[F,1],[E,1],[E,1],[E,.5],[E,.5],[E,1],[D,1],[D,1],[E,1],[D,2],[G,2],
];
const PULSO = 0.27;

const boton = document.querySelector('#musica');
const portada = document.querySelector('#portada');
const abrir = document.querySelector('#abrir');
const control = document.querySelector('#volumen');
const deslizador = document.querySelector('#deslizador');
const saltar = document.querySelector('#saltar');
const lienzo = document.querySelector('#espectro');
const pincel = lienzo.getContext('2d');
const enlace = document.querySelector('#pista');
const reproductor = new Audio();

let audio, analizador, ganancia, sinte, temporizador;
let pistas = [];
let actual = 0;
let sonando = false;

// Lista de canciones; hasta tenerla no se puede abrir la tarjeta
const lista = fetch('/api/musica')
  .then((r) => (r.ok ? r.json() : []))
  .then((l) => { pistas = l.sort(() => Math.random() - 0.5); })
  .catch(() => {});

// Todo el sonido pasa por el analizador que dibuja el espectro
function prepararAudio() {
  if (!audio) {
    audio = new AudioContext();
    analizador = audio.createAnalyser();
    analizador.fftSize = 64;
    ganancia = audio.createGain();
    ganancia.gain.value = deslizador.value / 100;
    analizador.connect(ganancia).connect(audio.destination);
    audio.createMediaElementSource(reproductor).connect(analizador);
  }
  audio.resume();
}

function tocar() {
  let t = audio.currentTime + 0.1;
  for (const [hz, pulsos] of melodia) {
    const nota = audio.createOscillator();
    const volumen = audio.createGain();
    nota.type = 'triangle';
    nota.frequency.value = hz;
    volumen.gain.setValueAtTime(0.12, t);
    volumen.gain.exponentialRampToValueAtTime(0.001, t + pulsos * PULSO);
    nota.connect(volumen).connect(sinte);
    nota.start(t);
    nota.stop(t + pulsos * PULSO);
    t += pulsos * PULSO;
  }
  temporizador = setTimeout(tocar, (t - audio.currentTime + 1) * 1000);
}

function sintetizador(encender) {
  clearTimeout(temporizador);
  sinte?.disconnect();
  sinte = null;
  if (encender) {
    sinte = audio.createGain();
    sinte.connect(analizador);
    tocar();
  }
}

function reproducir() {
  const pista = pistas[actual];
  sintetizador(!pista);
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
  if (sonando) reproducir();
});
reproductor.addEventListener('ended', siguiente);
saltar.addEventListener('click', siguiente);

// Espectro simétrico: los graves al centro y las barras crecen arriba y abajo
function dibujar() {
  pincel.clearRect(0, 0, lienzo.width, lienzo.height);
  const datos = new Uint8Array(analizador.frequencyBinCount);
  if (sonando) analizador.getByteFrequencyData(datos);
  const mitad = lienzo.width / 2;
  const ancho = mitad / 20;
  pincel.fillStyle = '#ffd98a';
  for (let i = 0; i < 20; i++) {
    const alto = Math.max(3, (datos[i] / 255) * lienzo.height);
    const y = (lienzo.height - alto) / 2;
    pincel.fillRect(mitad + i * ancho, y, ancho - 2, alto);
    pincel.fillRect(mitad - (i + 1) * ancho, y, ancho - 2, alto);
  }
  if (sonando) requestAnimationFrame(dibujar);
}

function alternar() {
  sonando = !sonando;
  prepararAudio();
  if (sonando) {
    reproducir();
    dibujar();
  } else {
    reproductor.pause();
    sintetizador(false);
    saltar.hidden = true;
    enlace.hidden = true;
  }
  boton.classList.toggle('apagado', !sonando);
  boton.title = boton.ariaLabel = sonando ? 'Silenciar música' : 'Activar música';
}

boton.addEventListener('click', alternar);

deslizador.addEventListener('input', () => {
  document.querySelector('#nivel').textContent = `${deslizador.value} %`;
  if (ganancia) ganancia.gain.value = deslizador.value / 100;
});
// En pantallas táctiles no hay cursor: se abre con un toque
document.querySelector('#altavoz').addEventListener('click', () => control.classList.toggle('abierto'));

// Si el navegador permite sonar solo, arranca; si lo bloquea, pide un toque
async function iniciar() {
  const prueba = new AudioContext();
  const permitido = prueba.state === 'running';
  prueba.close();
  if (!permitido) portada.hidden = false;
  await lista;
  if (permitido) return alternar();
  abrir.disabled = false;
  abrir.textContent = 'Abrir tarjeta 🎄';
}
abrir.addEventListener('click', () => {
  portada.hidden = true;
  if (!sonando) alternar();
});
iniciar();
