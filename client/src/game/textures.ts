import * as THREE from 'three';

export interface ProceduralTextures {
  floorColor: THREE.CanvasTexture;
  floorBump: THREE.CanvasTexture;
  bronzeBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  sealSigil: THREE.CanvasTexture;
  particleSoft: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  // 1. Floor stone & corroded bronze grating albedo (512x512)
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = 512;
  floorCanvas.height = 512;
  const fCtx = floorCanvas.getContext('2d')!;

  fCtx.fillStyle = '#181416';
  fCtx.fillRect(0, 0, 512, 512);

  // Subtle ash & soot mottling
  for (let i = 0; i < 900; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
    const px = Math.abs(x) * 512;
    const py = Math.abs(y) * 512;
    const r = 4 + (i % 18);
    fCtx.fillStyle = i % 3 === 0 ? 'rgba(42, 30, 24, 0.22)' : 'rgba(9, 7, 10, 0.35)';
    fCtx.beginPath();
    fCtx.arc(px, py, r, 0, Math.PI * 2);
    fCtx.fill();
  }

  // Flagstone & bronze inlay seams (4x4 grid per tile)
  const step = 128;
  for (let gx = 0; gx < 4; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      const x0 = gx * step;
      const y0 = gy * step;
      fCtx.strokeStyle = '#090709';
      fCtx.lineWidth = 4;
      fCtx.strokeRect(x0 + 2, y0 + 2, step - 4, step - 4);

      // Oxidized bronze trim accent
      fCtx.strokeStyle = (gx + gy) % 2 === 0 ? 'rgba(112, 74, 41, 0.32)' : 'rgba(68, 52, 46, 0.25)';
      fCtx.lineWidth = 1.5;
      fCtx.strokeRect(x0 + 8, y0 + 8, step - 16, step - 16);

      // Rivet dots at corners
      fCtx.fillStyle = '#4e3522';
      const offsets = [14, step - 14];
      for (const ox of offsets) {
        for (const oy of offsets) {
          fCtx.beginPath();
          fCtx.arc(x0 + ox, y0 + oy, 2.2, 0, Math.PI * 2);
          fCtx.fill();
        }
      }
    }
  }

  // 2. Floor bump/roughness relief (linear space)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) {
    const px = Math.abs((Math.sin(i * 39.17) * 9182.3) % 1) * 512;
    const py = Math.abs((Math.sin(i * 91.73) * 7312.7) % 1) * 512;
    const v = 90 + (i % 90);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(px, py, 3 + (i % 6), 3 + (i % 6));
  }
  bCtx.strokeStyle = '#181818';
  bCtx.lineWidth = 5;
  for (let g = 0; g <= 512; g += step) {
    bCtx.beginPath();
    bCtx.moveTo(g, 0);
    bCtx.lineTo(g, 512);
    bCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(0, g);
    bCtx.lineTo(512, g);
    bCtx.stroke();
  }

  // 3. Hammered Bronze Bump Texture
  const bronzeCanvas = document.createElement('canvas');
  bronzeCanvas.width = 256;
  bronzeCanvas.height = 256;
  const brCtx = bronzeCanvas.getContext('2d')!;
  brCtx.fillStyle = '#808080';
  brCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) {
    const px = Math.abs((Math.sin(i * 19.31) * 4321.1) % 1) * 256;
    const py = Math.abs((Math.sin(i * 67.11) * 8192.4) % 1) * 256;
    const shade = 100 + (i % 65);
    brCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    brCtx.beginPath();
    brCtx.arc(px, py, 2 + (i % 5), 0, Math.PI * 2);
    brCtx.fill();
  }

  // 4. Soft Radial Contact Shadow Disc
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(64, 64, 8, 64, 64, 62);
  sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
  sGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.45)');
  sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 128, 128);

  // 5. Occult Goetia Seal Floor Decal
  const sigilCanvas = document.createElement('canvas');
  sigilCanvas.width = 512;
  sigilCanvas.height = 512;
  const gCtx = sigilCanvas.getContext('2d')!;
  gCtx.clearRect(0, 0, 512, 512);
  gCtx.translate(256, 256);
  gCtx.strokeStyle = 'rgba(194, 58, 92, 0.9)';
  gCtx.lineWidth = 4;
  gCtx.beginPath();
  gCtx.arc(0, 0, 232, 0, Math.PI * 2);
  gCtx.stroke();
  gCtx.beginPath();
  gCtx.arc(0, 0, 198, 0, Math.PI * 2);
  gCtx.stroke();

  // Geometric Solomon star & runes
  gCtx.lineWidth = 3;
  for (let s = 0; s < 2; s++) {
    gCtx.save();
    gCtx.rotate((s * Math.PI) / 3);
    gCtx.beginPath();
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI * 2) / 3;
      const x = Math.cos(a) * 194;
      const y = Math.sin(a) * 194;
      if (k === 0) gCtx.moveTo(x, y);
      else gCtx.lineTo(x, y);
    }
    gCtx.closePath();
    gCtx.stroke();
    gCtx.restore();
  }
  // Tick marks around outer ring
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI * 2) / 36;
    gCtx.beginPath();
    gCtx.moveTo(Math.cos(a) * 204, Math.sin(a) * 204);
    gCtx.lineTo(Math.cos(a) * 226, Math.sin(a) * 226);
    gCtx.stroke();
  }

  // 6. Soft Glow Particle Sprite
  const partCanvas = document.createElement('canvas');
  partCanvas.width = 64;
  partCanvas.height = 64;
  const pCtx = partCanvas.getContext('2d')!;
  const pGrad = pCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  pGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  pGrad.addColorStop(0.4, 'rgba(255, 255, 255, 0.65)');
  pGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, 64, 64);

  const floorColor = new THREE.CanvasTexture(floorCanvas);
  floorColor.colorSpace = THREE.SRGBColorSpace;
  floorColor.wrapS = THREE.RepeatWrapping;
  floorColor.wrapT = THREE.RepeatWrapping;
  floorColor.repeat.set(9, 9);
  floorColor.anisotropy = maxAnisotropy;

  const floorBump = new THREE.CanvasTexture(bumpCanvas);
  floorBump.wrapS = THREE.RepeatWrapping;
  floorBump.wrapT = THREE.RepeatWrapping;
  floorBump.repeat.set(9, 9);
  floorBump.anisotropy = maxAnisotropy;

  const bronzeBump = new THREE.CanvasTexture(bronzeCanvas);
  bronzeBump.wrapS = THREE.RepeatWrapping;
  bronzeBump.wrapT = THREE.RepeatWrapping;
  bronzeBump.repeat.set(2, 2);

  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  const sealSigil = new THREE.CanvasTexture(sigilCanvas);
  sealSigil.colorSpace = THREE.SRGBColorSpace;
  const particleSoft = new THREE.CanvasTexture(partCanvas);

  return {
    floorColor,
    floorBump,
    bronzeBump,
    contactShadow,
    sealSigil,
    particleSoft,
    dispose: () => {
      floorColor.dispose();
      floorBump.dispose();
      bronzeBump.dispose();
      contactShadow.dispose();
      sealSigil.dispose();
      particleSoft.dispose();
    },
  };
}
