const NOMBRE = "Josue"; // Cambia aquí tu nombre

const $ = (s) => document.querySelector(s);
const colores = ["#ff5d73", "#ffc857", "#5cc8ff", "#4fd18b"];
const luz = (el, i) => {
  el.style.setProperty("--c", colores[i % colores.length]);
  el.style.setProperty("--d", `${(i % 5) * 0.2}s`);
};

$("#nombre").textContent = NOMBRE;

for (let i = 0; i < 12; i++) {
  const foco = document.createElement("i");
  luz(foco, i);
  $(".luces").append(foco);
}

// Árbol ASCII con adornos
const filas = ["★", "*", "*o*", "**o**", "o*****o", "***o*o***", "*o*******o*", "|||", "|||"];
$("#arbol").innerHTML = filas
  .map((f) => f.replace(/[o★]/g, (c) => `<span>${c === "o" ? "●" : c}</span>`))
  .join("\n");
document.querySelectorAll("#arbol span").forEach(luz);

// Petición simulada: primero falla por CORS, luego responde 200
const boton = $("#enviar");
const respuesta = $("#respuesta");
const estado = $("#estado");
let paso = 0;

function mostrar(codigo, clase, texto, accion) {
  estado.textContent = codigo;
  estado.className = respuesta.className = clase;
  respuesta.textContent = texto;
  boton.textContent = accion;
}

boton.addEventListener("click", () => {
  paso = (paso + 1) % 3;
  document.body.classList.toggle("encendido", paso === 2);
  if (paso === 1) {
    mostrar("CORS error", "error",
      "Access to fetch at '/api/navidad' has been blocked: el Grinch no está en Access-Control-Allow-Origin.",
      "Permitir el origen");
  } else if (paso === 2) {
    mostrar("200 OK", "ok", JSON.stringify({
      _id: "navidad2026",
      mensaje: "Que tus commits no tengan conflictos, tu MongoDB siempre conecte y tus vacaciones no den 404.",
      deberes: null,
      felicidad: true
    }, null, 2), "Volver a empezar");
  } else {
    mostrar("pendiente", "", "Envía la petición para abrir tu regalo.", "Enviar petición");
  }
});

// Nieve
const lienzo = $("#nieve");
const ctx = lienzo.getContext("2d");
const copos = Array.from({ length: 120 }, () => ({
  x: Math.random(), y: Math.random(), r: Math.random() * 2.5 + 1
}));
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

function nevar() {
  lienzo.width = innerWidth;
  lienzo.height = innerHeight;
  ctx.fillStyle = "rgba(238,244,255,.8)";
  for (const c of copos) {
    c.y = (c.y + c.r / 2000) % 1;
    ctx.beginPath();
    ctx.arc(c.x * lienzo.width, c.y * lienzo.height, c.r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!quieto) requestAnimationFrame(nevar);
}
nevar();
