import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type {
  BackdropMode,
  CameraPreset,
  CutawayState,
  HardwareConfig,
  PartId,
  TwinState,
} from '../types/twin';
import { createTwinMaterials } from './materials';
import { createFloorGridTexture } from './textures';
import { buildSkidFrame } from './buildSkidFrame';
import { buildSupercapBank } from './buildSupercapBank';
import { buildNpcPowerStage } from './buildNpcPowerStage';
import { buildBusbar } from './buildBusbar';
import { buildThermalChopper } from './buildThermalChopper';
import { buildProtectionFilter } from './buildProtectionFilter';
import { buildControlBay } from './buildControlBay';

interface TwinViewportProps {
  twinRef: React.MutableRefObject<TwinState>;
  config: HardwareConfig;
  cutaway: CutawayState;
  explode: number; // 0..1
  backdrop: BackdropMode;
  cameraPreset: CameraPreset;
  cameraPresetSeq: number;
  selectedPart: PartId | null;
  onSelectPart: (part: PartId | null) => void;
  onHoverPart: (part: PartId | null) => void;
}

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  iso: { pos: [3.85, 2.48, 4.35], target: [0.42, 0.94, 0.0] },
  front: { pos: [0.35, 1.15, 4.35], target: [0.35, 1.0, 0.0] },
  power: { pos: [0.35, 1.32, 1.75], target: [0.18, 1.02, -0.10] },
  bank: { pos: [-1.45, 1.25, 2.1], target: [-0.72, 0.95, 0.0] },
  thermal: { pos: [-0.85, 1.38, 1.55], target: [0.20, 1.18, -0.35] },
  control: { pos: [1.55, 1.56, 1.55], target: [0.95, 1.44, 0.14] },
  rear: { pos: [0.4, 1.75, -3.65], target: [0.30, 1.0, -0.1] },
};

