import * as THREE from 'three';
import { ActNumber, EnemyArchetype, PactAltar, PillarCollider } from './types';

export interface GaapRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  riftShard: THREE.Mesh;
  riftOrbMat: THREE.MeshStandardMaterial;
}

export interface PaimonRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  arcaneOrb: THREE.Mesh;
  arcaneRing: THREE.Mesh;
  orbMat: THREE.MeshStandardMaterial;
}

export interface BelialRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  bladeMat: THREE.MeshStandardMaterial;
}

export interface RiftGateVisual {
  gateBarsGroup: THREE.Group;
  riftPortalGroup: THREE.Group;
  portalRing: THREE.Mesh;
  portalCoreMat: THREE.MeshBasicMaterial;
}

export interface AltarVisual {
  id: string;
  group: THREE.Group;
  crystal: THREE.Mesh;
  crystalMat: THREE.MeshStandardMaterial;
  sigilRing: THREE.Mesh;
}

export interface SummonRig {
  root: THREE.Group;
  core: THREE.Mesh;
  ring: THREE.Mesh;
  coreMat: THREE.MeshStandardMaterial;
}

export interface TokisakiRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group; // Contains weapon + cursed Seal of Sealing
  sealRingMat: THREE.MeshStandardMaterial;
  sealVeinMat: THREE.MeshStandardMaterial;
  bladeMat: THREE.MeshStandardMaterial;
  coatMat: THREE.MeshStandardMaterial;
}

export interface EnemyRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  telegraphRing: THREE.Mesh;
  telegraphMat: THREE.MeshBasicMaterial;
  shieldHalo: THREE.Mesh;
  markHalo: THREE.Mesh;
  flashMaterials: THREE.MeshStandardMaterial[];
  baseEmissives: THREE.Color[];
  limbA: THREE.Object3D;
  limbB: THREE.Object3D;
}

const _sharedGeos = new Map<string, THREE.BufferGeometry>();

function cachedGeo<T extends THREE.BufferGeometry>(
  key: string,
  factory: () => T
): T {
  let g = _sharedGeos.get(key) as T | undefined;
  if (!g) {
    g = factory();
    g.userData.__shared = true;
    _sharedGeos.set(key, g);
  }
  return g;
}

export function disposeGroupResources(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !mesh.geometry.userData?.__shared) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => m.dispose());
    } else if (mat) {
      mat.dispose();
    }
  });
}

export function buildTokisakiModel(
  shadowTex: THREE.Texture,
  bronzeBump: THREE.Texture
): TokisakiRig {
  const root = new THREE.Group();

  // Contact shadow disc
  const shadowPlane = new THREE.Mesh(
    cachedGeo('shadow-075', () => new THREE.CircleGeometry(0.75, 24)),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.015;
  root.add(shadowPlane);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Materials with deliberate roughness/metalness contrast & IBL catchlights
  const coatMat = new THREE.MeshStandardMaterial({
    color: 0x17141d,
    roughness: 0.84,
    metalness: 0.1,
    envMapIntensity: 0.85,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x2b1e1a,
    roughness: 0.58,
    metalness: 0.18,
    envMapIntensity: 1.0,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xc9b5a6,
    roughness: 0.72,
    metalness: 0.04,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x100f14,
    roughness: 0.9,
    metalness: 0.05,
  });
  const sealVeinMat = new THREE.MeshStandardMaterial({
    color: 0x2a1426,
    emissive: 0x9b1c4e,
    emissiveIntensity: 1.35,
    roughness: 0.3,
    metalness: 0.6,
  });
  const sealRingMat = new THREE.MeshStandardMaterial({
    color: 0xb08448,
    emissive: 0xc8235d,
    emissiveIntensity: 1.9,
    roughness: 0.2,
    metalness: 0.92,
    bumpMap: bronzeBump,
    bumpScale: 0.025,
    envMapIntensity: 1.45,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x7c7270,
    roughness: 0.26,
    metalness: 0.9,
    bumpMap: bronzeBump,
    bumpScale: 0.03,
    envMapIntensity: 1.5,
  });

  // Legs (bottom-center grounded)
  const legGeo = cachedGeo('leg-tokisaki', () => new THREE.CapsuleGeometry(0.11, 0.44, 6, 10));
  const leftLeg = new THREE.Mesh(legGeo, leatherMat);
  leftLeg.position.set(-0.16, 0.34, 0);
  leftLeg.castShadow = true;
  bodyGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, leatherMat);
  rightLeg.position.set(0.16, 0.34, 0);
  rightLeg.castShadow = true;
  bodyGroup.add(rightLeg);

  // Tattered long coat skirt (LatheGeometry flare)
  const coatPoints = [
    new THREE.Vector2(0.42, 0.22),
    new THREE.Vector2(0.36, 0.65),
    new THREE.Vector2(0.28, 1.05),
    new THREE.Vector2(0.32, 1.38),
    new THREE.Vector2(0.18, 1.46),
  ];
  const coatMesh = new THREE.Mesh(
    new THREE.LatheGeometry(coatPoints, 12),
    coatMat
  );
  coatMesh.castShadow = true;
  coatMesh.receiveShadow = true;
  bodyGroup.add(coatMesh);

  // Chest harness / bronze buckle
  const harness = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.27, 0.48, 10),
    leatherMat
  );
  harness.position.y = 1.18;
  harness.castShadow = true;
  bodyGroup.add(harness);

  // High collar shawl
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.08, 8, 16),
    coatMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.46;
  bodyGroup.add(collar);

  // Head & dark windswept hair
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), skinMat);
  head.position.set(0, 1.66, 0.02);
  head.castShadow = true;
  bodyGroup.add(head);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.225, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.position.set(0, 1.68, -0.01);
  hairCap.rotation.x = -0.22;
  bodyGroup.add(hairCap);

  // Subtle pale cynical eyes
  const eyeGeo = new THREE.BoxGeometry(0.055, 0.022, 0.03);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe6d4c3 });
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.075, 1.67, 0.2);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(0.075, 1.67, 0.2);
  bodyGroup.add(eyeL, eyeR);

  // Left arm
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.36, 1.34, 0);
  const leftSleeve = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.085, 0.36, 6, 8),
    coatMat
  );
  leftSleeve.position.y = -0.22;
  leftSleeve.castShadow = true;
  leftArm.add(leftSleeve);
  bodyGroup.add(leftArm);

  // Right arm — Cursed Arm with Seal of Sealing + Rusted Iron Bar/Blade
  const rightArm = new THREE.Group();
  rightArm.position.set(0.37, 1.34, 0);

  const upperArm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.09, 0.26, 6, 8),
    coatMat
  );
  upperArm.position.y = -0.14;
  upperArm.castShadow = true;
  rightArm.add(upperArm);

  // Exposed cursed forearm with dark metallic veins
  const cursedForearm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.082, 0.068, 0.34, 10),
    sealVeinMat
  );
  cursedForearm.position.set(0, -0.39, 0.06);
  cursedForearm.rotation.x = -0.35;
  rightArm.add(cursedForearm);

  // The Seal of Sealing cuff ring embedded in the wrist/forearm
  const sealCuff = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.032, 8, 18),
    sealRingMat
  );
  sealCuff.position.set(0, -0.43, 0.08);
  sealCuff.rotation.x = Math.PI / 2 - 0.35;
  rightArm.add(sealCuff);

  // Rusted Ossuary Cleaver / Iron Bar weapon
  const weaponGroup = new THREE.Group();
  weaponGroup.position.set(0, -0.52, 0.14);
  weaponGroup.rotation.x = Math.PI / 2 - 0.25;

  const hilt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.036, 0.32, 8),
    leatherMat
  );
  weaponGroup.add(hilt);

  const guard = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.05, 0.07),
    sealRingMat
  );
  guard.position.y = 0.16;
  weaponGroup.add(guard);

  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 1.05, 0.035),
    bladeMat
  );
  blade.position.y = 0.72;
  blade.castShadow = true;
  weaponGroup.add(blade);

  rightArm.add(weaponGroup);
  bodyGroup.add(rightArm);

  return {
    root,
    bodyGroup,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    sealRingMat,
    sealVeinMat,
    bladeMat,
    coatMat,
  };
}

