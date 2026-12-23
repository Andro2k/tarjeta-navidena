// Música de Openverse (licencias libres). Si falla, suena
// «Jingle Bells» (dominio público) generada con Web Audio: [frecuencia en Hz, pulsos]
const C = 523.25, D = 587.33, E = 659.25, F = 698.46, G = 783.99;
const melodia = [
  [E,1],[E,1],[E,2],[E,1],[E,1],[E,2],[E,1],[G,1],[C,1.5],[D,.5],[E,4],
  [F,1],[F,1],[F,1.5],[F,.5],[F,1],[E,1],[E,1],[E,.5],[E,.5],[E,1],[D,1],[D,1],[E,1],[D,2],[G,2],
];
const PULSO = 0.27;

const boton = document.querySelector('#musica');
const panel = document.querySelector('#panel');
const saltar = document.querySelector('#saltar');
const lienzo = document.querySelector('#espectro');
const pincel = lienzo.getContext('2d');
const enlace = document.querySelector('#pista');
const reproductor = new Audio();

let audio, analizador, sinte, temporizador;
let pistas = [];
let actual = 0;
let sonando = false;

// Lista de canciones; se pide al cargar para poder reproducir dentro del clic
fetch('/api/musica')
  .then((r) => (r.ok ? r.json() : []))
  .then((lista) => { pistas = lista.sort(() => Math.random() - 0.5); })
  .catch(() => {});

// Todo el sonido pasa por el analizador que dibuja el espectro
function prepararAudio() {
  if (!audio) {
    audio = new AudioContext();
    analizador = audio.createAnalyser();
    analizador.fftSize = 64;
    analizador.connect(audio.destination);
    const fuente = audio.createMediaElementSource(reproductor);
    const volumen = audio.createGain();
    volumen.gain.value = 0.5;
    fuente.connect(volumen).connect(analizador);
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
  enlace.textContent = `♪ ${pista.titulo} · ${pista.autor} (${pista.licencia})`;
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

function dibujar() {
  if (!sonando) return;
  const datos = new Uint8Array(analizador.frequencyBinCount);
  analizador.getByteFrequencyData(datos);
  pincel.clearRect(0, 0, lienzo.width, lienzo.height);
  pincel.fillStyle = '#f2b84b';
  const ancho = lienzo.width / 24;
  for (let i = 0; i < 24; i++) {
    const alto = Math.max(3, (datos[i] / 255) * lienzo.height);
    pincel.fillRect(i * ancho, lienzo.height - alto, ancho - 3, alto);
  }
  requestAnimationFrame(dibujar);
}

function alternar() {
  sonando = !sonando;
  panel.hidden = !sonando;
  if (sonando) {
    prepararAudio();
    reproducir();
    dibujar();
  } else {
    reproductor.pause();
    sintetizador(false);
    enlace.hidden = true;
  }
  boton.classList.toggle('apagado', !sonando);
  boton.title = boton.ariaLabel = sonando ? 'Silenciar música' : 'Activar música';
}

boton.addEventListener('click', alternar);

// Los navegadores bloquean el audio hasta que la persona interactúa
document.addEventListener('click', (e) => {
  if (!sonando && !boton.contains(e.target)) alternar();
}, { once: true });
