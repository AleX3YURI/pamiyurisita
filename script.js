import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const scene = new THREE.Scene();
scene.background = null;

const camera = new THREE.PerspectiveCamera(
    45, window.innerWidth / window.innerHeight, 0.1, 100
);
camera.position.set(0, 2, 11);

const renderer = new THREE.WebGLRenderer({ antialias: true,alpha:true });
renderer.setClearColor(0x000000,0);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

document.querySelector('#escena').appendChild(renderer.domElement);

// CONTROLES
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.enableZoom = true;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.5;

controls.minPolarAngle = Math.PI/ 2;
controls.maxPolarAngle = Math.PI/ 2;

controls.enablePan = false;

// CRISTAL
const cristal = new THREE.Group();
scene.add(cristal);

const lados = 6;
const radio = 1.65;
const altura = 2.4;
const loader = new THREE.TextureLoader();

// SEIS CARAS CON FOTOGRAFÍAS
for (let i = 0; i < lados; i++) {

    const a1 = (i / lados) * Math.PI * 2;
    const a2 = ((i + 1) / lados) * Math.PI * 2;

    const vertices = [
        new THREE.Vector3(
            radio * Math.cos(a1), altura / 2,
            radio * Math.sin(a1)
        ),
        new THREE.Vector3(
            radio * Math.cos(a2), altura / 2,
            radio * Math.sin(a2)
        ),
        new THREE.Vector3(
            radio * Math.cos(a2), -altura / 2,
            radio * Math.sin(a2)
        ),
        new THREE.Vector3(
            radio * Math.cos(a1), -altura / 2,
            radio * Math.sin(a1)
        )
    ];

    const geo = new THREE.BufferGeometry();

    geo.setAttribute('position',
        new THREE.Float32BufferAttribute([
            ...vertices[0].toArray(),
            ...vertices[1].toArray(),
            ...vertices[2].toArray(),
            ...vertices[0].toArray(),
            ...vertices[2].toArray(),
            ...vertices[3].toArray()
        ], 3)
    );

    geo.setAttribute('uv',
        new THREE.Float32BufferAttribute([
            0, 1, 1, 1, 1, 0,
            0, 1, 1, 0, 0, 0
        ], 2)
    );

    geo.computeVertexNormals();

    const textura = loader.load(`/fotos/foto${i + 1}.jpg`);
    textura.colorSpace = THREE.SRGBColorSpace;

    const material = new THREE.MeshBasicMaterial({
        map: textura,
        side: THREE.DoubleSide
    });

    cristal.add(new THREE.Mesh(geo, material));
}

// TAPAS HEXAGONALES CORREGIDAS

const formaTapa = new THREE.Shape();

for (let i = 0; i < lados; i++) {
    const angulo = (i / lados) * Math.PI * 2;

    const x = radio * Math.cos(angulo);
    const y = radio * Math.sin(angulo);

    if (i === 0) {
        formaTapa.moveTo(x, y);
    } else {
        formaTapa.lineTo(x, y);
    }
}

formaTapa.closePath();

const tapaGeo = new THREE.ShapeGeometry(formaTapa);
tapaGeo.rotateX(Math.PI / 2);

const tapaMat = new THREE.MeshBasicMaterial({
    color: 0x302344,
    side: THREE.DoubleSide,
    transparent: false,
    depthWrite: true
});

const tapaSuperior = new THREE.Mesh(tapaGeo, tapaMat);
tapaSuperior.position.y = altura / 2;
cristal.add(tapaSuperior);

const tapaInferior = new THREE.Mesh(tapaGeo, tapaMat);
tapaInferior.position.y = -altura / 2;
cristal.add(tapaInferior);

// ANIMACIÓN
function animar() {
    requestAnimationFrame(animar);
    controls.update();
    renderer.render(scene, camera);
}
animar();

// RESPONSIVE
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ===== LLUVIA DE GOTAS DORADAS =====

const lluviaCanvas = document.createElement("canvas");
lluviaCanvas.id = "lluvia-dorada";

Object.assign(lluviaCanvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "10"
});

document.body.appendChild(lluviaCanvas);

const ctxLluvia = lluviaCanvas.getContext("2d");

let gotas = [];

function ajustarLluvia() {
    lluviaCanvas.width = window.innerWidth;
    lluviaCanvas.height = window.innerHeight;
}

window.addEventListener("resize", ajustarLluvia);
ajustarLluvia();

for (let i = 0; i < 110; i++) {
    gotas.push({
        x: Math.random() * lluviaCanvas.width,
        y: Math.random() * lluviaCanvas.height,
        largo: Math.random() * 18 + 10,
        velocidad: Math.random() * 5 + 3,
        grosor: Math.random() * 1.2 + 0.6,
        brillo: Math.random() * 0.5 + 0.4
    });
}

function animarLluvia() {
    ctxLluvia.clearRect(
        0, 0,
        lluviaCanvas.width,
        lluviaCanvas.height
    );

    gotas.forEach(gota => {
        ctxLluvia.beginPath();

        ctxLluvia.strokeStyle =
            `rgba(255, 205, 65, ${gota.brillo})`;

        ctxLluvia.lineWidth = gota.grosor;
        ctxLluvia.lineCap = "round";
        ctxLluvia.shadowColor = "#FFD700";
        ctxLluvia.shadowBlur = 8;

        ctxLluvia.moveTo(gota.x, gota.y);
        ctxLluvia.lineTo(
            gota.x - 3,
            gota.y + gota.largo
        );

        ctxLluvia.stroke();

        gota.y += gota.velocidad;
        gota.x -= 0.5;

        if (gota.y > lluviaCanvas.height + 30) {
            gota.y = -gota.largo;
            gota.x = Math.random() * lluviaCanvas.width;
        }
    });

    requestAnimationFrame(animarLluvia);
}