export function buildEnemyModel(
  archetype: EnemyArchetype,
  shadowTex: THREE.Texture,
  bronzeBump: THREE.Texture
): EnemyRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const isLargeBoss =
    archetype === 'warden' ||
    archetype === 'duke_mirrors' ||
    archetype === 'prelate' ||
    archetype === 'architect';
  const shadowSize = isLargeBoss ? 1.45 : archetype === 'sentinel' ? 1.0 : 0.75;
  const shadowPlane = new THREE.Mesh(
    cachedGeo(`shadow-${shadowSize}`, () => new THREE.CircleGeometry(shadowSize, 20)),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.015;
  root.add(shadowPlane);

  // Ground telegraph ring (visible during windup!)
  const ringRadius = isLargeBoss ? 2.6 : archetype === 'sentinel' ? 1.65 : 1.1;
  const telegraphMat = new THREE.MeshBasicMaterial({
    color:
      archetype === 'acolyte' || archetype === 'duke_mirrors'
        ? 0xa855f7
        : archetype === 'illusion'
        ? 0x2dd4bf
        : 0xdc2626,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const telegraphRing = new THREE.Mesh(
    cachedGeo(`tele-${ringRadius}`, () => new THREE.RingGeometry(ringRadius * 0.78, ringRadius, 28)),
    telegraphMat
  );
  telegraphRing.rotation.x = -Math.PI / 2;
  telegraphRing.position.y = 0.03;
  root.add(telegraphRing);

  const shieldHalo = new THREE.Mesh(
    cachedGeo('shield-halo', () => new THREE.TorusGeometry(1.45, 0.08, 8, 28)),
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    })
  );
  shieldHalo.rotation.x = Math.PI / 2;
  shieldHalo.position.y = 1.25;
  shieldHalo.visible = false;
  root.add(shieldHalo);

  const markHalo = new THREE.Mesh(
    cachedGeo('mark-halo', () => new THREE.RingGeometry(0.55, 0.72, 20)),
    new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  markHalo.rotation.x = -Math.PI / 2;
  markHalo.position.y = 0.045;
  markHalo.visible = false;
  root.add(markHalo);

  const flashMaterials: THREE.MeshStandardMaterial[] = [];
  const baseEmissives: THREE.Color[] = [];

  const registerMat = (mat: THREE.MeshStandardMaterial) => {
    flashMaterials.push(mat);
    baseEmissives.push(mat.emissive.clone());
    return mat;
  };

  let limbA: THREE.Object3D = new THREE.Group();
  let limbB: THREE.Object3D = new THREE.Group();

  if (archetype === 'butcher') {
    const fleshMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x5d4440,
        roughness: 0.78,
        metalness: 0.05,
      })
    );
    const apronMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b1f1c,
        roughness: 0.65,
        metalness: 0.2,
      })
    );
    const ironMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x736966,
        roughness: 0.35,
        metalness: 0.85,
        bumpMap: bronzeBump,
        bumpScale: 0.03,
      })
    );
    const eyeGlow = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0xff5a2a,
        emissive: 0xff3c00,
        emissiveIntensity: 1.5,
        roughness: 0.2,
      })
    );

    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.38, 0.88, 10),
      apronMat
    );
    torso.position.y = 0.78;
    torso.rotation.x = 0.2;
    torso.castShadow = true;
    bodyGroup.add(torso);

    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), fleshMat);
    head.position.set(0, 1.32, 0.14);
    head.castShadow = true;
    bodyGroup.add(head);

    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.07, 0.18),
      eyeGlow
    );
    visor.position.set(0, 1.34, 0.28);
    bodyGroup.add(visor);

    limbA = new THREE.Group();
    limbA.position.set(0.36, 1.05, 0.08);
    const armR = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.09, 0.36, 5, 8),
      fleshMat
    );
    armR.position.y = -0.22;
    const cleaver = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.68, 0.24),
      ironMat
    );
    cleaver.position.set(0, -0.48, 0.26);
    cleaver.rotation.x = Math.PI / 3;
    cleaver.castShadow = true;
    limbA.add(armR, cleaver);
    bodyGroup.add(limbA);

    limbB = new THREE.Group();
    limbB.position.set(-0.36, 1.05, 0.08);
    const armL = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.085, 0.34, 5, 8),
      fleshMat
    );
    armL.position.y = -0.2;
    limbB.add(armL);
    bodyGroup.add(limbB);
  } else if (archetype === 'sentinel') {
    const bronzeMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x7c5832,
        roughness: 0.36,
        metalness: 0.84,
        bumpMap: bronzeBump,
        bumpScale: 0.04,
      })
    );
    const darkIronMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x221d1e,
        roughness: 0.72,
        metalness: 0.45,
      })
    );
    const coreMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0xff6a24,
        emissive: 0xe64100,
        emissiveIntensity: 2.0,
        roughness: 0.25,
      })
    );

    const chassis = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.4, 1.18, 10),
      darkIronMat
    );
    chassis.position.y = 0.88;
    chassis.castShadow = true;
    bodyGroup.add(chassis);

    const furnaceCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      coreMat
    );
    furnaceCore.position.set(0, 1.02, 0.34);
    bodyGroup.add(furnaceCore);

    const helm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.28, 0.42, 8),
      bronzeMat
    );
    helm.position.y = 1.66;
    helm.castShadow = true;
    bodyGroup.add(helm);

    // Horned pauldrons
    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 0.56, 7),
        bronzeMat
      );
      pauldron.position.set(side * 0.54, 1.46, 0);
      pauldron.rotation.z = -side * 0.55;
      pauldron.castShadow = true;
      bodyGroup.add(pauldron);
    }

    // Shield arm
    limbB = new THREE.Group();
    limbB.position.set(-0.58, 1.05, 0.22);
    const shield = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 1.15, 0.72),
      bronzeMat
    );
    shield.rotation.y = 0.45;
    shield.castShadow = true;
    limbB.add(shield);
    bodyGroup.add(limbB);

    // Mace arm
    limbA = new THREE.Group();
    limbA.position.set(0.58, 1.18, 0.1);
    const maceShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6),
      darkIronMat
    );
    maceShaft.position.set(0, -0.3, 0.25);
    maceShaft.rotation.x = Math.PI / 3;
    const maceHead = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.22, 0),
      bronzeMat
    );
    maceHead.position.set(0, -0.52, 0.62);
    limbA.add(maceShaft, maceHead);
    bodyGroup.add(limbA);
  } else if (archetype === 'acolyte') {
    const robeMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x24172b,
        roughness: 0.85,
        metalness: 0.08,
      })
    );
    const sigilMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0xc084fc,
        emissive: 0x9333ea,
        emissiveIntensity: 2.2,
        roughness: 0.2,
        metalness: 0.6,
      })
    );
    const boneMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0xc8bfa8,
        roughness: 0.68,
        metalness: 0.08,
      })
    );

    // Floating tattered robe cone
    const robe = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 1.45, 10),
      robeMat
    );
    robe.position.y = 0.95;
    robe.castShadow = true;
    bodyGroup.add(robe);

    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), robeMat);
    hood.position.set(0, 1.68, 0.04);
    bodyGroup.add(hood);

    const mask = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), boneMat);
    mask.position.set(0, 1.66, 0.18);
    bodyGroup.add(mask);

    // Orbiting ritual talisman ring
    limbA = new THREE.Group();
    limbA.position.y = 1.2;
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.028, 6, 18),
      sigilMat
    );
    halo.rotation.x = Math.PI / 2.4;
    limbA.add(halo);
    bodyGroup.add(limbA);

    limbB = new THREE.Group();
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), sigilMat);
    orb.position.set(0, 1.25, 0.48);
    limbB.add(orb);
    bodyGroup.add(limbB);
  } else if (archetype === 'warden') {
    // Warden (Vanguarda de Latão — Halphas/Malphas fused vanguard)
    const brassMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x9a6d38,
        roughness: 0.28,
        metalness: 0.9,
        bumpMap: bronzeBump,
        bumpScale: 0.05,
      })
    );
    const fleshIronMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x2c1b1d,
        roughness: 0.72,
        metalness: 0.35,
      })
    );
    const infernoMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0xff451a,
        emissive: 0xd92600,
        emissiveIntensity: 2.3,
        roughness: 0.2,
      })
    );

    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.62, 1.75, 12),
      fleshIronMat
    );
    torso.position.y = 1.25;
    torso.castShadow = true;
    bodyGroup.add(torso);

    const chestCage = new THREE.Mesh(
      new THREE.TorusGeometry(0.66, 0.11, 8, 16),
      brassMat
    );
    chestCage.rotation.x = Math.PI / 2;
    chestCage.position.y = 1.45;
    bodyGroup.add(chestCage);

    const furnaceEye = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      infernoMat
    );
    furnaceEye.position.set(0, 1.42, 0.62);
    bodyGroup.add(furnaceEye);

    const crownHelm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.42, 0.6, 8),
      brassMat
    );
    crownHelm.position.y = 2.35;
    crownHelm.castShadow = true;
    bodyGroup.add(crownHelm);

    // Dual back furnace chimneys
    for (const side of [-1, 1]) {
      const stack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.18, 0.95, 8),
        brassMat
      );
      stack.position.set(side * 0.56, 2.25, -0.36);
      stack.rotation.z = -side * 0.22;
      stack.castShadow = true;
      bodyGroup.add(stack);

      const emberCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 8, 8),
        infernoMat
      );
      emberCap.position.set(side * 0.66, 2.7, -0.36);
      bodyGroup.add(emberCap);
    }

    // Giant Executioner Halberd
    limbA = new THREE.Group();
    limbA.position.set(0.88, 1.65, 0.2);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8),
      fleshIronMat
    );
    pole.position.set(0, -0.2, 0.55);
    pole.rotation.x = Math.PI / 2.6;
    const axeBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.85, 0.55),
      brassMat
    );
    axeBlade.position.set(0, -0.65, 1.45);
    axeBlade.castShadow = true;
    limbA.add(pole, axeBlade);
    bodyGroup.add(limbA);

    limbB = new THREE.Group();
    limbB.position.set(-0.88, 1.55, 0.2);
    const gaunt = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32, 0),
      brassMat
    );
    gaunt.position.set(0, -0.55, 0.25);
    limbB.add(gaunt);
    bodyGroup.add(limbB);
  } else if (archetype === 'illusion') {
    const shadeMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e2c34,
        emissive: 0x0f766e,
        emissiveIntensity: 0.55,
        roughness: 0.45,
        metalness: 0.3,
        transparent: true,
        opacity: 0.88,
      })
    );
    const glintMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x5eead4,
        emissive: 0x14b8a6,
        emissiveIntensity: 2.0,
        roughness: 0.2,
      })
    );

    const cloak = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.42, 1.35, 10),
      shadeMat
    );
    cloak.position.y = 0.78;
    cloak.castShadow = true;
    bodyGroup.add(cloak);

    const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), shadeMat);
    head.position.set(0, 1.62, 0.04);
    bodyGroup.add(head);

    const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.16), glintMat);
    eyes.position.set(0, 1.64, 0.18);
    bodyGroup.add(eyes);

    limbA = new THREE.Group();
    limbA.position.set(0.34, 1.1, 0.08);
    const shardBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.9, 0.14),
      glintMat
    );
    shardBlade.position.set(0, -0.32, 0.28);
    shardBlade.rotation.x = Math.PI / 3;
    limbA.add(shardBlade);
    bodyGroup.add(limbA);

    limbB = new THREE.Group();
    limbB.position.set(-0.34, 1.1, 0.08);
    const mirrorShard = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      glintMat
    );
    mirrorShard.position.set(0, -0.25, 0.15);
    limbB.add(mirrorShard);
    bodyGroup.add(limbB);
  } else if (archetype === 'duke_mirrors') {
    const obsidianMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x161b26,
        roughness: 0.22,
        metalness: 0.85,
      })
    );
    const mirrorGoldMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0xb88642,
        emissive: 0x3b230a,
        emissiveIntensity: 0.4,
        roughness: 0.25,
        metalness: 0.9,
        bumpMap: bronzeBump,
        bumpScale: 0.04,
      })
    );
    const tealGlow = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x67e8f9,
        emissive: 0x06b6d4,
        emissiveIntensity: 2.3,
        roughness: 0.18,
      })
    );

    const robe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.78, 1.95, 12),
      obsidianMat
    );
    robe.position.y = 1.05;
    robe.castShadow = true;
    bodyGroup.add(robe);

    const chestMirror = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.38, 0),
      tealGlow
    );
    chestMirror.position.set(0, 1.38, 0.48);
    bodyGroup.add(chestMirror);

    const helm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.34, 0.52, 8),
      mirrorGoldMat
    );
    helm.position.y = 2.28;
    bodyGroup.add(helm);

    // Twin reflective wings
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 1.35, 0.65),
        obsidianMat
      );
      wing.position.set(side * 0.86, 1.75, -0.25);
      wing.rotation.z = -side * 0.35;
      bodyGroup.add(wing);
    }

    limbA = new THREE.Group();
    limbA.position.y = 1.45;
    const mirrorRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.055, 8, 22),
      tealGlow
    );
    mirrorRing.rotation.x = Math.PI / 2.2;
    limbA.add(mirrorRing);
    bodyGroup.add(limbA);

    limbB = new THREE.Group();
    limbB.position.set(0.68, 1.4, 0.25);
    const scepter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 1.8, 8),
      mirrorGoldMat
    );
    scepter.position.set(0, -0.2, 0.4);
    scepter.rotation.x = Math.PI / 3.2;
    limbB.add(scepter);
    bodyGroup.add(limbB);
  } else if (archetype === 'prelate') {
    const blackGlassMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x0f0c14,
        roughness: 0.16,
        metalness: 0.92,
      })
    );
    const crimsonGoldMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x991b1b,
        emissive: 0x7f1d1d,
        emissiveIntensity: 0.85,
        roughness: 0.32,
        metalness: 0.72,
      })
    );
    const eyeGlow = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xe11d48,
        emissiveIntensity: 2.5,
        roughness: 0.2,
      })
    );

    const cassock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.54, 0.82, 2.05, 10),
      blackGlassMat
    );
    cassock.position.y = 1.08;
    cassock.castShadow = true;
    bodyGroup.add(cassock);

    const sash = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.09, 8, 16),
      crimsonGoldMat
    );
    sash.rotation.x = Math.PI / 2;
    sash.position.y = 1.45;
    bodyGroup.add(sash);

    // Three-faced prelate crown motif (Balam)
    for (const offset of [-0.26, 0, 0.26]) {
      const head = new THREE.Mesh(
        new THREE.DodecahedronGeometry(offset === 0 ? 0.28 : 0.18, 0),
        blackGlassMat
      );
      head.position.set(offset, 2.34, offset === 0 ? 0.06 : -0.05);
      bodyGroup.add(head);
    }

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.06, 8, 22),
      eyeGlow
    );
    halo.position.set(0, 2.35, -0.35);
    bodyGroup.add(halo);

    limbA = new THREE.Group();
    limbA.position.set(0.82, 1.55, 0.18);
    const staff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.065, 2.5, 8),
      crimsonGoldMat
    );
    staff.position.set(0, -0.1, 0.55);
    staff.rotation.x = Math.PI / 2.6;
    const censer = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      eyeGlow
    );
    censer.position.set(0, -0.65, 1.35);
    limbA.add(staff, censer);
    bodyGroup.add(limbA);

    limbB = new THREE.Group();
    limbB.position.set(-0.82, 1.45, 0.18);
    const tome = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.55, 0.42),
      crimsonGoldMat
    );
    tome.position.set(0, -0.3, 0.22);
    limbB.add(tome);
    bodyGroup.add(limbB);
  } else {
    // Architect (Beleth #13 — Final Boss of the Broken Crown)
    const sovereignArmorMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x18131d,
        roughness: 0.28,
        metalness: 0.9,
        bumpMap: bronzeBump,
        bumpScale: 0.04,
      })
    );
    const brokenCrownMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0xeab308,
        emissive: 0xb45309,
        emissiveIntensity: 1.45,
        roughness: 0.22,
        metalness: 0.92,
      })
    );
    const eclipseCoreMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xbe123c,
        emissiveIntensity: 2.8,
        roughness: 0.18,
      })
    );

    const chassis = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 0.64, 2.15, 12),
      sovereignArmorMat
    );
    chassis.position.y = 1.35;
    chassis.castShadow = true;
    bodyGroup.add(chassis);

    const eclipseHeart = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.36, 0),
      eclipseCoreMat
    );
    eclipseHeart.position.set(0, 1.58, 0.65);
    bodyGroup.add(eclipseHeart);

    const helm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.4, 0.56, 8),
      sovereignArmorMat
    );
    helm.position.y = 2.65;
    helm.castShadow = true;
    bodyGroup.add(helm);

    // Fractured floating golden crown shards above head
    for (let k = 0; k < 5; k++) {
      const angle = (k * Math.PI * 2) / 5;
      const crownSpike = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.44, 5),
        brokenCrownMat
      );
      crownSpike.position.set(
        Math.cos(angle) * 0.42,
        3.08 + (k % 2) * 0.12,
        Math.sin(angle) * 0.42
      );
      crownSpike.rotation.z = -Math.cos(angle) * 0.25;
      bodyGroup.add(crownSpike);
    }

    // Back eclipse solar halo
    limbB = new THREE.Group();
    limbB.position.set(0, 2.05, -0.55);
    const eclipseRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.085, 8, 28),
      brokenCrownMat
    );
    limbB.add(eclipseRing);
    bodyGroup.add(limbB);

    // Solomon Greatsword
    limbA = new THREE.Group();
    limbA.position.set(0.98, 1.75, 0.22);
    const hilt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8),
      brokenCrownMat
    );
    hilt.position.set(0, -0.1, 0.25);
    hilt.rotation.x = Math.PI / 2.5;
    const greatsword = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 2.45, 0.34),
      eclipseCoreMat
    );
    greatsword.position.set(0, -0.55, 1.15);
    greatsword.rotation.x = Math.PI / 2.5;
    greatsword.castShadow = true;
    limbA.add(hilt, greatsword);
    bodyGroup.add(limbA);
  }

  return {
    root,
    bodyGroup,
    telegraphRing,
    telegraphMat,
    shieldHalo,
    markHalo,
    flashMaterials,
    baseEmissives,
    limbA,
    limbB,
  };
}

