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

function alternar() {
  if (audio) {
    clearTimeout(temporizador);
    audio.close();
    audio = null;
  } else {
    audio = new AudioContext();
    tocar();
  }
  boton.textContent = audio ? 'Silenciar música' : 'Activar música';
}

boton.addEventListener('click', alternar);

// Los navegadores bloquean el audio hasta que la persona interactúa
document.addEventListener('click', (e) => {
  if (!audio && e.target !== boton) alternar();
}, { once: true });
