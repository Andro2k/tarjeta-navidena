// Árbol 3D que se levanta de la postal. Three.js se descarga solo al pedirlo
const reverso = document.querySelector('.reverso');
const escenario = document.querySelector('#escenario');
let escena3d;

async function crear() {
  const T = await import('three');
  const render = new T.WebGLRenderer({ canvas: escenario.querySelector('canvas'), antialias: true, alpha: true });
  render.setPixelRatio(Math.min(devicePixelRatio, 2));
  const escena = new T.Scene();
  const camara = new T.PerspectiveCamera(35, 1, 0.1, 100);
  const arbol = new T.Group();
  escena.add(arbol, new T.HemisphereLight(0xffffff, 0x446655, 2.2));
  const sol = new T.DirectionalLight(0xffffff, 1.6);
  sol.position.set(4, 8, 6);
  escena.add(sol);

  const pieza = (forma, color, x = 0, y = 0, z = 0, padre = arbol) => {
    const m = new T.Mesh(forma, new T.MeshStandardMaterial({ color, roughness: 0.55 }));
    m.position.set(x, y, z);
    padre.add(m);
    return m;
  };

  // Base de madera y tronco
  pieza(new T.CylinderGeometry(3.3, 3.15, 0.25, 20), 0xffa45c, 0, -0.12);
  for (let x = -2.4; x <= 2.4; x += 0.8) {
    pieza(new T.BoxGeometry(0.1, 0.02, 2 * Math.sqrt(9 - x * x)), 0xf08f45, x, 0.01);
  }
  pieza(new T.CylinderGeometry(0.35, 0.42, 1, 12), 0x8a4a24, 0, 0.5);

  // Tres pisos con sus adornos
  [[1.75, 1.6, 1.6], [1.45, 1.5, 2.55], [1.15, 1.8, 3.55]].forEach(([radio, alto, y], piso) => {
    pieza(new T.ConeGeometry(radio, alto, 32), 0x34c53c, 0, y);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + piso;
      const h = i % 2 ? 0.18 : 0.45;
      const r = radio * (1 - h) + 0.04;
      pieza(new T.SphereGeometry(0.09, 12, 12), i % 2 ? 0xff86b5 : 0x6fd0ff,
        Math.cos(a) * r, y - alto / 2 + alto * h, Math.sin(a) * r);
    }
  });

  // Regalos alrededor
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.35;
    const [caja, cinta] = i % 2 ? [0x76d3ff, 0xff3f9e] : [0xffb3e6, 0x1f6fd0];
    const regalo = new T.Group();
    regalo.position.set(Math.cos(a) * 2.35, 0, Math.sin(a) * 2.35);
    regalo.rotation.y = -a;
    arbol.add(regalo);
    pieza(new T.BoxGeometry(0.68, 0.55, 0.68), caja, 0, 0.28, 0, regalo);
    pieza(new T.BoxGeometry(0.76, 0.18, 0.76), caja, 0, 0.62, 0, regalo);
    pieza(new T.BoxGeometry(0.12, 0.74, 0.79), cinta, 0, 0.37, 0, regalo);
    pieza(new T.BoxGeometry(0.79, 0.74, 0.12), cinta, 0, 0.37, 0, regalo);
    for (const lado of [-1, 1]) {
      pieza(new T.TorusGeometry(0.11, 0.035, 8, 16), cinta, lado * 0.11, 0.8, 0, regalo);
    }
  }

  function ajustar() {
    const { clientWidth: w, clientHeight: h } = escenario;
    render.setSize(w, h, false);
    camara.aspect = w / h;
    const d = Math.max(1, 0.78 / camara.aspect);
    camara.position.set(0, 7 * d, 13 * d);
    camara.lookAt(0, 1.8, 0);
    camara.updateProjectionMatrix();
  }
  addEventListener('resize', ajustar);

  // Gira solo y también se puede arrastrar
  let ultimo = null;
  escenario.addEventListener('pointerdown', (e) => { ultimo = e.clientX; });
  addEventListener('pointerup', () => { ultimo = null; });
  addEventListener('pointercancel', () => { ultimo = null; });
  addEventListener('pointermove', (e) => {
    if (ultimo === null) return;
    arbol.rotation.y += (e.clientX - ultimo) * 0.01;
    ultimo = e.clientX;
  });

  let altura = 0;
  return {
    abrir() {
      altura = 0;
      ajustar();
      render.setAnimationLoop(() => {
        altura += (1 - altura) * 0.06;
        arbol.scale.setScalar(altura);
        if (ultimo === null) arbol.rotation.y += 0.005;
        render.render(escena, camara);
      });
    },
    cerrar: () => render.setAnimationLoop(null),
  };
}

async function mostrar(abierto) {
  reverso.scrollTop = 0;
  reverso.classList.toggle('con-arbol', abierto);
  escenario.inert = !abierto;
  if (!abierto) return escena3d?.then((e) => e.cerrar());
  try {
    escena3d ??= crear();
    const arbol3d = await escena3d;
    if (reverso.classList.contains('con-arbol')) arbol3d.abrir();
  } catch {
    escena3d = null;
    mostrar(false);
    document.querySelector('#ver-arbol').textContent = 'El árbol no está disponible';
  }
}

document.querySelector('#ver-arbol').addEventListener('click', () => mostrar(true));
document.querySelector('#guardar-arbol').addEventListener('click', () => mostrar(false));
addEventListener('keydown', (e) => e.key === 'Escape' && reverso.classList.contains('con-arbol') && mostrar(false));