export function buildOssuaryEnvironmentProps(
  scene: THREE.Scene,
  colliders: PillarCollider[],
  bronzeBump: THREE.Texture,
  particleSoft?: THREE.Texture
): {
  brazierLights: THREE.PointLight[];
  brazierFlames: THREE.Mesh[];
  brazierHalos: THREE.Sprite[];
} {
  const brazierLights: THREE.PointLight[] = [];
  const brazierFlames: THREE.Mesh[] = [];
  const brazierHalos: THREE.Sprite[] = [];

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x1d191e,
    roughness: 0.88,
    metalness: 0.08,
    envMapIntensity: 0.8,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x865d35,
    roughness: 0.3,
    metalness: 0.88,
    bumpMap: bronzeBump,
    bumpScale: 0.055,
    envMapIntensity: 1.35,
  });
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xb7ab96,
    roughness: 0.78,
    metalness: 0.05,
  });
  const flameMat = new THREE.MeshStandardMaterial({
    color: 0xff5a1f,
    emissive: 0xff3b00,
    emissiveIntensity: 3.8,
    roughness: 0.25,
    toneMapped: false,
  });

  for (const col of colliders) {
    const group = new THREE.Group();
    group.position.set(col.x, 0, col.z);

    if (col.kind === 'pillar') {
      const base = new THREE.Mesh(
        cachedGeo('pillar-base', () => new THREE.CylinderGeometry(1.15, 1.28, 0.8, 8)),
        stoneMat
      );
      base.position.y = 0.4;
      base.castShadow = true;
      base.receiveShadow = true;
      group.add(base);

      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.82, 0.95, col.height - 1.4, 8),
        bronzeMat
      );
      shaft.position.y = col.height / 2;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      group.add(shaft);

      // Iron chain rings wrapped around the pillar
      const chainGeo = cachedGeo('pillar-chain', () => new THREE.TorusGeometry(0.95, 0.09, 6, 14));
      for (const ry of [1.8, 3.3, 4.8]) {
        const ring = new THREE.Mesh(chainGeo, stoneMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = ry;
        group.add(ring);
      }

      const cap = new THREE.Mesh(
        cachedGeo('pillar-cap', () => new THREE.CylinderGeometry(1.3, 0.9, 0.8, 8)),
        stoneMat
      );
      cap.position.y = col.height - 0.3;
      group.add(cap);
    } else if (col.kind === 'brazier') {
      const pedestal = new THREE.Mesh(
        cachedGeo('brazier-pedestal', () => new THREE.CylinderGeometry(0.45, 0.74, 1.15, 8)),
        stoneMat
      );
      pedestal.position.y = 0.57;
      pedestal.castShadow = true;
      pedestal.receiveShadow = true;
      group.add(pedestal);

      const bowl = new THREE.Mesh(
        cachedGeo('brazier-bowl', () => new THREE.CylinderGeometry(0.76, 0.42, 0.52, 10)),
        bronzeMat
      );
      bowl.position.y = 1.32;
      bowl.castShadow = true;
      group.add(bowl);

      const flame = new THREE.Mesh(
        cachedGeo('brazier-flame', () => new THREE.OctahedronGeometry(0.38, 1)),
        flameMat
      );
      flame.position.y = 1.72;
      group.add(flame);
      brazierFlames.push(flame);

      if (particleSoft) {
        const haloMat = new THREE.SpriteMaterial({
          map: particleSoft,
          color: 0xff6b24,
          transparent: true,
          opacity: 0.62,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const halo = new THREE.Sprite(haloMat);
        halo.position.y = 1.85;
        halo.scale.set(2.9, 2.9, 1);
        group.add(halo);
        brazierHalos.push(halo);
      }

      // Unshadowed point light (strictly <= 4 total)
      const pt = new THREE.PointLight(0xff6b24, 10.5, 17, 1.65);
      pt.position.set(col.x, 2.35, col.z);
      scene.add(pt);
      brazierLights.push(pt);
    } else if (col.kind === 'ossuary') {
      const mound = new THREE.Mesh(
        new THREE.ConeGeometry(1.32, 1.25, 9),
        stoneMat
      );
      mound.position.y = 0.62;
      mound.castShadow = true;
      mound.receiveShadow = true;
      group.add(mound);

      // Embedded skull-like bone clusters + iron spikes
      for (let k = 0; k < 5; k++) {
        const a = (k * Math.PI * 2) / 5;
        const skull = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.24, 0),
          boneMat
        );
        skull.position.set(Math.cos(a) * 0.68, 0.45 + (k % 2) * 0.25, Math.sin(a) * 0.68);
        group.add(skull);
      }

      const spike = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.12, 1.9, 6),
        bronzeMat
      );
      spike.position.y = 1.15;
      spike.rotation.z = 0.14;
      group.add(spike);
    }

    scene.add(group);
  }

  // Tall gothic catacomb perimeter walls enclosing Main Ossuary + Eastern Sealed Wing (x in [-20.6, 25.6])
  const wallHeight = 7.5;
  const nsWallGeo = new THREE.BoxGeometry(47.6, wallHeight, 1.4);
  const ewWallGeo = new THREE.BoxGeometry(42.4, wallHeight, 1.4);
  for (const side of [
    { geo: nsWallGeo, x: 2.5, z: -20.6, ry: 0 },
    { geo: nsWallGeo, x: 2.5, z: 20.6, ry: 0 },
    { geo: ewWallGeo, x: -20.6, z: 0, ry: Math.PI / 2 },
    { geo: ewWallGeo, x: 25.6, z: 0, ry: Math.PI / 2 },
  ]) {
    const wall = new THREE.Mesh(side.geo, stoneMat);
    wall.position.set(side.x, wallHeight / 2, side.z);
    wall.rotation.y = side.ry;
    wall.receiveShadow = true;
    scene.add(wall);
  }

  // Low catacomb partition walls at x = 14.5 flanking the Spatial Rift Gate (z in [-2.75, 2.75])
  // Kept low so Tokisaki and the Eastern Wing altars stay readable from the isometric camera
  const partHeight = 2.2;
  const partSegmentGeo = new THREE.BoxGeometry(1.3, partHeight, 17.2);
  const partCopingGeo = new THREE.BoxGeometry(1.5, 0.24, 17.2);
  for (const zCenter of [-11.35, 11.35]) {
    const partWall = new THREE.Mesh(partSegmentGeo, stoneMat);
    partWall.position.set(14.5, partHeight / 2, zCenter);
    partWall.castShadow = true;
    partWall.receiveShadow = true;
    scene.add(partWall);

    const coping = new THREE.Mesh(partCopingGeo, bronzeMat);
    coping.position.set(14.5, partHeight + 0.12, zCenter);
    scene.add(coping);
  }

  // Doorway jamb pillars flanking the Rift Gate
  for (const zJamb of [-2.85, 2.85]) {
    const jamb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.72, 6.2, 8),
      bronzeMat
    );
    jamb.position.set(14.5, 3.1, zJamb);
    jamb.castShadow = true;
    scene.add(jamb);
  }
  const lintel = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 1.4, 6.8),
    bronzeMat
  );
  lintel.position.set(14.5, 6.2, 0);
  scene.add(lintel);

  // Instanced wall buttresses (> 20 instances) for heavy cathedral rhythm
  const buttressGeo = new THREE.BoxGeometry(1.1, 8.2, 1.6);
  const buttressCount = 34;
  const buttresses = new THREE.InstancedMesh(buttressGeo, bronzeMat, buttressCount);
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let i = -3; i <= 5; i++) {
    const pos = i * 5 - 2.5;
    if (idx + 1 < buttressCount) {
      for (const zSign of [-1, 1]) {
        dummy.position.set(pos, 4.1, zSign * 19.8);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        buttresses.setMatrixAt(idx++, dummy.matrix);
      }
    }
  }
  for (let i = -3; i <= 4; i++) {
    const pos = i * 5 - 2.5;
    if (idx + 1 < buttressCount) {
      dummy.position.set(-19.8, 4.1, pos);
      dummy.rotation.set(0, Math.PI / 2, 0);
      dummy.updateMatrix();
      buttresses.setMatrixAt(idx++, dummy.matrix);

      dummy.position.set(24.8, 4.1, pos);
      dummy.rotation.set(0, Math.PI / 2, 0);
      dummy.updateMatrix();
      buttresses.setMatrixAt(idx++, dummy.matrix);
    }
  }
  buttresses.count = idx;
  buttresses.computeBoundingSphere();
  scene.add(buttresses);

  return { brazierLights, brazierFlames, brazierHalos };
}

