import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SoundEngine } from './audio';
import {
  clearLocalSaves,
  DEFAULT_SAVE_SLOT,
  deleteCloudSave,
  loadLocalSave,
  resolveCloudOrLocalSave,
  saveLocalImmediate,
  saveToCloud,
  sendGameEvent,
} from './cloudSave';
import {
  ACT_TITLES,
  applyAct3Choice,
  applyGoetiaOverrides,
  ARENA_COLLIDERS,
  createInitialAltars,
  createInitialBelial,
  createInitialGaap,
  createInitialGoetia72,
  createInitialPaimon,
  createInitialPlayer,
  createInitialRiftGate,
  createSummonFromDemon,
  cycleSynergyAlly,
  determineEnding,
  getAvailableSynergyAllies,
  getEndingById,
  getMaxWavesForAct,
  markGoetiaBossDefeated,
  resolveArenaAndPillarCollisions,
  serializeSavePayloadV2,
  setDemonStatus,
  spawnWaveEnemies,
  stepPlayerAndCombat,
  TOKISAKI_BARKS,
} from './combatLogic';
import { GoetiaDemon } from './goetia72';
import {
  AltarVisual,
  applyActEnvironmentTheme,
  BelialRig,
  buildBelialModel,
  buildEnemyModel,
  buildGaapModel,
  buildOssuaryEnvironmentProps,
  buildPactAltarVisual,
  buildPaimonModel,
  buildRiftGateVisual,
  buildSummonRig,
  buildTokisakiModel,
  disposeGroupResources,
  EnemyRig,
  GaapRig,
  PaimonRig,
  RiftGateVisual,
  SummonRig,
  TokisakiRig,
} from './models';
import { createProceduralTextures, ProceduralTextures } from './textures';
import {
  Act3Choice,
  ActiveSummonState,
  ActNumber,
  CombatBark,
  CompanionId,
  CompanionState,
  EndingSummary,
  EnemyState,
  FloatingDamage,
  GamePhase,
  GraphicsQuality,
  HudSnapshot,
  InputIntent,
  PactAltar,
  PlayerState,
  ProjectileState,
  RiftGate,
  SavePayloadV2,
  SyncStatus,
} from './types';

const QUALITY_STORAGE_KEY = 'ars_goetia_quality_v1';

function detectInitialQuality(): GraphicsQuality {
  try {
    const saved = window.localStorage.getItem(QUALITY_STORAGE_KEY);
    if (saved === 'low' || saved === 'medium' || saved === 'high') {
      return saved;
    }
    const isMobileLike =
      window.matchMedia('(pointer: coarse)').matches ||
      window.innerWidth < 900 ||
      'ontouchstart' in window;
    return isMobileLike ? 'medium' : 'high';
  } catch {
    return 'medium';
  }
}

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();

interface ParticleSlot {
  active: boolean;
  ambient: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  life: number;
  size: number;
  r: number;
  g: number;
  b: number;
}

interface DashGhost {
  mesh: THREE.Group;
  life: number;
  maxLife: number;
}

