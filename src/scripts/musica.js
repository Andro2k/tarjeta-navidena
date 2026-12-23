// Música de Openverse (licencias libres). Si falla, suena
// «Jingle Bells» (dominio público) generada con Web Audio: [frecuencia en Hz, pulsos]
const C = 523.25, D = 587.33, E = 659.25, F = 698.46, G = 783.99;
const melodia = [
  [E,1],[E,1],[E,2],[E,1],[E,1],[E,2],[E,1],[G,1],[C,1.5],[D,.5],[E,4],
  [F,1],[F,1],[F,1.5],[F,.5],[F,1],[E,1],[E,1],[E,.5],[E,.5],[E,1],[D,1],[D,1],[E,1],[D,2],[G,2],
];
const PULSO = 0.27;

const boton = document.querySelector('#musica');
let audio, temporizador;

function tocar() {
  let t = audio.currentTime + 0.1;
  for (const [hz, pulsos] of melodia) {
    const nota = audio.createOscillator();
    const volumen = audio.createGain();
    nota.type = 'triangle';
    nota.frequency.value = hz;
    volumen.gain.setValueAtTime(0.12, t);
    volumen.gain.exponentialRampToValueAtTime(0.001, t + pulsos * PULSO);
    nota.connect(volumen).connect(audio.destination);
    nota.start(t);
    nota.stop(t + pulsos * PULSO);
    t += pulsos * PULSO;
  }
  temporizador = setTimeout(tocar, (t - audio.currentTime + 1) * 1000);
}

// Lista de canciones; se pide al cargar para poder reproducir dentro del clic
let pistas = [];
let actual = 0;
let sonando = false;
const reproductor = new Audio();
reproductor.volume = 0.5;
const enlace = document.querySelector('#pista');

fetch('/api/musica')
  .then((r) => (r.ok ? r.json() : []))
  .then((lista) => { pistas = lista.sort(() => Math.random() - 0.5); })
  .catch(() => {});

function sintetizador(encender) {
  if (encender && !audio) {
    audio = new AudioContext();
    tocar();
  } else if (!encender && audio) {
    clearTimeout(temporizador);
    audio.close();
    audio = null;
  }
}

function reproducir() {
  const pista = pistas[actual];
  if (!pista) return sintetizador(true);
  reproductor.src = pista.url;
  enlace.textContent = `♪ ${pista.titulo} · ${pista.autor} (${pista.licencia})`;
  enlace.href = pista.fuente;
  enlace.hidden = false;
  reproductor.play().catch(() => {});
}

// Si una canción no carga, se descarta y se pasa a la siguiente
reproductor.addEventListener('error', () => {
  pistas.splice(actual, 1);
  actual %= pistas.length || 1;
  enlace.hidden = true;
  if (sonando) reproducir();
});
reproductor.addEventListener('ended', () => {
  actual = (actual + 1) % pistas.length;
  reproducir();
});

function alternar() {
  sonando = !sonando;
  if (sonando) reproducir();
  else {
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