export function buildGaapModel(
  shadowTex: THREE.Texture,
  bronzeBump: THREE.Texture
): GaapRig {
  const root = new THREE.Group();

  const shadowPlane = new THREE.Mesh(
    new THREE.CircleGeometry(0.7, 20),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.015;
  root.add(shadowPlane);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const officerCoatMat = new THREE.MeshStandardMaterial({
    color: 0x16202a,
    roughness: 0.82,
    metalness: 0.14,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x876740,
    roughness: 0.34,
    metalness: 0.82,
    bumpMap: bronzeBump,
    bumpScale: 0.02,
  });
  const paleSkinMat = new THREE.MeshStandardMaterial({
    color: 0xd0d6de,
    roughness: 0.65,
    metalness: 0.05,
  });
  const voidCleftMat = new THREE.MeshStandardMaterial({
    color: 0x06040a,
    emissive: 0x4c1d95,
    emissiveIntensity: 1.4,
    roughness: 0.25,
  });
  const riftOrbMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x7e22ce,
    emissiveIntensity: 2.2,
    roughness: 0.18,
    metalness: 0.7,
  });

  const legGeo = new THREE.CapsuleGeometry(0.095, 0.48, 5, 8);
  const leftLeg = new THREE.Mesh(legGeo, officerCoatMat);
  leftLeg.position.set(-0.14, 0.36, 0);
  leftLeg.castShadow = true;
  bodyGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, officerCoatMat);
  rightLeg.position.set(0.14, 0.36, 0);
  rightLeg.castShadow = true;
  bodyGroup.add(rightLeg);

  // Slender tattered officer greatcoat
  const coatPoints = [
    new THREE.Vector2(0.38, 0.24),
    new THREE.Vector2(0.31, 0.72),
    new THREE.Vector2(0.24, 1.15),
    new THREE.Vector2(0.29, 1.48),
    new THREE.Vector2(0.15, 1.56),
  ];
  const coat = new THREE.Mesh(new THREE.LatheGeometry(coatPoints, 12), officerCoatMat);
  coat.castShadow = true;
  bodyGroup.add(coat);

  // Officer brass shoulder epaulettes
  for (const side of [-1, 1]) {
    const ep = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.18), trimMat);
    ep.position.set(side * 0.31, 1.48, 0);
    ep.rotation.z = -side * 0.18;
    bodyGroup.add(ep);
  }

  // Pale head with vertical dark void cleft across right half
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), paleSkinMat);
  head.position.set(0, 1.74, 0.02);
  head.castShadow = true;
  bodyGroup.add(head);

  const cleft = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.42, 0.28),
    voidCleftMat
  );
  cleft.position.set(0.075, 1.75, 0.08);
  bodyGroup.add(cleft);

  // Single intact cold cyan eye on left side of face
  const eye = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.024, 0.03),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
  );
  eye.position.set(-0.07, 1.75, 0.2);
  bodyGroup.add(eye);

  // Orbiting spatial rift prism shard
  const riftShard = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18, 0),
    riftOrbMat
  );
  riftShard.position.set(0.45, 1.38, 0.22);
  bodyGroup.add(riftShard);

  return {
    root,
    bodyGroup,
    leftLeg,
    rightLeg,
    riftShard,
    riftOrbMat,
  };
}

