import * as THREE from 'three';

export interface ProceduralTextures {
  floorColor: THREE.CanvasTexture;
  floorBump: THREE.CanvasTexture;
  floorRoughness: THREE.CanvasTexture;
  floorEmissive: THREE.CanvasTexture;
  bronzeBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  sealSigil: THREE.CanvasTexture;
  particleSoft: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  // 1. Diablo IV style dark basalt & oxidized bronze inlay floor albedo (512x512)
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = 512;
  floorCanvas.height = 512;
  const fCtx = floorCanvas.getContext('2d')!;

  fCtx.fillStyle = '#141013';
  fCtx.fillRect(0, 0, 512, 512);

  // Layered ash, soot, and dried rust-blood mottling
  for (let i = 0; i < 1200; i++) {
    const x = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1) * 512;
    const y = Math.abs((Math.sin(i * 78.233) * 43758.5453) % 1) * 512;
    const r = 3 + (i % 16);
    if (i % 7 === 0) {
      fCtx.fillStyle = 'rgba(72, 28, 22, 0.16)';
    } else if (i % 3 === 0) {
      fCtx.fillStyle = 'rgba(46, 35, 29, 0.24)';
    } else {
      fCtx.fillStyle = 'rgba(6, 5, 8, 0.42)';
    }
    fCtx.beginPath();
    fCtx.arc(x, y, r, 0, Math.PI * 2);
    fCtx.fill();
  }

  // Flagstone slabs & hammered bronze inlays (4x4 grid per tile)
  const step = 128;
  for (let gx = 0; gx < 4; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      const x0 = gx * step;
      const y0 = gy * step;

      // Subtle per-slab tonal variation
      const toneShift = ((gx * 7 + gy * 13) % 5) * 3;
      fCtx.fillStyle = `rgba(${24 + toneShift}, ${19 + toneShift}, ${22 + toneShift}, 0.28)`;
      fCtx.fillRect(x0 + 4, y0 + 4, step - 8, step - 8);

      // Deep dark mortar seam
      fCtx.strokeStyle = '#050406';
      fCtx.lineWidth = 5;
      fCtx.strokeRect(x0 + 2, y0 + 2, step - 4, step - 4);

      // Bevel catch-light edge on top/left of flagstone
      fCtx.strokeStyle = 'rgba(130, 108, 92, 0.12)';
      fCtx.lineWidth = 1.5;
      fCtx.beginPath();
      fCtx.moveTo(x0 + 5, y0 + step - 6);
      fCtx.lineTo(x0 + 5, y0 + 5);
      fCtx.lineTo(x0 + step - 6, y0 + 5);
      fCtx.stroke();

      // Oxidized bronze trim accent
      fCtx.strokeStyle =
        (gx + gy) % 2 === 0
          ? 'rgba(138, 92, 48, 0.36)'
          : 'rgba(78, 59, 52, 0.26)';
      fCtx.lineWidth = 1.6;
      fCtx.strokeRect(x0 + 9, y0 + 9, step - 18, step - 18);

      // Corner rivets
      fCtx.fillStyle = '#5c3f26';
      const offsets = [14, step - 14];
      for (const ox of offsets) {
        for (const oy of offsets) {
          fCtx.beginPath();
          fCtx.arc(x0 + ox, y0 + oy, 2.4, 0, Math.PI * 2);
          fCtx.fill();
        }
      }
    }
  }

  // 2. Floor bump relief (linear space)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#929292';
  bCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) {
    const px = Math.abs((Math.sin(i * 39.17) * 9182.3) % 1) * 512;
    const py = Math.abs((Math.sin(i * 91.73) * 7312.7) % 1) * 512;
    const v = 78 + (i % 105);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(px, py, 2 + (i % 5), 2 + (i % 5));
  }
  bCtx.strokeStyle = '#101010';
  bCtx.lineWidth = 6;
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

  // 3. Floor roughness map (linear space): worn specular center slabs, matte dusty seams
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#b8b8b8';
  rCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const px = Math.abs((Math.sin(i * 17.7) * 5123.4) % 1) * 512;
    const py = Math.abs((Math.sin(i * 53.3) * 8912.1) % 1) * 512;
    const rad = 10 + (i % 26);
    const val = i % 3 === 0 ? 96 : 210; // low = glossy damp slate, high = dry soot
    rCtx.fillStyle = `rgba(${val},${val},${val},0.35)`;
    rCtx.beginPath();
    rCtx.arc(px, py, rad, 0, Math.PI * 2);
    rCtx.fill();
  }
  rCtx.strokeStyle = '#efefef';
  rCtx.lineWidth = 7;
  for (let g = 0; g <= 512; g += step) {
    rCtx.beginPath();
    rCtx.moveTo(g, 0);
    rCtx.lineTo(g, 512);
    rCtx.stroke();
    rCtx.beginPath();
    rCtx.moveTo(0, g);
    rCtx.lineTo(512, g);
    rCtx.stroke();
  }

  // 4. Subtle floor ember crack veins (sRGB emissive map, intensity modulated per Act)
  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = 512;
  emissiveCanvas.height = 512;
  const eCtx = emissiveCanvas.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, 512, 512);
  eCtx.strokeStyle = 'rgba(255, 110, 45, 0.55)';
  eCtx.lineWidth = 1.6;
  for (let c = 0; c < 10; c++) {
    let cx = ((c * 137) % 512);
    let cy = ((c * 211) % 512);
    eCtx.beginPath();
    eCtx.moveTo(cx, cy);
    for (let seg = 0; seg < 6; seg++) {
      cx += Math.cos(c * 1.9 + seg * 1.1) * 26;
      cy += Math.sin(c * 2.3 + seg * 0.9) * 26;
      eCtx.lineTo(cx, cy);
    }
    eCtx.stroke();
  }

  // 5. Hammered Bronze Bump Texture
  const bronzeCanvas = document.createElement('canvas');
  bronzeCanvas.width = 256;
  bronzeCanvas.height = 256;
  const brCtx = bronzeCanvas.getContext('2d')!;
  brCtx.fillStyle = '#808080';
  brCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const px = Math.abs((Math.sin(i * 19.31) * 4321.1) % 1) * 256;
    const py = Math.abs((Math.sin(i * 67.11) * 8192.4) % 1) * 256;
    const shade = 92 + (i % 78);
    brCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    brCtx.beginPath();
    brCtx.arc(px, py, 2 + (i % 5), 0, Math.PI * 2);
    brCtx.fill();
  }

  // 6. Soft Radial Contact Shadow Disc
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.9)');
  sGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.48)');
  sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 128, 128);

  // 7. Occult Goetia Seal Floor Decal
  const sigilCanvas = document.createElement('canvas');
  sigilCanvas.width = 512;
  sigilCanvas.height = 512;
  const gCtx = sigilCanvas.getContext('2d')!;
  gCtx.clearRect(0, 0, 512, 512);
  gCtx.translate(256, 256);

  // Soft outer glow halo
  const ringGlow = gCtx.createRadialGradient(0, 0, 150, 0, 0, 245);
  ringGlow.addColorStop(0, 'rgba(194, 58, 92, 0)');
  ringGlow.addColorStop(0.75, 'rgba(194, 58, 92, 0.22)');
  ringGlow.addColorStop(1, 'rgba(194, 58, 92, 0)');
  gCtx.fillStyle = ringGlow;
  gCtx.beginPath();
  gCtx.arc(0, 0, 245, 0, Math.PI * 2);
  gCtx.fill();

  gCtx.strokeStyle = 'rgba(225, 72, 108, 0.94)';
  gCtx.lineWidth = 4.2;
  gCtx.beginPath();
  gCtx.arc(0, 0, 232, 0, Math.PI * 2);
  gCtx.stroke();
  gCtx.beginPath();
  gCtx.arc(0, 0, 198, 0, Math.PI * 2);
  gCtx.stroke();
  gCtx.lineWidth = 2.2;
  gCtx.beginPath();
  gCtx.arc(0, 0, 108, 0, Math.PI * 2);
  gCtx.stroke();

  // Geometric Solomon hexagram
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
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI * 2) / 36;
    gCtx.beginPath();
    gCtx.moveTo(Math.cos(a) * 204, Math.sin(a) * 204);
    gCtx.lineTo(Math.cos(a) * (i % 3 === 0 ? 230 : 220), Math.sin(a) * (i % 3 === 0 ? 230 : 220));
    gCtx.stroke();
  }

  // 8. Soft Glow Particle & Brazier Halo Sprite
  const partCanvas = document.createElement('canvas');
  partCanvas.width = 64;
  partCanvas.height = 64;
  const pCtx = partCanvas.getContext('2d')!;
  const pGrad = pCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  pGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  pGrad.addColorStop(0.35, 'rgba(255, 210, 160, 0.72)');
  pGrad.addColorStop(0.7, 'rgba(255, 120, 60, 0.25)');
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

  const floorRoughness = new THREE.CanvasTexture(roughCanvas);
  floorRoughness.wrapS = THREE.RepeatWrapping;
  floorRoughness.wrapT = THREE.RepeatWrapping;
  floorRoughness.repeat.set(9, 9);
  floorRoughness.anisotropy = maxAnisotropy;

  const floorEmissive = new THREE.CanvasTexture(emissiveCanvas);
  floorEmissive.colorSpace = THREE.SRGBColorSpace;
  floorEmissive.wrapS = THREE.RepeatWrapping;
  floorEmissive.wrapT = THREE.RepeatWrapping;
  floorEmissive.repeat.set(6, 6);

  const bronzeBump = new THREE.CanvasTexture(bronzeCanvas);
  bronzeBump.wrapS = THREE.RepeatWrapping;
  bronzeBump.wrapT = THREE.RepeatWrapping;
  bronzeBump.repeat.set(2, 2);

  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  const sealSigil = new THREE.CanvasTexture(sigilCanvas);
  sealSigil.colorSpace = THREE.SRGBColorSpace;
  const particleSoft = new THREE.CanvasTexture(partCanvas);
  particleSoft.colorSpace = THREE.SRGBColorSpace;

  return {
    floorColor,
    floorBump,
    floorRoughness,
    floorEmissive,
    bronzeBump,
    contactShadow,
    sealSigil,
    particleSoft,
    dispose: () => {
      floorColor.dispose();
      floorBump.dispose();
      floorRoughness.dispose();
      floorEmissive.dispose();
      bronzeBump.dispose();
      contactShadow.dispose();
      sealSigil.dispose();
      particleSoft.dispose();
    },
  };
}