animarLluvia();

// ===== PETALOS DORADOS =====

const petalosCanvas = document.createElement("canvas");
petalosCanvas.style.cssText = `
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 10;
`;

document.body.appendChild(petalosCanvas);

const petalosCtx = petalosCanvas.getContext("2d");

let petalos = [];

function ajustarPetalos() {
    petalosCanvas.width = window.innerWidth;
    petalosCanvas.height = window.innerHeight;
}

window.addEventListener("resize", ajustarPetalos);
ajustarPetalos();

for (let i = 0; i < 45; i++) {
    petalos.push({
        x: Math.random() * petalosCanvas.width,
        y: Math.random() * petalosCanvas.height,
        size: Math.random() * 7 + 5,
        speed: Math.random() * 1.5 + 0.6,
        drift: Math.random() * 1.2 - 0.6,
        rotation: Math.random() * Math.PI * 2,
        spin: Math.random() * 0.035 - 0.017
    });
}

function dibujarPetalo(p) {
    petalosCtx.save();

    petalosCtx.translate(p.x, p.y);
    petalosCtx.rotate(p.rotation);

    petalosCtx.shadowColor = "#FFD700";
    petalosCtx.shadowBlur = 12;

    const gradiente = petalosCtx.createLinearGradient(
        -p.size, 0, p.size, 0
    );

    gradiente.addColorStop(0, "#B8860B");
    gradiente.addColorStop(0.5, "#FFE680");
    gradiente.addColorStop(1, "#DAA520");

    petalosCtx.fillStyle = gradiente;

    petalosCtx.beginPath();
    petalosCtx.moveTo(0, -p.size * 1.8);
    petalosCtx.quadraticCurveTo(
        p.size * 1.5, -p.size * 0.5,
        0, p.size * 1.8
    );
    petalosCtx.quadraticCurveTo(
        -p.size * 1.5, -p.size * 0.5,
        0, -p.size * 1.8
    );

    petalosCtx.fill();
    petalosCtx.restore();
}

function animarPetalos() {
    petalosCtx.clearRect(
        0, 0,
        petalosCanvas.width,
        petalosCanvas.height
    );

    petalos.forEach(p => {
        dibujarPetalo(p);

        p.y += p.speed;
        p.x += p.drift + Math.sin(p.y * 0.01) * 0.5;
        p.rotation += p.spin;

        if (p.y > petalosCanvas.height + 30) {
            p.y = -30;
            p.x = Math.random() * petalosCanvas.width;
        }

        if (p.x < -30) p.x = petalosCanvas.width + 30;
        if (p.x > petalosCanvas.width + 30) p.x = -30;
    });

    requestAnimationFrame(animarPetalos);
}

animarPetalos();

// ===== LUNA.PNG (CON AURA Y TEXTURA) =====
const luna = document.createElement("div");
luna.id = "luna-png";
luna.style.cssText = `
  position: fixed;
  top: 48px;
  left: 50%;
  transform: translateX(-50%);
  width: 280px;
  height: 280px;
  pointer-events: none;
  z-index: 1; /* Encima del fondo, debajo de lluvia, pétalos y cubo 3D */
  overflow: visible;
  filter:
    drop-shadow(0 0 18px rgba(235, 230, 255, 0.92))
    drop-shadow(0 0 48px rgba(165, 135, 255, 0.7))
    drop-shadow(0 0 95px rgba(105, 75, 230, 0.45));
`;

// Imagen recortada
const imgLuna = document.createElement("img");
imgLuna.src = "/luna.png"; // Asegurate de que esté en /public/luna.png
imgLuna.alt = "Luna";
imgLuna.style.cssText = `
  position: relative;
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
  filter: contrast(1.18) brightness(1.12) saturate(1.15);
`;

// Aura suave detrás del PNG
const auraLuna = document.createElement("div");
auraLuna.style.cssText = `
  position: absolute;
  inset: -28%;
  border-radius: 20%;
  background: radial-gradient(
    circle,
    rgba(225, 215, 255, 0.34) 38%,
    rgba(150, 120, 255, 0.18) 58%,
    transparent 74%
  );
  pointer-events: none;
  z-index: -1;
`;

// Textura sutil encima del disco lunar
const texturaLuna = document.createElement("div");
texturaLuna.style.cssText = `
  position: absolute;
  inset: 8%;
  border-radius: 100%;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.28'/%3E%3C/svg%3E");
  mix-blend-mode: overlay;
  pointer-events: none;
`;

luna.appendChild(auraLuna);
luna.appendChild(imgLuna);
luna.appendChild(texturaLuna);
document.body.prepend(luna);

// ===== FLORES.PNG EN PRIMER PLANO (EFECTO 3D) =====
const floresForeground = document.createElement("div");
floresForeground.id = "flores-foreground-3d";
floresForeground.style.cssText = `
  position: fixed;
  bottom: -50px;
  left: 0;
  width: 100%;
  height: 260px;              /* Ajustá si las querés más altas o más bajas */
  pointer-events: none;
  z-index: 0;                /* Adelante de lluvia, pétalos y cubo 3D */
  background: url("/flores.png") bottom center / cover no-repeat;
  filter:
    brightness(0.55)
    contrast(1.15)
    saturate(2.2)
    drop-shadow(0 -8px 20px rgba(15, 10, 35, 0.55));
`;

document.body.appendChild(floresForeground);

const musica = new Audio("/musica.mp3");
musica.loop = true;
musica.volume = 0.5;

window.addEventListener(
  "pointerdown",
  async () => {
    try {
      await musica.play();
      console.log("SONANDO");
    } catch (e) {
      console.error("FALLO:", e);
    }
  },
  { once: true }
);