export function buildRiftGateVisual(
  scene: THREE.Scene,
  bronzeBump: THREE.Texture
): RiftGateVisual {
  const gateBarsGroup = new THREE.Group();
  gateBarsGroup.position.set(14.5, 0, 0);

  const barMat = new THREE.MeshStandardMaterial({
    color: 0x6f4d2d,
    roughness: 0.36,
    metalness: 0.85,
    bumpMap: bronzeBump,
    bumpScale: 0.03,
  });
  const sealLockMat = new THREE.MeshStandardMaterial({
    color: 0x581c87,
    emissive: 0xa855f7,
    emissiveIntensity: 2.0,
    roughness: 0.25,
  });

  // Iron/Bronze sealed bars
  for (let i = -2; i <= 2; i++) {
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 5.4, 8),
      barMat
    );
    bar.position.set(0, 2.7, i * 1.05);
    gateBarsGroup.add(bar);
  }
  const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 5.4), barMat);
  crossBar.position.set(0, 2.4, 0);
  gateBarsGroup.add(crossBar);

  const lockSeal = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), sealLockMat);
  lockSeal.position.set(0, 2.4, 0);
  gateBarsGroup.add(lockSeal);
  scene.add(gateBarsGroup);

  // Spatial Rift Portal (hidden until Gaap opens it)
  const riftPortalGroup = new THREE.Group();
  riftPortalGroup.position.set(14.5, 2.4, 0);
  riftPortalGroup.visible = false;

  const portalCoreMat = new THREE.MeshBasicMaterial({
    color: 0x581c87,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const portalCore = new THREE.Mesh(
    new THREE.PlaneGeometry(0.2, 4.6),
    portalCoreMat
  );
  portalCore.rotation.y = Math.PI / 2;
  riftPortalGroup.add(portalCore);

  const portalRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.1, 0.1, 8, 28),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x9333ea,
      emissiveIntensity: 2.8,
      roughness: 0.2,
    })
  );
  portalRing.rotation.y = Math.PI / 2;
  riftPortalGroup.add(portalRing);
  scene.add(riftPortalGroup);

  return {
    gateBarsGroup,
    riftPortalGroup,
    portalRing,
    portalCoreMat,
  };
}