export class OssuaryEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private textures: ProceduralTextures;
  private sound = new SoundEngine();

  private tokisakiRig: TokisakiRig;
  private gaapRig: GaapRig;
  private paimonRig: PaimonRig;
  private belialRig: BelialRig;
  private summonRig: SummonRig;
  private riftGateVisual: RiftGateVisual;
  private altarVisuals: AltarVisual[] = [];

  private hemiLight: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private floorMat: THREE.MeshStandardMaterial;
  private floorSigilMat: THREE.MeshBasicMaterial;
  private eclipseHalo: THREE.Mesh;

  private sealLight: THREE.PointLight;
  private slashArcGroup: THREE.Group;
  private slashArcMesh: THREE.Mesh;
  private slashArcMat: THREE.MeshBasicMaterial;
  private sealWaveMesh: THREE.Mesh;
  private sealWaveMat: THREE.MeshBasicMaterial;
  private synergyVortexMesh: THREE.Mesh;
  private synergyVortexMat: THREE.MeshBasicMaterial;
  private synergyVortexTimer = 0;
  private floorSigilMesh: THREE.Mesh;

  private brazierLights: THREE.PointLight[] = [];
  private brazierFlames: THREE.Mesh[] = [];
  private brazierHalos: THREE.Sprite[] = [];

  private enemyRigs = new Map<number, EnemyRig>();
  private projectileMeshes = new Map<number, THREE.Mesh>();
  private projGeo: THREE.OctahedronGeometry;
  private projEnemyMat: THREE.MeshStandardMaterial;
  private projGaapMat: THREE.MeshStandardMaterial;
  private projPaimonMat: THREE.MeshStandardMaterial;

  private particleMesh: THREE.InstancedMesh;
  private particles: ParticleSlot[] = [];
  private particleCursor = 0;
  private readonly PARTICLE_CAP = 260;
  private readonly AMBIENT_COUNT = 110;
  private activeParticleCap = 260;
  private activeAmbientCount = 110;
  private graphicsQuality: GraphicsQuality = detectInitialQuality();

  private dashGhosts: DashGhost[] = [];
  private dashGhostTimer = 0;

  // Game state
  private phase: GamePhase = 'title';
  private act: ActNumber = 1;
  private act3Choice: Act3Choice | null = null;
  private ending: EndingSummary | null = null;
  private victory = false;
  private grimoireOpen = false;
  private player: PlayerState = createInitialPlayer();
  private gaap: CompanionState = createInitialGaap();
  private paimon: CompanionState = createInitialPaimon(false);
  private belial: CompanionState = createInitialBelial(false);
  private riftGate: RiftGate = createInitialRiftGate(1);
  private altars: PactAltar[] = createInitialAltars(1);
  private goetia72: GoetiaDemon[] = createInitialGoetia72();
  private activeSummon: ActiveSummonState | null = null;
  private activeSynergyAlly: CompanionId = 'gaap';
  private lastSummonedDemonId = 33; // Default quick-summon: Gaap
  private invokedDemonIds = new Set<number>();

  private enemies: EnemyState[] = [];
  private projectiles: ProjectileState[] = [];
  private wave = 1;
  private kills = 0;
  private damageTaken = 0;
  private elapsedSeconds = 0;
  private banterTriggered = false;
  private nextEnemyId = 1;
  private nextProjId = { value: 1 };
  private nextDmgId = 1;
  private bark: CombatBark | null = null;
  private nearbyPrompt: string | null = null;
  private lowHpBarkShown = false;
  private saveStatusMessage: string | null = null;
  private saveStatusTimer = 0;
  private syncStatus: SyncStatus = 'idle';
  private lastSyncedAt: string | null = null;
  private saveSeq = 0;
  private floatingDamages: FloatingDamage[] = [];

  // Juice & camera
  private hitstopTimer = 0;
  private trauma = 0;
  private camPos = new THREE.Vector3(11.5, 13.8, 14.5);
  private camTarget = new THREE.Vector3(0, 0.8, 2.5);
  private titleTime = 0;

  // Inputs
  private keys = new Set<string>();
  private pointerClientX = 0;
  private pointerClientY = 0;
  private pointerActive = false;
  private attackBuffered = 0;
  private dashBuffered = 0;
  private sealBuffered = 0;
  private synergyBuffered = 0;
  private eclipseBuffered = 0;
  private bloodPactBuffered = 0;
  private interactBuffered = 0;
  private touchMoveX = 0;
  private touchMoveY = 0;

  // Lifecycle
  private frameId = 0;
  private lastTime = performance.now();
  private hudEmitTimer = 0;
  private disposed = false;
  private resizeObserver: ResizeObserver;
  private onHudUpdate: (snapshot: HudSnapshot, damages: FloatingDamage[]) => void;

  constructor(
    container: HTMLElement,
    onHudUpdate: (snapshot: HudSnapshot, damages: FloatingDamage[]) => void,
    autostart: boolean,
    initialAct: ActNumber = 1
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;

    this.isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(1, container.clientWidth || window.innerWidth);
    const height = Math.max(1, container.clientHeight || window.innerHeight);
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x09070b);
    this.scene.fog = new THREE.FogExp2(0x09070b, 0.035);

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 95);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04
    ).texture;
    pmremGenerator.dispose();

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);

    const hemi = new THREE.HemisphereLight(0x4b587c, 0x1b100b, 0.45);
    this.hemiLight = hemi;
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffb578, 1.4);
    this.keyLight = keyLight;
    keyLight.position.set(12, 22, 10);
    keyLight.castShadow = !this.isSoftwareGl && this.graphicsQuality !== 'low';
    const initialShadowSize = this.graphicsQuality === 'high' ? 2048 : 1024;
    keyLight.shadow.mapSize.set(initialShadowSize, initialShadowSize);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 55;
    const d = 22;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    // Cool Gothic Rim / Back Light (no extra shadow map cost)
    const rimLight = new THREE.DirectionalLight(0x7c3aed, 0.58);
    this.rimLight = rimLight;
    rimLight.position.set(-12, 13, -12);
    rimLight.castShadow = false;
    this.scene.add(rimLight);

    // Floor extended across Main Arena + Eastern Sealed Wing
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.textures.floorColor,
      bumpMap: this.textures.floorBump,
      bumpScale: 0.075,
      roughnessMap: this.textures.floorRoughness,
      roughness: 0.92,
      metalness: 0.22,
      emissive: 0xd9480f,
      emissiveMap: this.textures.floorEmissive,
      emissiveIntensity: 0.28,
      envMapIntensity: 0.9,
    });
    this.floorMat = floorMat;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(54, 46, 1, 1), floorMat);
    floor.position.x = 2.5;
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const sigilMat = new THREE.MeshBasicMaterial({
      map: this.textures.sealSigil,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.floorSigilMat = sigilMat;
    this.floorSigilMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(9.2, 9.2),
      sigilMat
    );
    this.floorSigilMesh.rotation.x = -Math.PI / 2;
    this.floorSigilMesh.position.y = 0.02;
    this.scene.add(this.floorSigilMesh);

    const props = buildOssuaryEnvironmentProps(
      this.scene,
      ARENA_COLLIDERS,
      this.textures.bronzeBump,
      this.textures.particleSoft
    );
    this.brazierLights = props.brazierLights;
    this.brazierFlames = props.brazierFlames;
    this.brazierHalos = props.brazierHalos;

    this.eclipseHalo = new THREE.Mesh(
      new THREE.TorusGeometry(6.5, 0.22, 8, 42),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
      })
    );
    this.eclipseHalo.rotation.x = Math.PI / 2.6;
    this.eclipseHalo.position.set(0, 8.2, -12.5);
    this.eclipseHalo.visible = false;
    this.scene.add(this.eclipseHalo);

    this.riftGateVisual = buildRiftGateVisual(this.scene, this.textures.bronzeBump);
    this.rebuildActAltars();

    // Tokisaki Hero Rig
    this.tokisakiRig = buildTokisakiModel(
      this.textures.contactShadow,
      this.textures.bronzeBump
    );
    this.scene.add(this.tokisakiRig.root);

    // Gaap Companion Rig
    this.gaapRig = buildGaapModel(
      this.textures.contactShadow,
      this.textures.bronzeBump
    );
    this.scene.add(this.gaapRig.root);

    // Paimon Companion Rig
    this.paimonRig = buildPaimonModel(
      this.textures.contactShadow,
      this.textures.bronzeBump
    );
    this.paimonRig.root.visible = false;
    this.scene.add(this.paimonRig.root);

    // Belial Companion Rig
    this.belialRig = buildBelialModel(
      this.textures.contactShadow,
      this.textures.bronzeBump
    );
    this.belialRig.root.visible = false;
    this.scene.add(this.belialRig.root);

    // Pact Summon Rig
    this.summonRig = buildSummonRig(this.textures.sealSigil);
    this.scene.add(this.summonRig.root);

    this.sealLight = new THREE.PointLight(0xd92662, 2.2, 7.5, 1.8);
    this.sealLight.position.set(0.45, 1.35, 0.25);
    this.tokisakiRig.root.add(this.sealLight);

    // Melee slash crescent arc
    this.slashArcGroup = new THREE.Group();
    this.slashArcGroup.position.y = 0.98;
    this.slashArcMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.slashArcMesh = new THREE.Mesh(
      new THREE.RingGeometry(1.25, 1.95, 24, 1, Math.PI * 0.08, Math.PI * 0.84),
      this.slashArcMat
    );
    this.slashArcMesh.rotation.x = Math.PI / 2;
    this.slashArcGroup.add(this.slashArcMesh);
    this.scene.add(this.slashArcGroup);

    // Seal Purge shockwave ring
    this.sealWaveMat = new THREE.MeshBasicMaterial({
      color: 0xc026d3,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.sealWaveMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 1.0, 36),
      this.sealWaveMat
    );
    this.sealWaveMesh.rotation.x = -Math.PI / 2;
    this.sealWaveMesh.position.y = 0.12;
    this.scene.add(this.sealWaveMesh);

    // Synergy Abyssal Rift vortex ring
    this.synergyVortexMat = new THREE.MeshBasicMaterial({
      map: this.textures.sealSigil,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.synergyVortexMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 6.8),
      this.synergyVortexMat
    );
    this.synergyVortexMesh.rotation.x = -Math.PI / 2;
    this.synergyVortexMesh.position.y = 0.14;
    this.synergyVortexMesh.visible = false;
    this.scene.add(this.synergyVortexMesh);

    // Shared projectile resources
    this.projGeo = new THREE.OctahedronGeometry(0.28, 0);
    this.projEnemyMat = new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0x9333ea,
      emissiveIntensity: 2.5,
      roughness: 0.2,
    });
    this.projGaapMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x7e22ce,
      emissiveIntensity: 2.8,
      roughness: 0.2,
    });
    this.projPaimonMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xd97706,
      emissiveIntensity: 2.8,
      roughness: 0.2,
    });

    const pGeo = new THREE.OctahedronGeometry(0.068, 0);
    const pMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.particleMesh = new THREE.InstancedMesh(pGeo, pMat, this.PARTICLE_CAP);
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.particleMesh.frustumCulled = false;
    this.scene.add(this.particleMesh);
    this.initParticles();

    for (let i = 0; i < 3; i++) {
      const ghost = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.4, 1.45, 8),
        new THREE.MeshBasicMaterial({
          color: 0x7e22ce,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      body.position.y = 0.82;
      ghost.add(body);
      ghost.visible = false;
      this.scene.add(ghost);
      this.dashGhosts.push({ mesh: ghost, life: 0, maxLife: 0.28 });
    }

    this.resetRunState(false, initialAct);
    this.applyQualitySettings();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
    this.bindEvents();

    if (autostart) {
      this.startNewRun(initialAct);
      void this.syncInitialStatusFromCloud();
    } else {
      this.setPhase('title');
      void this.hydrateCloudSaveOnBoot();
    }

    this.renderer.render(this.scene, this.camera);
    this.lastTime = performance.now();
    this.scheduleNextFrame();
  }

  private async syncInitialStatusFromCloud(): Promise<void> {
    const localSave = loadLocalSave();
    if (localSave) {
      this.syncStatus = 'offline_local';
    }
    const res = await resolveCloudOrLocalSave(DEFAULT_SAVE_SLOT);
    if (this.disposed) return;
    if (res.source === 'cloud' && res.save) {
      this.syncStatus = 'cloud_ok';
      this.lastSyncedAt = res.save.updatedAt;
    } else if (res.cloudReachable) {
      this.syncStatus = localSave ? 'cloud_ok' : 'idle';
    } else if (localSave) {
      this.syncStatus = 'offline_local';
    }
    this.emitHud(true);
  }

  private async hydrateCloudSaveOnBoot(): Promise<void> {
    const localSave = loadLocalSave();
    this.syncStatus = localSave ? 'syncing' : 'idle';
    this.emitHud(true);

    const res = await resolveCloudOrLocalSave(DEFAULT_SAVE_SLOT);
    if (this.disposed) return;

    if (res.source === 'cloud' && res.save) {
      this.syncStatus = 'cloud_ok';
      this.lastSyncedAt = res.save.updatedAt;
    } else if (res.cloudReachable) {
      this.syncStatus = res.save ? 'cloud_ok' : 'idle';
      this.lastSyncedAt = res.save?.updatedAt ?? null;
    } else if (localSave) {
      this.syncStatus = 'offline_local';
    } else {
      this.syncStatus = 'idle';
    }
    this.emitHud(true);
  }

  private initParticles(): void {
    this.particles = [];
    for (let i = 0; i < this.PARTICLE_CAP; i++) {
      const isAmbient = i < this.AMBIENT_COUNT;
      this.particles.push({
        active: isAmbient,
        ambient: isAmbient,
        x: (Math.random() - 0.5) * 38,
        y: Math.random() * 6.5,
        z: (Math.random() - 0.5) * 34,
        vx: (Math.random() - 0.5) * 0.45,
        vy: 0.45 + Math.random() * 0.85,
        vz: (Math.random() - 0.5) * 0.45,
        age: Math.random() * 4,
        life: 4 + Math.random() * 3,
        size: isAmbient ? 0.28 + Math.random() * 0.36 : 1,
        r: i % 3 === 0 ? 1.0 : 0.42,
        g: i % 3 === 0 ? 0.32 : 0.3,
        b: i % 3 === 0 ? 0.08 : 0.28,
      });
    }
    this.particleCursor = this.AMBIENT_COUNT;
  }

  private spawnBurst(
    x: number,
    y: number,
    z: number,
    count: number,
    r: number,
    g: number,
    b: number,
    speed: number,
    size = 1.2
  ): void {
    const scaledCount =
      this.graphicsQuality === 'low'
        ? Math.max(3, Math.round(count * 0.45))
        : this.graphicsQuality === 'medium'
        ? Math.max(4, Math.round(count * 0.72))
        : count;
    const minIdx = this.AMBIENT_COUNT;
    const maxIdx = Math.min(this.PARTICLE_CAP, this.activeParticleCap);
    for (let i = 0; i < scaledCount; i++) {
      if (this.particleCursor < minIdx || this.particleCursor >= maxIdx) {
        this.particleCursor = minIdx;
      }
      const slot = this.particles[this.particleCursor];
      this.particleCursor++;
      if (this.particleCursor >= maxIdx) {
        this.particleCursor = minIdx;
      }
      const angle = Math.random() * Math.PI * 2;
      const spd = speed * (0.4 + Math.random() * 0.8);
      slot.active = true;
      slot.ambient = false;
      slot.x = x;
      slot.y = y;
      slot.z = z;
      slot.vx = Math.cos(angle) * spd;
      slot.vy = 1.6 + Math.random() * speed * 0.7;
      slot.vz = Math.sin(angle) * spd;
      slot.age = 0;
      slot.life = 0.28 + Math.random() * 0.35;
      slot.size = size * (0.7 + Math.random() * 0.7);
      slot.r = r;
      slot.g = g;
      slot.b = b;
    }
  }

  private setPhase(phase: GamePhase): void {
    this.phase = phase;
    document.body.dataset.state = phase;
    this.emitHud(true);
  }

  private rebuildActAltars(): void {
    for (const vis of this.altarVisuals) {
      this.scene.remove(vis.group);
      disposeGroupResources(vis.group);
    }
    this.altarVisuals = [];
    for (const alt of this.altars) {
      this.altarVisuals.push(
        buildPactAltarVisual(
          this.scene,
          alt,
          this.textures.bronzeBump,
          this.textures.sealSigil
        )
      );
    }
  }

  private applyThemeForCurrentAct(): void {
    applyActEnvironmentTheme({
      act: this.act,
      scene: this.scene,
      hemiLight: this.hemiLight,
      keyLight: this.keyLight,
      rimLight: this.rimLight,
      floorMat: this.floorMat,
      floorSigilMat: this.floorSigilMat,
      brazierLights: this.brazierLights,
      brazierFlames: this.brazierFlames,
      brazierHalos: this.brazierHalos,
      eclipseHalo: this.eclipseHalo,
    });
  }

  private applyQualitySettings(): void {
    const q = this.graphicsQuality;
    const rawDpr = window.devicePixelRatio || 1;
    const targetDpr = this.isSoftwareGl
      ? 1
      : q === 'low'
      ? 1.0
      : q === 'medium'
      ? Math.min(rawDpr, 1.5)
      : Math.min(rawDpr, 1.75);
    this.renderer.setPixelRatio(targetDpr);
    this.handleResize();

    const enableShadows = !this.isSoftwareGl && q !== 'low';
    this.renderer.shadowMap.enabled = enableShadows;
    this.keyLight.castShadow = enableShadows;
    const desiredShadowSize = q === 'high' ? 2048 : 1024;
    if (
      enableShadows &&
      (this.keyLight.shadow.mapSize.width !== desiredShadowSize ||
        this.keyLight.shadow.mapSize.height !== desiredShadowSize)
    ) {
      this.keyLight.shadow.mapSize.set(desiredShadowSize, desiredShadowSize);
      if (this.keyLight.shadow.map) {
        this.keyLight.shadow.map.dispose();
        this.keyLight.shadow.map = null;
      }
    }
    this.renderer.shadowMap.needsUpdate = true;

    this.activeAmbientCount = q === 'low' ? 42 : q === 'medium' ? 75 : 110;
    this.activeParticleCap = q === 'low' ? 140 : q === 'medium' ? 200 : 260;
    this.rimLight.intensity = q === 'low' ? 0.35 : q === 'medium' ? 0.52 : 0.65;

    for (let i = 0; i < this.AMBIENT_COUNT; i++) {
      this.particles[i].active = i < this.activeAmbientCount;
    }
    for (const halo of this.brazierHalos) {
      halo.visible = q !== 'low';
    }
  }

  public setGraphicsQuality(quality: GraphicsQuality): void {
    if (this.graphicsQuality === quality) return;
    this.graphicsQuality = quality;
    try {
      window.localStorage.setItem(QUALITY_STORAGE_KEY, quality);
    } catch {
      // Ignore private browsing storage error
    }
    this.applyQualitySettings();
    this.saveStatusMessage =
      quality === 'low'
        ? 'Gráficos: Baixa (FPS)'
        : quality === 'medium'
        ? 'Gráficos: Média (Equilibrado)'
        : 'Gráficos: Alta (Diablo IV)';
    this.saveStatusTimer = 2.2;
    this.emitHud(true);
  }

  public startNewRun(startAct: ActNumber = 1): void {
    this.resetRunState(true, startAct);
    this.victory = false;
    this.grimoireOpen = false;
    this.bark =
      startAct === 1
        ? { ...TOKISAKI_BARKS.awakening, ttl: 5.2 }
        : startAct === 2
        ? { ...TOKISAKI_BARKS.act2Intro, ttl: 5.2 }
        : startAct === 3
        ? { ...TOKISAKI_BARKS.act3Intro, ttl: 5.2 }
        : { ...TOKISAKI_BARKS.act4Intro, ttl: 5.4 };
    this.lowHpBarkShown = false;
    this.clearInputs();
    this.setPhase('playing');
  }

  public advanceToNextAct(): void {
    if (this.act >= 4) return;
    const nextAct = (this.act + 1) as ActNumber;
    this.enterAct(nextAct);
  }

  public selectAct3Choice(choice: Act3Choice): void {
    if (this.phase !== 'choice') return;
    this.act3Choice = choice;
    const choiceBark = applyAct3Choice(choice, this.player);
    void sendGameEvent({
      type: 'choice_selected',
      act: 3,
      label: `Escolha do Selo: ${choice}`,
      sealCorruption: this.player.sealCorruption,
    });
    this.sound.playPhaseShift();
    this.enterAct(4, choiceBark);
    this.saveProgress(true);
  }

  private enterAct(targetAct: ActNumber, overrideBark?: CombatBark): void {
    this.act = targetAct;
    this.wave = 1;
    this.banterTriggered = false;
    this.nearbyPrompt = null;

    this.player.x = 0;
    this.player.z = 3.5;
    this.player.vx = 0;
    this.player.vz = 0;
    this.player.hp = Math.min(this.player.maxHp, Math.max(this.player.hp, 70) + 35);
    this.player.trailHp = this.player.hp;
    this.player.sealEnergy = this.player.maxSealEnergy;

    this.gaap.active = true;
    this.gaap.x = -2.4;
    this.gaap.z = 5.0;

    if (targetAct >= 2) {
      this.paimon.active = true;
      this.paimon.x = 2.5;
      this.paimon.z = 5.2;
      this.goetia72 = setDemonStatus(this.goetia72, 9, 'pact');
      if (targetAct === 2) this.activeSynergyAlly = 'paimon';
    }
    if (targetAct >= 3) {
      this.belial.active = true;
      this.belial.x = -3.2;
      this.belial.z = 2.2;
      this.goetia72 = setDemonStatus(this.goetia72, 68, 'pact');
      if (targetAct === 3) this.activeSynergyAlly = 'belial';
    }

    this.riftGate = createInitialRiftGate(targetAct);
    this.altars = createInitialAltars(targetAct);
    this.rebuildActAltars();
    this.applyThemeForCurrentAct();

    this.clearProjectiles();
    this.clearEnemyVisuals();
    this.enemies = spawnWaveEnemies(1, this.nextEnemyId, targetAct);
    this.nextEnemyId += this.enemies.length + 2;
    this.syncEnemyVisuals();
    this.syncWorldInteractables();

    this.tokisakiRig.root.position.set(this.player.x, 0, this.player.z);
    this.gaapRig.root.position.set(this.gaap.x, 0, this.gaap.z);
    this.paimonRig.root.position.set(this.paimon.x, 0, this.paimon.z);
    this.belialRig.root.position.set(this.belial.x, 0, this.belial.z);

    if (overrideBark) {
      this.bark = overrideBark;
    } else if (targetAct === 2) {
      this.bark = { ...TOKISAKI_BARKS.act2Intro, ttl: 5.5 };
    } else if (targetAct === 3) {
      this.bark = { ...TOKISAKI_BARKS.act3Intro, ttl: 5.5 };
    } else if (targetAct === 4) {
      this.bark = { ...TOKISAKI_BARKS.act4Intro, ttl: 5.8 };
    }

    this.clearInputs();
    this.setPhase('playing');
  }

  private applyLoadedSave(
    saved: SavePayloadV2,
    source: 'cloud' | 'local'
  ): boolean {
    this.resetRunState(false, saved.act);
    this.act = saved.act;
    this.act3Choice = saved.act3Choice;
    this.ending = getEndingById(saved.endingId);
    this.player.hp = saved.player.hp;
    this.player.maxHp = saved.player.maxHp;
    this.player.trailHp = saved.player.hp;
    this.player.sealEnergy = saved.player.sealEnergy;
    this.player.sealCorruption = saved.player.sealCorruption;
    this.wave = saved.act1Progress.wave;
    this.kills = saved.act1Progress.kills;
    this.damageTaken = saved.act1Progress.damageTaken;
    this.elapsedSeconds = saved.act1Progress.elapsedSeconds;
    this.riftGate.unlocked = saved.act1Progress.riftUnlocked;
    this.goetia72 = applyGoetiaOverrides(saved.goetia72Overrides);

    for (const alt of this.altars) {
      alt.claimed = saved.act1Progress.claimedAltarIds.includes(alt.id);
    }

    if (typeof saved.player.x === 'number' && typeof saved.player.z === 'number') {
      this.player.x = saved.player.x;
      this.player.z = saved.player.z;
      resolveArenaAndPillarCollisions(
        this.player,
        ARENA_COLLIDERS,
        this.riftGate,
        this.altars
      );
    }
    this.gaap.active = saved.allies.gaapJoined;
    this.paimon.active = saved.allies.paimonJoined;
    this.belial.active = saved.allies.belialJoined;
    const availAllies = getAvailableSynergyAllies(
      this.gaap.active,
      this.paimon.active,
      this.belial.active
    );
    if (!availAllies.includes(this.activeSynergyAlly)) {
      this.activeSynergyAlly = availAllies[0];
    }
    this.gaap.x = this.player.x - 2.2;
    this.gaap.z = Math.min(13.5, this.player.z + 1.5);
    this.paimon.x = this.player.x + 2.3;
    this.paimon.z = Math.min(13.5, this.player.z + 1.6);
    this.belial.x = this.player.x - 2.6;
    this.belial.z = Math.max(-13.5, this.player.z - 1.2);

    this.tokisakiRig.root.position.set(this.player.x, 0, this.player.z);
    this.gaapRig.root.position.set(this.gaap.x, 0, this.gaap.z);
    this.paimonRig.root.position.set(this.paimon.x, 0, this.paimon.z);
    this.belialRig.root.position.set(this.belial.x, 0, this.belial.z);
    this.camTarget.set(this.player.x, 0.85, this.player.z);
    this.camPos.set(this.player.x + 11.5, 13.8, this.player.z + 12.2);

    this.clearEnemyVisuals();
    this.enemies = spawnWaveEnemies(this.wave, this.nextEnemyId, this.act);
    this.nextEnemyId += this.enemies.length + 2;
    this.syncEnemyVisuals();
    this.syncWorldInteractables();

    this.victory = false;
    this.grimoireOpen = false;
    const originTag = source === 'cloud' ? 'Nuvem' : 'Local';
    this.bark = {
      speaker: 'Tokisaki',
      text: `${ACT_TITLES[this.act]} retomado via ${originTag} (Corrupção ${this.player.sealCorruption}).`,
      tone: 'cynical',
      ttl: 4.5,
    };
    this.saveStatusMessage =
      source === 'cloud' ? 'Save da nuvem carregado' : 'Save local carregado';
    this.saveStatusTimer = 2.6;
    this.clearInputs();
    this.setPhase('playing');
    return true;
  }

  public continueSavedRun(): boolean {
    const localSave = loadLocalSave();
    if (!localSave) {
      void this.loadSavedRun(true);
      return false;
    }
    const ok = this.applyLoadedSave(localSave, 'local');
    void this.loadSavedRun(true, true);
    return ok;
  }

  public async loadSavedRun(
    preferCloud = true,
    silentIfLocalMatches = false
  ): Promise<boolean> {
    if (!preferCloud) {
      const localSave = loadLocalSave();
      if (!localSave) {
        this.saveStatusMessage = 'Nenhum save encontrado';
        this.saveStatusTimer = 2.2;
        this.emitHud(true);
        return false;
      }
      this.syncStatus = 'offline_local';
      return this.applyLoadedSave(localSave, 'local');
    }

    const previousLocal = loadLocalSave();
    this.syncStatus = 'syncing';
    if (!silentIfLocalMatches) {
      this.saveStatusMessage = 'Sincronizando...';
      this.saveStatusTimer = 2.5;
    }
    this.emitHud(true);

    const res = await resolveCloudOrLocalSave(DEFAULT_SAVE_SLOT);
    if (this.disposed) return false;

    if (!res.save) {
      this.syncStatus = res.cloudReachable ? 'idle' : 'offline_local';
      this.saveStatusMessage = 'Nenhum save encontrado';
      this.saveStatusTimer = 2.4;
      this.emitHud(true);
      return false;
    }

    if (res.source === 'cloud') {
      this.syncStatus = 'cloud_ok';
      this.lastSyncedAt = res.save.updatedAt;
      if (
        silentIfLocalMatches &&
        previousLocal &&
        Date.parse(res.save.updatedAt) <= Date.parse(previousLocal.updatedAt)
      ) {
        this.emitHud(true);
        return true;
      }
      return this.applyLoadedSave(res.save, 'cloud');
    }

    this.syncStatus = res.cloudReachable ? 'cloud_ok' : 'offline_local';
    if (silentIfLocalMatches) {
      this.emitHud(true);
      return true;
    }
    return this.applyLoadedSave(res.save, 'local');
  }

  public saveProgress(silentAuto = false): void {
    const payload = serializeSavePayloadV2({
      act: this.act,
      act3Choice: this.act3Choice,
      endingId: this.ending?.id ?? null,
      wave: this.wave,
      kills: this.kills,
      player: this.player,
      damageTaken: this.damageTaken,
      elapsedSeconds: this.elapsedSeconds,
      gaapActive: this.gaap.active,
      paimonActive: this.paimon.active,
      belialActive: this.belial.active,
      riftUnlocked: this.riftGate.unlocked,
      altars: this.altars,
      goetia72: this.goetia72,
    });
    saveLocalImmediate(payload);
    const seq = ++this.saveSeq;
    this.syncStatus = 'syncing';
    if (!silentAuto) {
      this.saveStatusMessage = 'Sincronizando...';
      this.saveStatusTimer = 2.6;
    }
    this.emitHud(true);

    void saveToCloud(payload, DEFAULT_SAVE_SLOT).then((result) => {
      if (this.disposed || seq !== this.saveSeq) return;
      if (result.ok) {
        this.syncStatus = 'cloud_ok';
        this.lastSyncedAt = result.updatedAt ?? payload.updatedAt;
        if (!silentAuto) {
          this.saveStatusMessage = 'Nuvem OK · Pacto salvo';
          this.saveStatusTimer = 2.6;
        }
        this.emitHud(true);
        void sendGameEvent({
          type: 'save_synced',
          act: this.act,
          label: `Save sincronizado (${ACT_TITLES[this.act]})`,
          sealCorruption: this.player.sealCorruption,
        });
      } else {
        this.syncStatus = 'offline_local';
        if (!silentAuto) {
          this.saveStatusMessage = 'Salvo Local / Offline';
          this.saveStatusTimer = 2.8;
        }
        this.emitHud(true);
      }
    });
  }

  public resetAllProgress(): void {
    clearLocalSaves();
    void deleteCloudSave(DEFAULT_SAVE_SLOT);
    this.syncStatus = 'idle';
    this.lastSyncedAt = null;
    this.saveStatusMessage = 'Progresso reiniciado';
    this.saveStatusTimer = 2.0;
    this.startNewRun(1);
  }

  public togglePause(): void {
    if (this.grimoireOpen) {
      this.grimoireOpen = false;
      this.emitHud(true);
      return;
    }
    if (this.phase === 'playing') {
      this.clearInputs();
      this.setPhase('paused');
    } else if (this.phase === 'paused') {
      this.clearInputs();
      this.setPhase('playing');
    }
  }

  public toggleGrimoire(): void {
    if (this.phase !== 'playing' && this.phase !== 'paused') return;
    this.clearInputs();
    this.grimoireOpen = !this.grimoireOpen;
    this.emitHud(true);
  }

  public invokePactDemon(demonId: number): void {
    if (this.phase !== 'playing') return;
    const demon = this.goetia72.find((d) => d.id === demonId);
    if (!demon || demon.status !== 'pact') return;

    const SUMMON_COST = 25;
    if (this.player.sealEnergy < SUMMON_COST) {
      this.saveStatusMessage = 'Energia do Selo insuficiente (25)';
      this.saveStatusTimer = 2.0;
      this.emitHud(true);
      return;
    }

    this.player.sealEnergy -= SUMMON_COST;
    this.lastSummonedDemonId = demon.id;
    this.activeSummon = createSummonFromDemon(demon, this.player);
    this.grimoireOpen = false;
    this.sound.playSummonPact();
    this.spawnBurst(this.player.x, 1.3, this.player.z, 22, 0.9, 0.25, 0.95, 6.2, 1.6);

    // SealCorruption reaction when invoking a pact demon
    if (
      !this.invokedDemonIds.has(demon.id) &&
      this.player.sealCorruption < this.player.maxSealCorruption
    ) {
      this.invokedDemonIds.add(demon.id);
      this.player.sealCorruption = Math.min(
        this.player.maxSealCorruption,
        this.player.sealCorruption + 1
      );
      this.bark = {
        speaker: 'Selo de Selamento',
        text: `${demon.name} (#${demon.id}) responde ao chamado. O Selo crava mais fundo na sua carne.`,
        tone: 'seal',
        ttl: 4.5,
      };
    } else {
      this.bark = {
        speaker: 'Tokisaki',
        text: `${demon.name}, apareça e faça o trabalho sujo por uns segundos.`,
        tone: 'cynical',
        ttl: 3.6,
      };
    }
    this.emitHud(true);
  }

  public returnToTitle(): void {
    this.clearInputs();
    this.grimoireOpen = false;
    this.resetRunState(false);
    this.setPhase('title');
  }

  public toggleMute(): void {
    this.sound.toggleMute();
    this.emitHud(true);
  }

  public setTouchMove(nx: number, ny: number): void {
    this.touchMoveX = nx;
    this.touchMoveY = ny;
  }

  public triggerAttack(): void {
    if (this.phase === 'playing' && !this.grimoireOpen) {
      this.attackBuffered = 0.14;
    }
  }

  public triggerDash(): void {
    if (this.phase === 'playing' && !this.grimoireOpen) {
      this.dashBuffered = 0.14;
    }
  }

  public triggerSeal(): void {
    if (this.phase === 'playing' && !this.grimoireOpen) {
      this.sealBuffered = 0.14;
    }
  }

  public triggerSynergy(): void {
    if (this.phase === 'playing' && !this.grimoireOpen) {
      this.synergyBuffered = 0.14;
    }
  }

  public triggerEclipse(): void {
    if (this.phase === 'playing' && !this.grimoireOpen) {
      this.eclipseBuffered = 0.14;
    }
  }

  public triggerBloodPact(): void {
    if (this.phase === 'playing' && !this.grimoireOpen) {
      this.bloodPactBuffered = 0.14;
    }
  }

  public cycleSelectedSynergy(): void {
    if (this.phase !== 'playing' || this.grimoireOpen) return;
    this.activeSynergyAlly = cycleSynergyAlly(
      this.activeSynergyAlly,
      this.gaap.active,
      this.paimon.active,
      this.belial.active
    );
    this.emitHud(true);
  }

  public triggerSelectedSynergy(): void {
    if (this.phase !== 'playing' || this.grimoireOpen) return;
    const available = getAvailableSynergyAllies(
      this.gaap.active,
      this.paimon.active,
      this.belial.active
    );
    if (!available.includes(this.activeSynergyAlly)) {
      this.activeSynergyAlly = available[0];
    }
    if (this.activeSynergyAlly === 'paimon' && this.paimon.active) {
      this.eclipseBuffered = 0.14;
    } else if (this.activeSynergyAlly === 'belial' && this.belial.active) {
      this.bloodPactBuffered = 0.14;
    } else {
      this.synergyBuffered = 0.14;
    }
  }

  public triggerInteract(): void {
    if (this.phase === 'playing' && !this.grimoireOpen) {
      this.interactBuffered = 0.18;
    }
  }

  private resetRunState(emitBark: boolean, startAct: ActNumber = 1): void {
    this.act = startAct;
    this.act3Choice = null;
    this.ending = null;
    this.player = createInitialPlayer();
    this.gaap = createInitialGaap();
    this.paimon = createInitialPaimon(startAct >= 2);
    this.belial = createInitialBelial(startAct >= 3);
    this.riftGate = createInitialRiftGate(startAct);
    this.altars = createInitialAltars(startAct);
    this.goetia72 = createInitialGoetia72();
    if (startAct >= 2) {
      this.goetia72 = markGoetiaBossDefeated(this.goetia72, 1);
      this.goetia72 = setDemonStatus(this.goetia72, 9, 'pact');
      this.player.sealCorruption = Math.max(this.player.sealCorruption, 2);
    }
    if (startAct >= 3) {
      this.goetia72 = markGoetiaBossDefeated(this.goetia72, 2);
      this.goetia72 = setDemonStatus(this.goetia72, 68, 'pact');
      this.player.sealCorruption = Math.max(this.player.sealCorruption, 4);
    }
    if (startAct >= 4) {
      this.goetia72 = markGoetiaBossDefeated(this.goetia72, 3);
      this.player.sealCorruption = Math.max(this.player.sealCorruption, 6);
    }

    this.activeSummon = null;
    this.activeSynergyAlly =
      startAct >= 3 ? 'belial' : startAct === 2 ? 'paimon' : 'gaap';
    this.lastSummonedDemonId = 33;
    this.invokedDemonIds.clear();
    this.banterTriggered = false;
    this.nearbyPrompt = null;

    this.wave = 1;
    this.kills = 0;
    this.damageTaken = 0;
    this.elapsedSeconds = 0;
    this.hitstopTimer = 0;
    this.trauma = 0;
    this.floatingDamages = [];
    this.clearProjectiles();
    this.clearEnemyVisuals();
    this.rebuildActAltars();
    this.applyThemeForCurrentAct();

    this.enemies = spawnWaveEnemies(1, this.nextEnemyId, startAct);
    this.nextEnemyId += this.enemies.length + 2;
    this.syncEnemyVisuals();
    this.syncWorldInteractables();

    this.tokisakiRig.root.position.set(this.player.x, 0, this.player.z);
    this.tokisakiRig.root.rotation.y = this.player.facing;
    this.gaapRig.root.position.set(this.gaap.x, 0, this.gaap.z);
    this.gaapRig.root.rotation.y = this.gaap.facing;
    this.paimonRig.root.position.set(this.paimon.x, 0, this.paimon.z);
    this.paimonRig.root.visible = this.paimon.active;
    this.belialRig.root.position.set(this.belial.x, 0, this.belial.z);
    this.belialRig.root.visible = this.belial.active;

    if (!emitBark) {
      this.bark = null;
    }
  }

  private syncWorldInteractables(): void {
    this.riftGateVisual.gateBarsGroup.visible = !this.riftGate.unlocked;
    this.riftGateVisual.riftPortalGroup.visible = this.riftGate.unlocked;

    for (const alt of this.altars) {
      const vis = this.altarVisuals.find((v) => v.id === alt.id);
      if (vis) {
        vis.crystalMat.emissiveIntensity = alt.claimed ? 0.25 : 2.4;
        vis.sigilRing.visible = !alt.claimed;
      }
    }
  }

  private clearEnemyVisuals(): void {
    for (const rig of this.enemyRigs.values()) {
      this.scene.remove(rig.root);
      disposeGroupResources(rig.root);
    }
    this.enemyRigs.clear();
  }

  private clearProjectiles(): void {
    for (const m of this.projectileMeshes.values()) {
      this.scene.remove(m);
    }
    this.projectileMeshes.clear();
    this.projectiles = [];
  }

  private syncEnemyVisuals(): void {
    for (const e of this.enemies) {
      if (!this.enemyRigs.has(e.id)) {
        const rig = buildEnemyModel(
          e.archetype,
          this.textures.contactShadow,
          this.textures.bronzeBump
        );
        rig.root.position.set(e.x, 0, e.z);
        this.scene.add(rig.root);
        this.enemyRigs.set(e.id, rig);
      }
    }
  }

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.render(this.scene, this.camera);
  }

  private clearInputs(): void {
    this.keys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.attackBuffered = 0;
    this.dashBuffered = 0;
    this.sealBuffered = 0;
    this.synergyBuffered = 0;
    this.eclipseBuffered = 0;
    this.bloodPactBuffered = 0;
    this.interactBuffered = 0;
    this.pointerActive = false;
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.phase === 'title') {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        this.startNewRun();
      }
      return;
    }

    if (e.code === 'KeyG') {
      if (this.phase === 'playing' || this.phase === 'paused') {
        e.preventDefault();
        this.toggleGrimoire();
      }
      return;
    }

    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (this.phase === 'playing' || this.phase === 'paused') {
        e.preventDefault();
        this.togglePause();
      }
      return;
    }

    if (e.code === 'KeyM') {
      this.toggleMute();
      return;
    }

    if (this.phase !== 'playing' || this.grimoireOpen) return;

    this.keys.add(e.code);

    if (e.code === 'KeyJ' || e.code === 'KeyZ') {
      this.attackBuffered = 0.14;
    } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'Space') {
      e.preventDefault();
      this.dashBuffered = 0.14;
    } else if (e.code === 'KeyE' || e.code === 'KeyK') {
      this.sealBuffered = 0.14;
    } else if (e.code === 'KeyQ') {
      this.synergyBuffered = 0.14;
    } else if (e.code === 'KeyC') {
      this.eclipseBuffered = 0.14;
    } else if (e.code === 'KeyX') {
      this.bloodPactBuffered = 0.14;
    } else if (e.code === 'Tab') {
      e.preventDefault();
      this.cycleSelectedSynergy();
    } else if (e.code === 'KeyF') {
      this.interactBuffered = 0.18;
    } else if (e.code === 'KeyR') {
      this.invokePactDemon(this.lastSummonedDemonId);
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onBlur = () => {
    this.clearInputs();
  };

  private onVisibilityChange = () => {
    if (document.hidden) {
      this.clearInputs();
    }
  };

  private onPointerDown = (e: PointerEvent) => {
    if (this.phase !== 'playing' || this.grimoireOpen) return;
    if (e.pointerType === 'touch') return;
    this.pointerClientX = e.clientX;
    this.pointerClientY = e.clientY;
    this.pointerActive = true;
    if (e.button === 2) {
      this.sealBuffered = 0.14;
    } else if (e.button === 0) {
      this.attackBuffered = 0.14;
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    this.pointerClientX = e.clientX;
    this.pointerClientY = e.clientY;
    this.pointerActive = true;
  };

  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private onPreventGesture = (e: Event) => {
    e.preventDefault();
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('contextmenu', this.onContextMenu);
    canvas.addEventListener('gesturestart', this.onPreventGesture);
    canvas.addEventListener('dblclick', this.onPreventGesture);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.onPointerDown);
    canvas.removeEventListener('pointermove', this.onPointerMove);
    canvas.removeEventListener('contextmenu', this.onContextMenu);
    canvas.removeEventListener('gesturestart', this.onPreventGesture);
    canvas.removeEventListener('dblclick', this.onPreventGesture);

    this.clearEnemyVisuals();
    for (const vis of this.altarVisuals) {
      disposeGroupResources(vis.group);
    }
    this.textures.dispose();
    this.projGeo.dispose();
    this.projEnemyMat.dispose();
    this.projGaapMat.dispose();
    this.projPaimonMat.dispose();
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }

  private getGroundAim(): { x: number | null; z: number | null } {
    if (!this.pointerActive) return { x: null, z: null };
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return { x: null, z: null };
    _ndc.x = ((this.pointerClientX - rect.left) / rect.width) * 2 - 1;
    _ndc.y = -((this.pointerClientY - rect.top) / rect.height) * 2 + 1;
    _raycaster.setFromCamera(_ndc, this.camera);
    if (_raycaster.ray.intersectPlane(_groundPlane, _vec3A)) {
      return { x: _vec3A.x, z: _vec3A.z };
    }
    return { x: null, z: null };
  }

  private readInputIntent(): InputIntent {
    let sx = this.touchMoveX;
    let sy = this.touchMoveY;

    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) sx += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) sx -= 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) sy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) sy += 1;

    const invSqrt2 = 0.70710678;
    const moveX = (sx + sy) * invSqrt2;
    const moveZ = (-sx + sy) * invSqrt2;

    const aim = this.getGroundAim();

    return {
      moveX,
      moveZ,
      aimX: aim.x,
      aimZ: aim.z,
      attackPressed: this.attackBuffered > 0,
      dashPressed: this.dashBuffered > 0,
      sealPressed: this.sealBuffered > 0,
      synergyPressed: this.synergyBuffered > 0,
      eclipsePressed: this.eclipseBuffered > 0,
      bloodPactPressed: this.bloodPactBuffered > 0,
      interactPressed: this.interactBuffered > 0,
    };
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick());
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick(): void {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    this.updateVisualAtmosphere(dt);

    if (this.phase === 'title') {
      this.titleTime += dt;
      const panX = 8.4 + Math.sin(this.titleTime * 0.25) * 2.2;
      const panZ = 10.2 + Math.cos(this.titleTime * 0.25) * 1.8;
      this.camera.position.set(panX, 10.4, panZ);
      this.camera.lookAt(-0.8, 1.3, -1.2);
      this.animateTokisakiIdle(this.titleTime);
    } else if (this.phase === 'playing' && !this.grimoireOpen) {
      this.stepPlaying(dt);
    }

    this.renderer.render(this.scene, this.camera);
    this.scheduleNextFrame();
  }

  private updateVisualAtmosphere(dt: number): void {
    const t = performance.now() * 0.001;

    for (let i = 0; i < this.brazierLights.length; i++) {
      const flicker =
        10.0 +
        Math.sin(t * 7.3 + i * 2.1) * 1.5 +
        Math.sin(t * 17.1 + i) * 0.65;
      this.brazierLights[i].intensity = flicker;
      const flame = this.brazierFlames[i];
      if (flame) {
        flame.scale.set(
          1 + Math.sin(t * 9 + i) * 0.14,
          1 + Math.cos(t * 12 + i) * 0.24,
          1 + Math.sin(t * 9 + i) * 0.14
        );
        flame.rotation.y += dt * 2.1;
      }
      const halo = this.brazierHalos[i];
      if (halo && halo.visible) {
        const hs = 2.75 + Math.sin(t * 6.5 + i * 1.7) * 0.35;
        halo.scale.set(hs, hs, 1);
        halo.material.opacity = 0.52 + Math.sin(t * 8.2 + i) * 0.12;
      }
    }

    this.floorSigilMesh.rotation.z += dt * 0.045;

    // Animate Spatial Rift Portal and Pact Altars
    if (this.riftGate.unlocked) {
      this.riftGateVisual.portalRing.rotation.z += dt * 1.8;
      this.riftGateVisual.portalCoreMat.opacity = 0.45 + Math.sin(t * 5) * 0.15;
    }
    for (const altVis of this.altarVisuals) {
      altVis.crystal.rotation.y += dt * 1.6;
      altVis.crystal.position.y = 2.05 + Math.sin(t * 2.8) * 0.08;
      altVis.sigilRing.rotation.z -= dt * 0.4;
    }

    // Pooled ash & combat burst particles
    const cap = Math.min(this.PARTICLE_CAP, this.activeParticleCap);
    for (let i = 0; i < this.PARTICLE_CAP; i++) {
      const p = this.particles[i];
      if (i >= cap || !p.active) {
        _scale.set(0, 0, 0);
        _mat4.compose(_vec3A.set(0, -50, 0), _quat, _scale);
        this.particleMesh.setMatrixAt(i, _mat4);
        continue;
      }

      p.age += dt;
      if (p.age >= p.life) {
        if (p.ambient) {
          p.age = 0;
          p.x = this.player.x + (Math.random() - 0.5) * 30;
          p.y = 0.08;
          p.z = this.player.z + (Math.random() - 0.5) * 28;
        } else {
          p.active = false;
          continue;
        }
      }

      if (!p.ambient) {
        p.vy -= 9.8 * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.y < 0.04) {
        p.y = 0.04;
        p.vy *= -0.2;
      }

      const lifeRatio = 1 - p.age / p.life;
      const s = p.size * (p.ambient ? Math.sin(lifeRatio * Math.PI) : lifeRatio);
      _vec3A.set(p.x, p.y, p.z);
      _scale.set(s, s, s);
      _mat4.compose(_vec3A, _quat, _scale);
      this.particleMesh.setMatrixAt(i, _mat4);
      _color.setRGB(p.r, p.g, p.b);
      this.particleMesh.setColorAt(i, _color);
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    if (this.particleMesh.instanceColor) {
      this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  private animateTokisakiIdle(t: number): void {
    this.tokisakiRig.bodyGroup.position.y = Math.sin(t * 2.4) * 0.03;
    this.tokisakiRig.sealRingMat.emissiveIntensity =
      1.6 + this.player.sealCorruption * 0.35 + Math.sin(t * 4) * 0.35;
    this.gaapRig.bodyGroup.position.y = Math.cos(t * 2.1) * 0.03;
    this.gaapRig.riftShard.rotation.y += 0.03;
  }

  private stepPlaying(dt: number): void {
    this.elapsedSeconds += dt;
    this.attackBuffered = Math.max(0, this.attackBuffered - dt);
    this.dashBuffered = Math.max(0, this.dashBuffered - dt);
    this.sealBuffered = Math.max(0, this.sealBuffered - dt);
    this.synergyBuffered = Math.max(0, this.synergyBuffered - dt);
    this.eclipseBuffered = Math.max(0, this.eclipseBuffered - dt);
    this.bloodPactBuffered = Math.max(0, this.bloodPactBuffered - dt);
    this.interactBuffered = Math.max(0, this.interactBuffered - dt);

    if (!this.banterTriggered && this.elapsedSeconds > 6.0) {
      this.banterTriggered = true;
      if (this.act === 1) {
        this.bark = { ...TOKISAKI_BARKS.gaapBanter1, ttl: 5.0 };
      } else if (this.act === 2) {
        this.bark = { ...TOKISAKI_BARKS.act2Banter, ttl: 5.0 };
      } else if (this.act === 3) {
        this.bark = { ...TOKISAKI_BARKS.act3Banter, ttl: 5.0 };
      }
    }

    if (this.saveStatusTimer > 0) {
      this.saveStatusTimer = Math.max(0, this.saveStatusTimer - dt);
      if (this.saveStatusTimer <= 0) this.saveStatusMessage = null;
    }

    if (this.bark) {
      this.bark.ttl -= dt;
      if (this.bark.ttl <= 0) this.bark = null;
    }

    if (this.activeSummon && this.activeSummon.timer <= 0) {
      this.activeSummon = null;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
    } else {
      const intent = this.readInputIntent();
      const prevBehaviors = new Map<number, string>();
      for (const e of this.enemies) prevBehaviors.set(e.id, e.behavior);

      const pactCount = this.goetia72.filter((d) => d.status === 'pact').length;
      const enemyIdRef = { value: this.nextEnemyId };
      const events = stepPlayerAndCombat(
        this.player,
        this.enemies,
        this.projectiles,
        intent,
        dt,
        this.nextProjId,
        ARENA_COLLIDERS,
        this.gaap,
        this.riftGate,
        this.altars,
        this.activeSummon,
        this.paimon,
        this.belial,
        pactCount,
        enemyIdRef
      );
      this.nextEnemyId = enemyIdRef.value;

      this.nearbyPrompt = events.nearbyPrompt;

      if (events.spawnedAdds.length > 0) {
        this.syncEnemyVisuals();
        for (const added of events.spawnedAdds) {
          this.spawnBurst(added.x, 1.2, added.z, 18, 0.25, 0.85, 0.85, 5.5, 1.5);
        }
      }
      if (events.bossPhaseShifted) {
        this.sound.playPhaseShift();
        this.trauma = Math.min(1, this.trauma + 0.85);
        this.hitstopTimer = 0.06;
      }

      if (events.playerSwung) {
        this.attackBuffered = 0;
        this.sound.playSlash(this.player.attackCombo);
      }
      if (events.playerDashed) {
        this.dashBuffered = 0;
        this.sound.playDash();
        this.spawnBurst(this.player.x, 0.8, this.player.z, 10, 0.65, 0.25, 0.9, 4.2, 1.3);
      }
      if (events.sealTriggered) {
        this.sealBuffered = 0;
        this.sound.playSealPurge();
        this.trauma = Math.min(1, this.trauma + 0.65);
        this.hitstopTimer = 0.055;
        this.spawnBurst(this.player.x, 0.9, this.player.z, 26, 0.88, 0.16, 0.55, 7.5, 1.8);
      }
      if (events.synergyTriggered && events.synergyCenter) {
        this.synergyBuffered = 0;
        this.sound.playSynergyCleave();
        this.trauma = Math.min(1, this.trauma + 0.78);
        this.hitstopTimer = 0.065;
        this.synergyVortexTimer = 0.6;
        this.synergyVortexMesh.position.set(
          events.synergyCenter.x,
          0.14,
          events.synergyCenter.z
        );
        this.synergyVortexMat.color.setHex(0x38bdf8);
        this.synergyVortexMesh.visible = true;
        this.spawnBurst(
          events.synergyCenter.x,
          1.0,
          events.synergyCenter.z,
          30,
          0.22,
          0.75,
          1.0,
          8.2,
          1.7
        );
      }
      if (events.eclipseTriggered && events.synergyCenter) {
        this.eclipseBuffered = 0;
        this.sound.playEclipseJudgment();
        this.trauma = Math.min(1, this.trauma + 0.88);
        this.hitstopTimer = 0.07;
        this.synergyVortexTimer = 0.7;
        this.synergyVortexMesh.position.set(
          events.synergyCenter.x,
          0.14,
          events.synergyCenter.z
        );
        this.synergyVortexMat.color.setHex(0xfacc15);
        this.synergyVortexMesh.visible = true;
        this.spawnBurst(
          events.synergyCenter.x,
          1.2,
          events.synergyCenter.z,
          36,
          0.98,
          0.78,
          0.18,
          9.0,
          1.9
        );
      }
      if (events.bloodPactTriggered && events.synergyCenter) {
        this.bloodPactBuffered = 0;
        this.sound.playSynergyCleave();
        this.trauma = Math.min(1, this.trauma + 0.82);
        this.hitstopTimer = 0.065;
        this.synergyVortexTimer = 0.62;
        this.synergyVortexMesh.position.set(
          events.synergyCenter.x,
          0.14,
          events.synergyCenter.z
        );
        this.synergyVortexMat.color.setHex(0xf43f5e);
        this.synergyVortexMesh.visible = true;
        this.spawnBurst(
          events.synergyCenter.x,
          1.15,
          events.synergyCenter.z,
          32,
          0.95,
          0.14,
          0.32,
          8.8,
          1.8
        );
      }
      if (events.riftOpened) {
        this.interactBuffered = 0;
        this.sound.playRiftTear();
        this.trauma = Math.min(1, this.trauma + 0.45);
        this.syncWorldInteractables();
        this.spawnBurst(this.riftGate.x, 1.8, this.riftGate.z, 28, 0.45, 0.25, 0.98, 7.0, 1.7);
        this.saveProgress(true);
      }
      if (events.altarClaimed) {
        this.interactBuffered = 0;
        this.sound.playSummonPact();
        this.goetia72 = setDemonStatus(
          this.goetia72,
          events.altarClaimed.demonId,
          'pact'
        );
        this.lastSummonedDemonId = events.altarClaimed.demonId;
        void sendGameEvent({
          type: 'pact_formed',
          act: this.act,
          label: `Pacto firmado: ${events.altarClaimed.name}`,
          sealCorruption: this.player.sealCorruption,
        });
        this.syncWorldInteractables();
        this.saveProgress(true);
        this.spawnBurst(
          events.altarClaimed.x,
          1.8,
          events.altarClaimed.z,
          24,
          0.95,
          0.7,
          0.2,
          6.5,
          1.6
        );
      }
      if (events.summonStruck && this.activeSummon) {
        this.spawnBurst(
          this.activeSummon.x,
          1.4,
          this.activeSummon.z,
          8,
          0.9,
          0.3,
          0.95,
          4.5,
          1.2
        );
      }
      if (events.belialStruck) {
        this.spawnBurst(this.belial.x, 1.0, this.belial.z, 8, 0.95, 0.2, 0.32, 4.5, 1.1);
      }

      for (const e of this.enemies) {
        if (e.behavior === 'windup' && prevBehaviors.get(e.id) !== 'windup') {
          this.sound.playTelegraph();
        }
      }

      if (events.hitsLanded.length > 0) {
        let anyHeavy = false;
        for (const hit of events.hitsLanded) {
          if (hit.killed) {
            this.kills++;
            anyHeavy = true;
          }
          if (hit.crit || hit.seal) anyHeavy = true;

          this.spawnBurst(
            hit.x,
            1.1,
            hit.z,
            hit.killed ? 18 : 9,
            hit.seal ? 0.85 : 0.95,
            hit.seal ? 0.18 : 0.22,
            hit.seal ? 0.85 : 0.14,
            hit.killed ? 6.4 : 4.2,
            hit.killed ? 1.5 : 1.1
          );

          this.floatingDamages.push({
            id: this.nextDmgId++,
            x: hit.x + (Math.random() - 0.5) * 0.4,
            y: 1.9,
            z: hit.z,
            amount: hit.damage,
            crit: hit.crit,
            seal: hit.seal,
            age: 0,
            screenX: 0,
            screenY: 0,
            visible: false,
          });
        }

        this.sound.playHit(anyHeavy);
        this.trauma = Math.min(1, this.trauma + (anyHeavy ? 0.48 : 0.26));
        if (anyHeavy) {
          this.hitstopTimer = Math.max(this.hitstopTimer, 0.042);
        }
      }

      if (events.playerHurt > 0) {
        this.damageTaken += events.playerHurt;
        this.sound.playPlayerHurt();
        this.trauma = Math.min(1, this.trauma + 0.58);
        this.hitstopTimer = 0.045;
        this.spawnBurst(this.player.x, 1.1, this.player.z, 12, 0.95, 0.12, 0.12, 4.8, 1.3);

        if (!this.lowHpBarkShown && this.player.hp > 0 && this.player.hp <= 42) {
          this.lowHpBarkShown = true;
          this.bark = { ...TOKISAKI_BARKS.lowHp, ttl: 4.5 };
        }
      }

      if (events.bark) {
        this.bark = events.bark;
      }

      if (this.player.hp <= 0) {
        this.victory = false;
        this.ending = null;
        this.setPhase('gameover');
        return;
      }

      const aliveCount = this.enemies.reduce(
        (acc, e) => acc + (e.dead ? 0 : 1),
        0
      );
      if (aliveCount === 0) {
        const maxWaves = getMaxWavesForAct(this.act);
        if (this.wave < maxWaves) {
          this.wave++;
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 26);
          this.enemies = spawnWaveEnemies(this.wave, this.nextEnemyId, this.act);
          this.nextEnemyId += this.enemies.length + 2;
          this.syncEnemyVisuals();

          if (this.act === 1) {
            this.bark =
              this.wave === 2
                ? { ...TOKISAKI_BARKS.wave2, ttl: 5.0 }
                : { ...TOKISAKI_BARKS.wave3, ttl: 5.5 };
          } else if (this.act === 2 && this.wave === 3) {
            this.bark = { ...TOKISAKI_BARKS.act2Boss, ttl: 5.5 };
          } else if (this.act === 3 && this.wave === 3) {
            this.bark = { ...TOKISAKI_BARKS.act3Boss, ttl: 5.5 };
          } else if (this.act === 4 && this.wave === 2) {
            this.bark = { ...TOKISAKI_BARKS.act4Boss, ttl: 5.8 };
          }
          this.saveProgress(true);
        } else {
          this.goetia72 = markGoetiaBossDefeated(this.goetia72, this.act);
          if (this.act === 1 || this.act === 2) {
            if (this.player.sealCorruption < this.player.maxSealCorruption) {
              this.player.sealCorruption = Math.min(
                this.player.maxSealCorruption,
                this.player.sealCorruption + 1
              );
            }
            this.sound.playPhaseShift();
            void sendGameEvent({
              type: 'act_cleared',
              act: this.act,
              label: `${ACT_TITLES[this.act]} concluído`,
              sealCorruption: this.player.sealCorruption,
            });
            this.saveProgress(true);
            this.clearInputs();
            this.setPhase('act_clear');
            return;
          } else if (this.act === 3) {
            this.sound.playPhaseShift();
            void sendGameEvent({
              type: 'act_cleared',
              act: 3,
              label: `${ACT_TITLES[3]} concluído`,
              sealCorruption: this.player.sealCorruption,
            });
            this.saveProgress(true);
            this.clearInputs();
            this.setPhase('choice');
            return;
          } else {
            const finalPacts = this.goetia72.filter((d) => d.status === 'pact').length;
            this.ending = determineEnding({
              sealCorruption: this.player.sealCorruption,
              pactCount: finalPacts,
              act3Choice: this.act3Choice,
            });
            this.victory = true;
            void sendGameEvent({
              type: 'ending_reached',
              act: 4,
              label: `Desfecho: ${this.ending.title}`,
              sealCorruption: this.player.sealCorruption,
            });
            this.saveProgress(true);
            this.sound.playEndingChime();
            this.clearInputs();
            this.setPhase('gameover');
            return;
          }
        }
      }
    }

    this.updateTokisakiVisuals(dt);
    this.updateGaapAndSummonVisuals(dt);
    this.updateEnemyVisuals(dt);
    this.updateProjectileVisuals();
    this.updateCamera(dt);
    this.updateFloatingDamages(dt);

    this.hudEmitTimer += dt;
    if (this.hudEmitTimer >= 0.095) {
      this.hudEmitTimer = 0;
      this.emitHud(false);
    }
  }

  private updateTokisakiVisuals(dt: number): void {
    const p = this.player;
    this.tokisakiRig.root.position.set(p.x, 0, p.z);
    this.tokisakiRig.root.rotation.y = p.facing;

    const gait = Math.sin(p.walkDistance * 3.1);
    const speedNorm = Math.min(1, Math.hypot(p.vx, p.vz) / 7.1);
    this.tokisakiRig.leftLeg.rotation.x = gait * 0.65 * speedNorm;
    this.tokisakiRig.rightLeg.rotation.x = -gait * 0.65 * speedNorm;
    this.tokisakiRig.leftArm.rotation.x = -gait * 0.45 * speedNorm;

    const targetScaleY = p.dashTimer > 0 ? 0.86 : 1.0;
    const targetScaleXZ = p.dashTimer > 0 ? 1.14 : 1.0;
    const sDamp = 1 - Math.exp(-18 * dt);
    this.tokisakiRig.bodyGroup.scale.y +=
      (targetScaleY - this.tokisakiRig.bodyGroup.scale.y) * sDamp;
    this.tokisakiRig.bodyGroup.scale.x +=
      (targetScaleXZ - this.tokisakiRig.bodyGroup.scale.x) * sDamp;
    this.tokisakiRig.bodyGroup.scale.z = this.tokisakiRig.bodyGroup.scale.x;

    if (p.sealCastTimer > 0) {
      const ratio = p.sealCastTimer / 0.42;
      this.tokisakiRig.rightArm.rotation.set(-1.35 * ratio, 0, -0.6 * ratio);
      this.sealWaveMesh.visible = true;
      this.sealWaveMesh.position.set(p.x, 0.14, p.z);
      const waveScale = 0.6 + (1 - ratio) * 4.4;
      this.sealWaveMesh.scale.set(waveScale, waveScale, 1);
      this.sealWaveMat.opacity = ratio * 0.85;
    } else {
      this.sealWaveMesh.visible = false;
      if (p.attackTimer > 0) {
        const swingProgress = 1 - p.attackTimer / 0.26;
        const dir = p.attackCombo === 1 ? -1 : 1;
        this.tokisakiRig.rightArm.rotation.set(
          -1.15,
          dir * (-1.3 + swingProgress * 2.6),
          -0.35
        );
        this.slashArcGroup.visible = true;
        this.slashArcGroup.position.set(p.x, 1.02, p.z);
        this.slashArcGroup.rotation.y = p.facing;
        const arcScale = p.attackCombo === 2 ? 1.22 : 1.0;
        this.slashArcGroup.scale.set(arcScale, 1, arcScale);
        this.slashArcMat.opacity = Math.sin(swingProgress * Math.PI) * 0.68;
        this.slashArcMat.color.setHex(p.attackCombo === 2 ? 0xc026d3 : 0xe11d48);
      } else {
        this.slashArcGroup.visible = false;
        this.tokisakiRig.rightArm.rotation.set(
          gait * 0.35 * speedNorm,
          0,
          -0.12
        );
      }
    }

    if (this.synergyVortexTimer > 0) {
      this.synergyVortexTimer = Math.max(0, this.synergyVortexTimer - dt);
      const ratio = this.synergyVortexTimer / 0.6;
      this.synergyVortexMesh.visible = true;
      this.synergyVortexMesh.rotation.z += dt * 7.5;
      const vs = 0.4 + (1 - ratio) * 1.1;
      this.synergyVortexMesh.scale.set(vs, vs, 1);
      this.synergyVortexMat.opacity = ratio * 0.85;
    } else {
      this.synergyVortexMesh.visible = false;
    }

    const corrGlow = 1.1 + p.sealCorruption * 0.42 + (p.sealCastTimer > 0 ? 4.5 : 0);
    this.tokisakiRig.sealRingMat.emissiveIntensity = corrGlow;
    this.tokisakiRig.sealVeinMat.emissiveIntensity = 0.7 + p.sealCorruption * 0.32;
    this.sealLight.intensity = 1.6 + p.sealCorruption * 0.4 + (p.sealCastTimer > 0 ? 8.0 : 0);

    this.tokisakiRig.coatMat.emissive.setHex(
      p.hitFlashTimer > 0 ? 0x991b1b : 0x000000
    );

    if (p.dashTimer > 0) {
      this.dashGhostTimer -= dt;
      if (this.dashGhostTimer <= 0) {
        this.dashGhostTimer = 0.05;
        for (const g of this.dashGhosts) {
          if (g.life <= 0) {
            g.life = g.maxLife;
            g.mesh.position.set(p.x, 0, p.z);
            g.mesh.rotation.y = p.facing;
            g.mesh.visible = true;
            break;
          }
        }
      }
    }
    for (const g of this.dashGhosts) {
      if (g.life > 0) {
        g.life -= dt;
        const mat = (g.mesh.children[0] as THREE.Mesh)
          .material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, (g.life / g.maxLife) * 0.52);
        if (g.life <= 0) g.mesh.visible = false;
      }
    }
  }

  private updateGaapAndSummonVisuals(dt: number): void {
    this.gaapRig.root.visible = this.gaap.active;
    if (this.gaap.active) {
      this.gaapRig.root.position.set(this.gaap.x, 0, this.gaap.z);
      this.gaapRig.root.rotation.y = this.gaap.facing;
      const gGait = Math.sin(this.gaap.walkDistance * 3.0);
      const gSpeed = Math.min(1, Math.hypot(this.gaap.vx, this.gaap.vz) / 6.0);
      this.gaapRig.leftLeg.rotation.x = gGait * 0.5 * gSpeed;
      this.gaapRig.rightLeg.rotation.x = -gGait * 0.5 * gSpeed;
      this.gaapRig.riftShard.rotation.y += dt * 3.5;
      this.gaapRig.riftOrbMat.emissiveIntensity =
        this.gaap.riftAnimTimer > 0 ? 4.8 : 2.0;
    }

    this.paimonRig.root.visible = this.paimon.active;
    if (this.paimon.active) {
      this.paimonRig.root.position.set(this.paimon.x, 0, this.paimon.z);
      this.paimonRig.root.rotation.y = this.paimon.facing;
      const pGait = Math.sin(this.paimon.walkDistance * 2.8);
      const pSpeed = Math.min(1, Math.hypot(this.paimon.vx, this.paimon.vz) / 6.0);
      this.paimonRig.leftLeg.rotation.x = pGait * 0.45 * pSpeed;
      this.paimonRig.rightLeg.rotation.x = -pGait * 0.45 * pSpeed;
      this.paimonRig.arcaneOrb.rotation.y += dt * 3.8;
      this.paimonRig.arcaneRing.rotation.z += dt * 1.4;
      this.paimonRig.orbMat.emissiveIntensity =
        this.paimon.synergyTimer > 0 ? 4.8 : 2.3;
    }

    this.belialRig.root.visible = this.belial.active;
    if (this.belial.active) {
      this.belialRig.root.position.set(this.belial.x, 0, this.belial.z);
      this.belialRig.root.rotation.y = this.belial.facing;
      const bGait = Math.sin(this.belial.walkDistance * 3.4);
      const bSpeed = Math.min(1, Math.hypot(this.belial.vx, this.belial.vz) / 7.0);
      this.belialRig.leftLeg.rotation.x = bGait * 0.55 * bSpeed;
      this.belialRig.rightLeg.rotation.x = -bGait * 0.55 * bSpeed;
      const strike = this.belial.riftAnimTimer > 0 ? -1.1 : 0;
      this.belialRig.leftArm.rotation.x = strike + bGait * 0.35 * bSpeed;
      this.belialRig.rightArm.rotation.x = strike - bGait * 0.35 * bSpeed;
      this.belialRig.bladeMat.emissiveIntensity =
        this.belial.riftAnimTimer > 0 ? 4.2 : 1.6;
    }

    if (this.eclipseHalo.visible) {
      this.eclipseHalo.rotation.z += dt * 0.35;
    }

    if (this.activeSummon && this.activeSummon.timer > 0) {
      this.summonRig.root.visible = true;
      this.summonRig.root.position.set(this.activeSummon.x, 0, this.activeSummon.z);
      this.summonRig.core.rotation.y += dt * 3.8;
      this.summonRig.ring.rotation.z -= dt * 2.4;
    } else {
      this.summonRig.root.visible = false;
    }
  }

  private updateEnemyVisuals(dt: number): void {
    for (const e of this.enemies) {
      const rig = this.enemyRigs.get(e.id);
      if (!rig) continue;

      if (e.dead) {
        rig.root.visible = false;
        continue;
      }

      rig.root.visible = true;
      rig.root.position.set(e.x, 0, e.z);
      rig.root.rotation.y = e.facing;
      rig.shieldHalo.visible = Boolean(e.shieldActive);
      if (rig.shieldHalo.visible) {
        rig.shieldHalo.rotation.z += dt * 2.2;
      }
      rig.markHalo.visible = (e.markedTimer ?? 0) > 0;
      if (rig.markHalo.visible) {
        rig.markHalo.rotation.z -= dt * 1.8;
      }

      if (e.dying) {
        const koRatio = 1 - e.koTimer / 0.4;
        rig.bodyGroup.rotation.x = koRatio * 1.35;
        rig.bodyGroup.position.y = -koRatio * 0.35;
        const s = Math.max(0.05, 1 - koRatio * 0.7);
        rig.bodyGroup.scale.set(s, s, s);
        rig.telegraphMat.opacity = 0;
        continue;
      }

      const bob = Math.sin(e.walkDistance * 2.8) * 0.06;
      if (e.archetype === 'acolyte' || e.archetype === 'duke_mirrors') {
        rig.bodyGroup.position.y = 0.24 + Math.sin(this.elapsedSeconds * 3.5 + e.id) * 0.14;
        rig.limbA.rotation.z += dt * 2.5;
      } else {
        rig.bodyGroup.position.y = Math.abs(bob);
        rig.limbA.rotation.x = Math.sin(e.walkDistance * 2.8) * 0.4;
        rig.limbB.rotation.x = -Math.sin(e.walkDistance * 2.8) * 0.35;
      }

      if (e.behavior === 'windup') {
        const prog = 1 - e.stateTimer / e.windupDuration;
        rig.telegraphMat.opacity = 0.35 + prog * 0.55;
        const ringScale = 0.7 + prog * 0.35;
        rig.telegraphRing.scale.set(ringScale, ringScale, 1);
        rig.limbA.rotation.x = -1.2 * prog;
      } else if (e.behavior === 'attack') {
        rig.telegraphMat.opacity = 0;
        rig.limbA.rotation.x = 0.9;
      } else {
        rig.telegraphMat.opacity = 0;
      }

      for (let m = 0; m < rig.flashMaterials.length; m++) {
        const mat = rig.flashMaterials[m];
        if (e.hitFlashTimer > 0) {
          mat.emissive.setHex(0xffffff);
        } else {
          mat.emissive.copy(rig.baseEmissives[m]);
        }
      }
    }
  }

  private updateProjectileVisuals(): void {
    const activeIds = new Set<number>();
    for (const p of this.projectiles) {
      activeIds.add(p.id);
      let mesh = this.projectileMeshes.get(p.id);
      if (!mesh) {
        const mat = !p.fromPlayer
          ? this.projEnemyMat
          : p.appliesMark
          ? this.projPaimonMat
          : this.projGaapMat;
        mesh = new THREE.Mesh(this.projGeo, mat);
        this.scene.add(mesh);
        this.projectileMeshes.set(p.id, mesh);
      }
      mesh.position.set(p.x, 1.15, p.z);
      mesh.rotation.y += 0.12;
      mesh.rotation.x += 0.08;
    }

    for (const [id, mesh] of this.projectileMeshes.entries()) {
      if (!activeIds.has(id)) {
        this.scene.remove(mesh);
        this.projectileMeshes.delete(id);
      }
    }
  }

  private updateCamera(dt: number): void {
    const aheadX = this.player.x + Math.sin(this.player.facing) * 1.1;
    const aheadZ = this.player.z + Math.cos(this.player.facing) * 1.1;

    const damp = 1 - Math.exp(-8.5 * dt);
    _vec3A.set(aheadX + 11.5, 13.8, aheadZ + 11.5);
    _vec3B.set(aheadX, 0.9, aheadZ);

    this.camPos.lerp(_vec3A, damp);
    this.camTarget.lerp(_vec3B, damp);

    this.trauma = Math.max(0, this.trauma - 2.1 * dt);
    const shakeMag = this.trauma * this.trauma * 0.58;
    const sx = (Math.random() * 2 - 1) * shakeMag;
    const sy = (Math.random() * 2 - 1) * shakeMag * 0.7;
    const sz = (Math.random() * 2 - 1) * shakeMag;

    this.camera.position.set(
      this.camPos.x + sx,
      this.camPos.y + sy,
      this.camPos.z + sz
    );
    this.camera.lookAt(
      this.camTarget.x + sx * 0.4,
      this.camTarget.y,
      this.camTarget.z + sz * 0.4
    );
  }

  private updateFloatingDamages(dt: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    for (let i = this.floatingDamages.length - 1; i >= 0; i--) {
      const fd = this.floatingDamages[i];
      fd.age += dt;
      fd.y += 1.45 * dt;
      if (fd.age > 0.72) {
        this.floatingDamages.splice(i, 1);
        continue;
      }
      _vec3A.set(fd.x, fd.y, fd.z).project(this.camera);
      fd.visible = _vec3A.z >= -1 && _vec3A.z <= 1;
      fd.screenX = ((_vec3A.x + 1) / 2) * rect.width;
      fd.screenY = ((-_vec3A.y + 1) / 2) * rect.height;
    }
  }

  private emitHud(force: boolean): void {
    if (!force && this.disposed) return;

    const boss = this.enemies.find((e) => e.isBoss && !e.dead);
    const hasSavedRun = Boolean(loadLocalSave());

    const pactCount = this.goetia72.filter((d) => d.status === 'pact').length;
    const discoveredCount = this.goetia72.filter(
      (d) => d.status !== 'undiscovered'
    ).length;

    const snapshot: HudSnapshot = {
      phase: this.phase,
      act: this.act,
      actTitle: ACT_TITLES[this.act],
      victory: this.victory,
      act3Choice: this.act3Choice,
      ending: this.ending,
      hp: Math.round(this.player.hp),
      maxHp: this.player.maxHp,
      trailHp: Math.round(this.player.trailHp),
      sealEnergy: Math.round(this.player.sealEnergy),
      maxSealEnergy: this.player.maxSealEnergy,
      sealCorruption: this.player.sealCorruption,
      maxSealCorruption: this.player.maxSealCorruption,
      wave: this.wave,
      maxWaves: getMaxWavesForAct(this.act),
      kills: this.kills,
      damageTaken: Math.round(this.damageTaken),
      elapsedSeconds: Math.round(this.elapsedSeconds),
      dashCooldownRatio: Math.min(1, this.player.dashCooldown / 0.85),
      sealCooldownRatio: Math.min(1, this.player.sealCooldown / 3.2),
      synergyCooldownRatio: Math.min(1, this.gaap.synergyCooldown / 6.0),
      eclipseCooldownRatio: Math.min(1, this.player.eclipseCooldown / 7.5),
      bloodPactCooldownRatio: Math.min(1, this.player.bloodPactCooldown / 5.5),
      activeSynergyAlly: this.activeSynergyAlly,
      graphicsQuality: this.graphicsQuality,
      attackActive: this.player.attackTimer > 0,
      muted: this.sound.isMuted(),
      bark: this.bark ? { ...this.bark } : null,
      bossName: boss ? boss.name : null,
      bossHp: boss ? Math.round(boss.hp) : 0,
      bossMaxHp: boss ? boss.maxHp : 0,
      bossPhase: boss?.bossPhase ?? 1,
      bossShielded: Boolean(boss?.shieldActive),
      hasSavedRun,
      saveStatusMessage: this.saveStatusMessage,
      syncStatus: this.syncStatus,
      lastSyncedAt: this.lastSyncedAt,
      gaapActive: this.gaap.active,
      paimonActive: this.paimon.active,
      belialActive: this.belial.active,
      riftUnlocked: this.riftGate.unlocked,
      nearbyPrompt: this.nearbyPrompt,
      activeSummon: this.activeSummon
        ? {
            demonId: this.activeSummon.demonId,
            name: this.activeSummon.name,
            remaining: Number(this.activeSummon.timer.toFixed(1)),
            maxTimer: this.activeSummon.maxTimer,
          }
        : null,
      pactCount,
      discoveredCount,
      grimoireOpen: this.grimoireOpen,
      goetia72: this.goetia72,
    };

    this.onHudUpdate(snapshot, [...this.floatingDamages]);
  }
}