export const TwinViewport: React.FC<TwinViewportProps> = ({
  twinRef,
  config,
  cutaway,
  explode,
  backdrop,
  cameraPreset,
  cameraPresetSeq,
  selectedPart,
  onSelectPart,
  onHoverPart,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Refs synced inside animation loop without recreating scene
  const configRef = useRef(config);
  const cutawayRef = useRef(cutaway);
  const explodeRef = useRef(explode);
  const selectedRef = useRef(selectedPart);
  configRef.current = config;
  cutawayRef.current = cutaway;
  explodeRef.current = explode;
  selectedRef.current = selectedPart;

  const camAnimRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...CAMERA_PRESETS.iso.pos),
    target: new THREE.Vector3(...CAMERA_PRESETS.iso.target),
  });

  const sceneRefs = useRef<{
    scene: THREE.Scene;
    floorMat: THREE.MeshStandardMaterial;
    studioTex: THREE.CanvasTexture;
    slateTex: THREE.CanvasTexture;
    supercapUpdate: (isLean: boolean, isEol: boolean) => void;
    npcUpdate: (isSic: boolean) => void;
    filterUpdate: (isSic: boolean) => void;
  } | null>(null);

  useEffect(() => {
    const preset = CAMERA_PRESETS[cameraPreset];
    camAnimRef.current.pos.set(...preset.pos);
    camAnimRef.current.target.set(...preset.target);
    camAnimRef.current.active = true;
  }, [cameraPreset, cameraPresetSeq]);

  // Update backdrop & floor cleanly
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    const isDark = backdrop === 'slate';
    const bgHex = isDark ? 0x222c28 : 0xd3dad7;
    refs.scene.background = new THREE.Color(bgHex);
    refs.scene.fog = new THREE.Fog(bgHex, 10, 22);
    refs.floorMat.map = isDark ? refs.slateTex : refs.studioTex;
    refs.floorMat.needsUpdate = true;
  }, [backdrop]);

  // Sync hardware configuration swaps into 3D meshes
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    refs.supercapUpdate(config.bankConfig === 'lean', config.esrState === 'eol');
    refs.npcUpdate(config.powerStage === 'sic');
    refs.filterUpdate(config.powerStage === 'sic');
  }, [config.bankConfig, config.esrState, config.powerStage]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Renderer — STRICT: Neutral tone mapping, ZERO bloom, ZERO post-processing glow, ZERO LUT
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Scene — calm neutral daylight studio background
    const scene = new THREE.Scene();
    const initBg = 0xd3dad7;
    scene.background = new THREE.Color(initBg);
    scene.fog = new THREE.Fog(initBg, 10, 22);

    // Offline neutral studio reflection environment (zero external HDR fetch)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.72;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / container.clientHeight,
      0.08,
      60
    );
    camera.position.set(...CAMERA_PRESETS.iso.pos);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.iso.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.minDistance = 0.9;
    controls.maxDistance = 11;
    controls.addEventListener('start', () => {
      camAnimRef.current.active = false;
    });
    controls.update();

    // Neutral Studio Daylight Lighting (clean soft key + cool sky fill + neutral rim)
    const hemi = new THREE.HemisphereLight(0xf6f8f7, 0x8b928e, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffcf7, 1.85);
    keyLight.position.set(4.5, 6.2, 5.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3.6;
    keyLight.shadow.camera.right = 4.2;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -1.8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.015;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xeef4f6, 1.05);
    fillLight.position.set(-4.0, 3.4, 3.2);
    scene.add(fillLight);

    const rearLight = new THREE.DirectionalLight(0xf5f5f2, 1.05);
    rearLight.position.set(0.5, 3.8, -5.0);
    scene.add(rearLight);

    // Matte studio floor with crisp 0.5 m engineering grid
    const studioTex = createFloorGridTexture(false);
    const slateTex = createFloorGridTexture(true);
    const floorMat = new THREE.MeshStandardMaterial({
      map: studioTex,
      roughness: 0.92,
      metalness: 0.0,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Materials & modular 3D assemblies
    const mats = createTwinMaterials();
    const skid = buildSkidFrame(mats);
    const supercap = buildSupercapBank(mats);
    const npc = buildNpcPowerStage(mats);
    const busbar = buildBusbar(mats);
    const thermal = buildThermalChopper(mats);
    const filterXfmr = buildProtectionFilter(mats);
    const controlBay = buildControlBay(mats);

    const assemblyRoot = new THREE.Group();
    assemblyRoot.add(
      skid.root,
      supercap.root,
      npc.root,
      busbar.root,
      thermal.root,
      filterXfmr.root,
      controlBay.root
    );
    scene.add(assemblyRoot);

    // Initialize hardware visual states
    supercap.updateConfig(configRef.current.bankConfig === 'lean', configRef.current.esrState === 'eol');
    npc.updateConfig(configRef.current.powerStage === 'sic');
    filterXfmr.updateConfig(configRef.current.powerStage === 'sic');

    sceneRefs.current = {
      scene,
      floorMat,
      studioTex,
      slateTex,
      supercapUpdate: supercap.updateConfig,
      npcUpdate: npc.updateConfig,
      filterUpdate: filterXfmr.updateConfig,
    };

    // Subtle selection highlight bounding box (clean matte CAD wireframe, zero glow!)
    const selBox = new THREE.Box3();
    const selHelper = new THREE.Box3Helper(selBox, new THREE.Color(0x3f8f69));
    selHelper.visible = false;
    scene.add(selHelper);

    const partMap: Record<PartId, THREE.Object3D> = {
      skid: skid.root,
      supercap: supercap.bankGroup,
      npc: npc.npcGroup,
      film_caps: npc.filmCapGroup,
      busbar: busbar.root,
      pcm_coldplate: thermal.pcmGroup,
      chopper: thermal.chopperGroup,
      precharge_fuse: supercap.fuseGroup,
      lcl_spd: filterXfmr.lclGroup,
      transformer: filterXfmr.transformerGroup,
      control_bay: controlBay.c2000Group,
      safety_mcu: controlBay.safetyGroup,
    };

    // Raycaster for crisp component inspection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const getHitPart = (evt: PointerEvent): PartId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((evt.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((evt.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const hits = raycaster.intersectObjects(assemblyRoot.children, true);
      for (const h of hits) {
        if (!h.object.visible) continue;
        // Skip transparent cutaway enclosure shell when cutaway is ON
        if (cutawayRef.current.enclosure && isDescendant(h.object, skid.enclosureShell)) {
          continue;
        }
        const pid = h.object.userData.partId as PartId | undefined;
        if (pid) return pid;
      }
      return null;
    };

    const isDescendant = (obj: THREE.Object3D, parent: THREE.Object3D): boolean => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (cur === parent) return true;
        cur = cur.parent;
      }
      return false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 5) return; // Was an orbit drag, not a click
      const pid = getHitPart(e);
      onSelectPart(pid);
    };
    const handlePointerMove = (e: PointerEvent) => {
      const pid = getHitPart(e);
      onHoverPart(pid);
      renderer.domElement.style.cursor = pid ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);

    // Resize observer
    const ro = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    // Render loop — couples exploded-view offsets, cutaways, fan spin, PCM melt, chopper heat, LEDs
    let rafId = 0;
    let lastTime = performance.now();
    let curExplode = 0;
    let curDoor = 0;
    let curPcmCover = 0;
    let curNpcShield = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const tState = twinRef.current;
      const cut = cutawayRef.current;
      const cfg = configRef.current;

      // Smooth interpolation for explode & cutaway toggles
      const lerpK = 1 - Math.exp(-dt * 9.0);
      curExplode += (explodeRef.current - curExplode) * lerpK;
      curDoor += ((cut.enclosure ? 1 : 0) - curDoor) * lerpK;
      curPcmCover += ((cut.pcmCavity ? 1 : 0) - curPcmCover) * lerpK;
      curNpcShield += ((cut.npcCover ? 1 : 0) - curNpcShield) * lerpK;

      // Enclosure cutaway: doors swing wide / shell lifts and fades cleanly
      skid.doorLeft.rotation.y = -curDoor * 1.9;
      skid.doorRight.rotation.y = curDoor * 1.9;
      skid.enclosureShell.visible = curDoor < 0.92;
      skid.enclosureShell.position.y = curDoor * 0.45 + curExplode * 0.55;
      skid.roofHood.position.y = curExplode * 0.42;
      // Slide rear steel backplane cleanly back during exploded view so thermal stack never clips
      skid.backPanelGroup.position.z = -curExplode * 0.62;

      // Exploded-view subsystem offsets (physical CAD exploded assembly axes)
      const e = curExplode;
      supercap.bankGroup.position.set(-0.75 - e * 0.55, 0.17, -0.02 + e * 0.25);
      supercap.fuseGroup.position.set(-0.75 - e * 0.45, 1.54 + e * 0.28, 0.04 + e * 0.35);
      npc.npcGroup.position.set(0.20, 1.18, -0.14 + e * 0.42 + curPcmCover * 0.16);
      npc.filmCapGroup.position.set(0.20, 0.50 - e * 0.04, -0.02 + e * 0.52);
      busbar.root.position.set(0, e * 0.12, e * 0.62);
      thermal.pcmGroup.position.set(0.20, 1.18, -0.35 - e * 0.32);
      thermal.chopperGroup.position.set(0.20, 1.76 + e * 0.48, -0.18);
      filterXfmr.lclGroup.position.set(0.95 + e * 0.32, 0.56, -0.02 + e * 0.24);
      filterXfmr.transformerGroup.position.set(1.94 + e * 0.62, 0.0, -0.02);
      controlBay.c2000Group.position.set(0.95 + e * 0.36, 1.56 + e * 0.14, 0.14 + e * 0.42);
      controlBay.safetyGroup.position.set(0.95 + e * 0.36, 1.27 + e * 0.04, 0.16 + e * 0.42);

      // PCM Cavity cutaway slides aluminum cover up/forward to expose pin-fins & RT50 paraffin wax
      thermal.pcmCover.position.set(0, curPcmCover * 0.58, 0.082 + curPcmCover * 0.14);
      thermal.pcmCover.visible = curPcmCover < 0.85;

      // NPC cover shield cutaway
      npc.coverShield.position.set(0, curNpcShield * 0.45, curNpcShield * 0.22);
      npc.coverShield.visible = curNpcShield < 0.85;

      // Transformer shell cutaway toggle
      filterXfmr.xfmrShell.visible = !cut.transformer;

      // Couple live physics telemetry to 3D hardware
      thermal.updateThermal(
        tState.tPcm,
        tState.pcmMeltFrac,
        tState.tChopper,
        tState.chopperActive,
        cfg.fanDegraded,
        dt
      );
      controlBay.updateIndicators(
        tState.watchdogOk,
        tState.probeActive,
        tState.boostActive,
        tState.hardTrip
      );

      // Update selected bounding box highlight
      const sel = selectedRef.current;
      if (sel && partMap[sel]) {
        selBox.setFromObject(partMap[sel]);
        selHelper.visible = true;
      } else {
        selHelper.visible = false;
      }

      // Smooth camera preset transition
      if (camAnimRef.current.active) {
        const ck = 1 - Math.exp(-dt * 6.5);
        camera.position.lerp(camAnimRef.current.pos, ck);
        controls.target.lerp(camAnimRef.current.target, ck);
        if (camera.position.distanceTo(camAnimRef.current.pos) < 0.015) {
          camAnimRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      controls.dispose();
      skid.dispose();
      supercap.dispose();
      npc.dispose();
      busbar.dispose();
      thermal.dispose();
      filterXfmr.dispose();
      controlBay.dispose();
      mats.disposeAll();
      studioTex.dispose();
      slateTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />;
};