export function buildPactAltarVisual(
  scene: THREE.Scene,
  altar: PactAltar,
  bronzeBump: THREE.Texture,
  sigilTex: THREE.Texture
): AltarVisual {
  const group = new THREE.Group();
  group.position.set(altar.x, 0, altar.z);

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x221c21,
    roughness: 0.85,
    metalness: 0.12,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x875f35,
    roughness: 0.34,
    metalness: 0.84,
    bumpMap: bronzeBump,
    bumpScale: 0.03,
  });

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.15, 0.45, 8),
    stoneMat
  );
  base.position.y = 0.22;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.58, 1.15, 8),
    bronzeMat
  );
  column.position.y = 0.95;
  column.castShadow = true;
  group.add(column);

  const isRonove = altar.demonId === 27;
  const isMirror = altar.kind === 'mirror';
  const isBloodSeal = altar.kind === 'blood_seal';

  if (isMirror) {
    // Tall obsidian mirror frame
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.22,
      metalness: 0.88,
    });
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 2.05, 0.18),
      frameMat
    );
    frame.position.y = 1.42;
    frame.castShadow = true;
    group.add(frame);
  }

  const crystalColor = isMirror
    ? 0x2dd4bf
    : isBloodSeal
    ? 0xe11d48
    : isRonove
    ? 0xf59e0b
    : 0xa855f7;
  const crystalEmissive = isMirror
    ? 0x0d9488
    : isBloodSeal
    ? 0xbe123c
    : isRonove
    ? 0xb45309
    : 0x7e22ce;

  const crystalMat = new THREE.MeshStandardMaterial({
    color: crystalColor,
    emissive: crystalEmissive,
    emissiveIntensity: 2.4,
    roughness: 0.2,
    metalness: 0.65,
  });
  const crystal = new THREE.Mesh(
    isMirror
      ? new THREE.BoxGeometry(0.88, 1.65, 0.22)
      : new THREE.OctahedronGeometry(0.32, 0),
    crystalMat
  );
  crystal.position.y = isMirror ? 1.46 : 2.05;
  group.add(crystal);

  const sigilRing = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.4),
    new THREE.MeshBasicMaterial({
      map: sigilTex,
      color: crystalColor,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  sigilRing.rotation.x = -Math.PI / 2;
  sigilRing.position.y = 0.025;
  group.add(sigilRing);

  scene.add(group);
  return {
    id: altar.id,
    group,
    crystal,
    crystalMat,
    sigilRing,
  };
}

export function buildSummonRig(sigilTex: THREE.Texture): SummonRig {
  const root = new THREE.Group();
  root.visible = false;

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xe879f9,
    emissive: 0xa21caf,
    emissiveIntensity: 2.8,
    roughness: 0.18,
    metalness: 0.65,
  });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), coreMat);
  core.position.y = 1.45;
  root.add(core);

  const ring = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 1.7),
    new THREE.MeshBasicMaterial({
      map: sigilTex,
      color: 0xe879f9,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  root.add(ring);

  return { root, core, ring, coreMat };
}

export function buildPaimonModel(
  shadowTex: THREE.Texture,
  bronzeBump: THREE.Texture
): PaimonRig {
  const root = new THREE.Group();

  const shadowPlane = new THREE.Mesh(
    new THREE.CircleGeometry(0.74, 20),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.015;
  root.add(shadowPlane);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const royalCoatMat = new THREE.MeshStandardMaterial({
    color: 0x211426,
    roughness: 0.72,
    metalness: 0.18,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4a34f,
    roughness: 0.25,
    metalness: 0.9,
    bumpMap: bronzeBump,
    bumpScale: 0.025,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xdbcbb8,
    roughness: 0.6,
    metalness: 0.05,
  });
  const orbMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xd97706,
    emissiveIntensity: 2.3,
    roughness: 0.18,
    metalness: 0.6,
  });

  const legGeo = new THREE.CapsuleGeometry(0.095, 0.48, 5, 8);
  const leftLeg = new THREE.Mesh(legGeo, royalCoatMat);
  leftLeg.position.set(-0.14, 0.36, 0);
  leftLeg.castShadow = true;
  bodyGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, royalCoatMat);
  rightLeg.position.set(0.14, 0.36, 0);
  rightLeg.castShadow = true;
  bodyGroup.add(rightLeg);

  const coatPoints = [
    new THREE.Vector2(0.46, 0.22),
    new THREE.Vector2(0.36, 0.74),
    new THREE.Vector2(0.26, 1.18),
    new THREE.Vector2(0.33, 1.52),
    new THREE.Vector2(0.16, 1.62),
  ];
  const coat = new THREE.Mesh(new THREE.LatheGeometry(coatPoints, 12), royalCoatMat);
  coat.castShadow = true;
  bodyGroup.add(coat);

  // Regal gilded chest collar
  const mantle = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.06, 8, 16),
    goldMat
  );
  mantle.rotation.x = Math.PI / 2;
  mantle.position.y = 1.56;
  bodyGroup.add(mantle);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skinMat);
  head.position.set(0, 1.78, 0.02);
  head.castShadow = true;
  bodyGroup.add(head);

  // Branching blackened-gold antler crown
  const crownBase = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.035, 6, 14),
    goldMat
  );
  crownBase.rotation.x = Math.PI / 2;
  crownBase.position.set(0, 1.96, 0.01);
  bodyGroup.add(crownBase);

  for (const side of [-1, 1]) {
    const antler = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.56, 6),
      goldMat
    );
    antler.position.set(side * 0.24, 2.22, -0.02);
    antler.rotation.z = -side * 0.42;
    bodyGroup.add(antler);

    const tine = new THREE.Mesh(
      new THREE.ConeGeometry(0.035, 0.32, 5),
      goldMat
    );
    tine.position.set(side * 0.36, 2.34, 0.06);
    tine.rotation.z = -side * 0.75;
    bodyGroup.add(tine);
  }

  // Orbiting arcane sigil & gold orb
  const arcaneOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), orbMat);
  arcaneOrb.position.set(-0.48, 1.48, 0.24);
  bodyGroup.add(arcaneOrb);

  const arcaneRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.026, 6, 18),
    goldMat
  );
  arcaneRing.position.set(0, 1.45, -0.22);
  bodyGroup.add(arcaneRing);

  return {
    root,
    bodyGroup,
    leftLeg,
    rightLeg,
    arcaneOrb,
    arcaneRing,
    orbMat,
  };
}

export function buildBelialModel(
  shadowTex: THREE.Texture,
  bronzeBump: THREE.Texture
): BelialRig {
  const root = new THREE.Group();

  const shadowPlane = new THREE.Mesh(
    new THREE.CircleGeometry(0.7, 20),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.015;
  root.add(shadowPlane);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const coatMat = new THREE.MeshStandardMaterial({
    color: 0x3b1219,
    roughness: 0.76,
    metalness: 0.14,
  });
  const chainMat = new THREE.MeshStandardMaterial({
    color: 0x9c7640,
    roughness: 0.3,
    metalness: 0.88,
    bumpMap: bronzeBump,
    bumpScale: 0.02,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xc2ab9a,
    roughness: 0.65,
    metalness: 0.05,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0x9f1239,
    emissiveIntensity: 1.6,
    roughness: 0.22,
    metalness: 0.82,
  });

  const legGeo = new THREE.CapsuleGeometry(0.095, 0.46, 5, 8);
  const leftLeg = new THREE.Mesh(legGeo, coatMat);
  leftLeg.position.set(-0.15, 0.34, 0);
  leftLeg.castShadow = true;
  bodyGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, coatMat);
  rightLeg.position.set(0.15, 0.34, 0);
  rightLeg.castShadow = true;
  bodyGroup.add(rightLeg);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.38, 1.15, 10),
    coatMat
  );
  torso.position.y = 0.96;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skinMat);
  head.position.set(0, 1.72, 0.02);
  head.castShadow = true;
  bodyGroup.add(head);

  // Golden predator eyes
  const eyeGeo = new THREE.BoxGeometry(0.06, 0.022, 0.03);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.075, 1.73, 0.2);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(0.075, 1.73, 0.2);
  bodyGroup.add(eyeL, eyeR);

  // Arms with broken wrist chain cuffs + twin daggers
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.34, 1.38, 0.06);
  const cuffL = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.024, 6, 12), chainMat);
  cuffL.position.set(0, -0.34, 0.08);
  cuffL.rotation.x = Math.PI / 2;
  const daggerL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.65, 0.1), bladeMat);
  daggerL.position.set(0, -0.45, 0.32);
  daggerL.rotation.x = Math.PI / 2.2;
  leftArm.add(cuffL, daggerL);
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.34, 1.38, 0.06);
  const cuffR = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.024, 6, 12), chainMat);
  cuffR.position.set(0, -0.34, 0.08);
  cuffR.rotation.x = Math.PI / 2;
  const daggerR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.65, 0.1), bladeMat);
  daggerR.position.set(0, -0.45, 0.32);
  daggerR.rotation.x = Math.PI / 2.2;
  rightArm.add(cuffR, daggerR);
  bodyGroup.add(rightArm);

  return {
    root,
    bodyGroup,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    bladeMat,
  };
}

export function applyActEnvironmentTheme(params: {
  act: ActNumber;
  scene: THREE.Scene;
  hemiLight: THREE.HemisphereLight;
  keyLight: THREE.DirectionalLight;
  rimLight?: THREE.DirectionalLight;
  floorMat: THREE.MeshStandardMaterial;
  floorSigilMat: THREE.MeshBasicMaterial;
  brazierLights: THREE.PointLight[];
  brazierFlames: THREE.Mesh[];
  brazierHalos?: THREE.Sprite[];
  eclipseHalo?: THREE.Mesh;
}): void {
  const {
    act,
    scene,
    hemiLight,
    keyLight,
    rimLight,
    floorMat,
    floorSigilMat,
    brazierLights,
    brazierFlames,
    brazierHalos,
    eclipseHalo,
  } = params;

  const themes: Record<
    ActNumber,
    {
      bg: number;
      fogDensity: number;
      hemiSky: number;
      hemiGround: number;
      hemiInt: number;
      keyColor: number;
      keyInt: number;
      rimColor: number;
      floorTint: number;
      floorEmissive: number;
      floorEmissiveInt: number;
      floorRough: number;
      sigilColor: number;
      flameColor: number;
      flameEmissive: number;
      lightColor: number;
    }
  > = {
    1: {
      bg: 0x09070b,
      fogDensity: 0.036,
      hemiSky: 0x4b587c,
      hemiGround: 0x1b100b,
      hemiInt: 0.44,
      keyColor: 0xffb578,
      keyInt: 1.4,
      rimColor: 0x7c3aed,
      floorTint: 0xffffff,
      floorEmissive: 0xd9480f,
      floorEmissiveInt: 0.28,
      floorRough: 0.92,
      sigilColor: 0xffffff,
      flameColor: 0xff5a1f,
      flameEmissive: 0xff3b00,
      lightColor: 0xff6b24,
    },
    2: {
      // Swamp of Dead Mirrors: cold misty slate-teal & reflective dark water
      bg: 0x061014,
      fogDensity: 0.044,
      hemiSky: 0x3b7a80,
      hemiGround: 0x09161b,
      hemiInt: 0.56,
      keyColor: 0x99f6e4,
      keyInt: 1.2,
      rimColor: 0x0ea5e9,
      floorTint: 0x8fb8be,
      floorEmissive: 0x0d9488,
      floorEmissiveInt: 0.34,
      floorRough: 0.48,
      sigilColor: 0x2dd4bf,
      flameColor: 0x2dd4bf,
      flameEmissive: 0x0d9488,
      lightColor: 0x2dd4bf,
    },
    3: {
      // Inverted Cathedral of Black Glass: stark crimson-obsidian glare
      bg: 0x0e060c,
      fogDensity: 0.038,
      hemiSky: 0x6b2748,
      hemiGround: 0x14070d,
      hemiInt: 0.48,
      keyColor: 0xfda4af,
      keyInt: 1.42,
      rimColor: 0xe11d48,
      floorTint: 0x9d7a8b,
      floorEmissive: 0xbe123c,
      floorEmissiveInt: 0.38,
      floorRough: 0.34,
      sigilColor: 0xf43f5e,
      flameColor: 0xf43f5e,
      flameEmissive: 0xbe123c,
      lightColor: 0xe11d48,
    },
    4: {
      // Throne of the Broken Crown: Total Eclipse amber-gold & deep abyss void
      bg: 0x09060d,
      fogDensity: 0.031,
      hemiSky: 0x7c5828,
      hemiGround: 0x120a1c,
      hemiInt: 0.58,
      keyColor: 0xfde047,
      keyInt: 1.58,
      rimColor: 0xf59e0b,
      floorTint: 0xd9c2a3,
      floorEmissive: 0xd97706,
      floorEmissiveInt: 0.42,
      floorRough: 0.58,
      sigilColor: 0xfacc15,
      flameColor: 0xfacc15,
      flameEmissive: 0xd97706,
      lightColor: 0xf59e0b,
    },
  };

  const cfg = themes[act];
  scene.background = new THREE.Color(cfg.bg);
  scene.fog = new THREE.FogExp2(cfg.bg, cfg.fogDensity);
  hemiLight.color.setHex(cfg.hemiSky);
  hemiLight.groundColor.setHex(cfg.hemiGround);
  hemiLight.intensity = cfg.hemiInt;
  keyLight.color.setHex(cfg.keyColor);
  keyLight.intensity = cfg.keyInt;
  if (rimLight) {
    rimLight.color.setHex(cfg.rimColor);
  }
  floorMat.color.setHex(cfg.floorTint);
  floorMat.emissive.setHex(cfg.floorEmissive);
  floorMat.emissiveIntensity = cfg.floorEmissiveInt;
  floorMat.roughness = cfg.floorRough;
  floorSigilMat.color.setHex(cfg.sigilColor);

  for (const pt of brazierLights) {
    pt.color.setHex(cfg.lightColor);
  }
  for (const flame of brazierFlames) {
    const mat = flame.material as THREE.MeshStandardMaterial;
    mat.color.setHex(cfg.flameColor);
    mat.emissive.setHex(cfg.flameEmissive);
  }
  if (brazierHalos) {
    for (const halo of brazierHalos) {
      halo.material.color.setHex(cfg.lightColor);
    }
  }
  if (eclipseHalo) {
    eclipseHalo.visible = act === 4;
  }
}
