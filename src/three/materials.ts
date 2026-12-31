import * as THREE from 'three';
import {
  createBrushedMetalTexture,
  createLouverVentTexture,
  createPerforatedGrilleTexture,
  createPowderCoatBump,
} from './textures';

export interface TwinMaterials {
  skidPowderCoat: THREE.MeshStandardMaterial;
  skidDarkFrame: THREE.MeshStandardMaterial;
  skidDoorGlass: THREE.MeshPhysicalMaterial;
  skidLouver: THREE.MeshStandardMaterial;
  enclosureGhost: THREE.MeshStandardMaterial;

  brushedAl: THREE.MeshStandardMaterial;
  anodizedDark: THREE.MeshStandardMaterial;
  brushedCopper: THREE.MeshStandardMaterial;
  brushedBrass: THREE.MeshStandardMaterial;
  stainlessSteel: THREE.MeshStandardMaterial;
  galvanizedSteel: THREE.MeshStandardMaterial;
  laminationSteel: THREE.MeshStandardMaterial;

  kaptonAmber: THREE.MeshPhysicalMaterial;
  nomexCream: THREE.MeshStandardMaterial;
  epoxyBlack: THREE.MeshStandardMaterial;
  ceramicWhite: THREE.MeshStandardMaterial;
  filmCapCan: THREE.MeshStandardMaterial;
  filmCapGrey: THREE.MeshStandardMaterial;

  cableRed: THREE.MeshStandardMaterial;
  cableBlack: THREE.MeshStandardMaterial;
  cableBlue: THREE.MeshStandardMaterial;
  cableBrown: THREE.MeshStandardMaterial;
  cableGrey: THREE.MeshStandardMaterial;
  cableGreenYellow: THREE.MeshStandardMaterial;

  chopperCage: THREE.MeshStandardMaterial;
  chopperRibbon: THREE.MeshStandardMaterial;
  pcmWax: THREE.MeshPhysicalMaterial;
  varnishCoil: THREE.MeshStandardMaterial;
  spdBodyGrey: THREE.MeshStandardMaterial;
  spdAccentRed: THREE.MeshStandardMaterial;
  spdAccentGreen: THREE.MeshStandardMaterial;
  safetyYellow: THREE.MeshStandardMaterial;
  fuseBody: THREE.MeshStandardMaterial;

  ledOk: THREE.MeshStandardMaterial;
  ledWarn: THREE.MeshStandardMaterial;
  ledFault: THREE.MeshStandardMaterial;
  ledOff: THREE.MeshStandardMaterial;

  disposeAll: () => void;
}

export function createTwinMaterials(): TwinMaterials {
  const powderBump = createPowderCoatBump();
  const alTex = createBrushedMetalTexture('#C8CFCB', 11, 0.08);
  const cuTex = createBrushedMetalTexture('#B86D45', 22, 0.11);
  const ssTex = createBrushedMetalTexture('#9CA3A0', 33, 0.07);
  const louverTex = createLouverVentTexture();
  const perfTex = createPerforatedGrilleTexture();

  const textures = [powderBump, alTex, cuTex, ssTex, louverTex, perfTex];

  const mats: TwinMaterials = {
    skidPowderCoat: new THREE.MeshStandardMaterial({
      color: 0x6f7c77,
      roughness: 0.56,
      metalness: 0.18,
      bumpMap: powderBump,
      bumpScale: 0.0025,
    }),
    skidDarkFrame: new THREE.MeshStandardMaterial({
      color: 0x2a322f,
      roughness: 0.52,
      metalness: 0.48,
      bumpMap: powderBump,
      bumpScale: 0.002,
    }),
    skidDoorGlass: new THREE.MeshPhysicalMaterial({
      color: 0xd8e2de,
      roughness: 0.08,
      metalness: 0.0,
      transmission: 0.72,
      transparent: true,
      opacity: 0.35,
      ior: 1.5,
      thickness: 0.01,
    }),
    skidLouver: new THREE.MeshStandardMaterial({
      map: louverTex,
      roughness: 0.58,
      metalness: 0.25,
    }),
    enclosureGhost: new THREE.MeshStandardMaterial({
      color: 0x6f7c77,
      roughness: 0.6,
      metalness: 0.15,
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
    }),
    brushedAl: new THREE.MeshStandardMaterial({
      map: alTex,
      roughness: 0.32,
      metalness: 0.86,
    }),
    anodizedDark: new THREE.MeshStandardMaterial({
      color: 0x2c3431,
      roughness: 0.38,
      metalness: 0.78,
    }),
    brushedCopper: new THREE.MeshStandardMaterial({
      map: cuTex,
      color: 0xd28558,
      roughness: 0.26,
      metalness: 0.92,
    }),
    brushedBrass: new THREE.MeshStandardMaterial({
      color: 0xb99a54,
      roughness: 0.32,
      metalness: 0.88,
    }),
    stainlessSteel: new THREE.MeshStandardMaterial({
      map: ssTex,
      roughness: 0.34,
      metalness: 0.88,
    }),
    galvanizedSteel: new THREE.MeshStandardMaterial({
      color: 0x8a928e,
      roughness: 0.48,
      metalness: 0.65,
    }),
    laminationSteel: new THREE.MeshStandardMaterial({
      color: 0x454b49,
      roughness: 0.55,
      metalness: 0.72,
    }),
    kaptonAmber: new THREE.MeshPhysicalMaterial({
      color: 0xc97b1e,
      roughness: 0.25,
      metalness: 0.05,
      clearcoat: 0.4,
      transparent: true,
      opacity: 0.92,
    }),
    nomexCream: new THREE.MeshStandardMaterial({
      color: 0xdcd6c6,
      roughness: 0.78,
      metalness: 0.0,
    }),
    epoxyBlack: new THREE.MeshStandardMaterial({
      color: 0x222625,
      roughness: 0.68,
      metalness: 0.06,
    }),
    ceramicWhite: new THREE.MeshStandardMaterial({
      color: 0xe2e0d8,
      roughness: 0.32,
      metalness: 0.04,
    }),
    filmCapCan: new THREE.MeshStandardMaterial({
      color: 0x3b4d56,
      roughness: 0.36,
      metalness: 0.28,
    }),
    filmCapGrey: new THREE.MeshStandardMaterial({
      color: 0x566064,
      roughness: 0.42,
      metalness: 0.22,
    }),
    cableRed: new THREE.MeshStandardMaterial({
      color: 0x993e36,
      roughness: 0.72,
      metalness: 0.05,
    }),
    cableBlack: new THREE.MeshStandardMaterial({
      color: 0x232625,
      roughness: 0.74,
      metalness: 0.05,
    }),
    cableBlue: new THREE.MeshStandardMaterial({
      color: 0x365b75,
      roughness: 0.72,
      metalness: 0.05,
    }),
    cableBrown: new THREE.MeshStandardMaterial({
      color: 0x5e4132,
      roughness: 0.72,
      metalness: 0.05,
    }),
    cableGrey: new THREE.MeshStandardMaterial({
      color: 0x5e6663,
      roughness: 0.72,
      metalness: 0.05,
    }),
    cableGreenYellow: new THREE.MeshStandardMaterial({
      color: 0x5e7d41,
      roughness: 0.72,
      metalness: 0.05,
    }),
    chopperCage: new THREE.MeshStandardMaterial({
      map: perfTex,
      roughness: 0.48,
      metalness: 0.62,
      side: THREE.DoubleSide,
    }),
    chopperRibbon: new THREE.MeshStandardMaterial({
      color: 0x545655,
      roughness: 0.58,
      metalness: 0.75,
      emissive: 0x3a1204,
      emissiveIntensity: 0.0,
    }),
    pcmWax: new THREE.MeshPhysicalMaterial({
      color: 0xe3dfd0,
      roughness: 0.35,
      metalness: 0.0,
      transparent: true,
      opacity: 0.88,
      clearcoat: 0.2,
    }),
    varnishCoil: new THREE.MeshStandardMaterial({
      color: 0x9b542f,
      roughness: 0.30,
      metalness: 0.62,
    }),
    spdBodyGrey: new THREE.MeshStandardMaterial({
      color: 0xaab0ad,
      roughness: 0.62,
      metalness: 0.05,
    }),
    spdAccentRed: new THREE.MeshStandardMaterial({
      color: 0xa6463b,
      roughness: 0.48,
      metalness: 0.05,
    }),
    spdAccentGreen: new THREE.MeshStandardMaterial({
      color: 0x3e755a,
      roughness: 0.48,
      metalness: 0.05,
    }),
    safetyYellow: new THREE.MeshStandardMaterial({
      color: 0xc2983b,
      roughness: 0.45,
      metalness: 0.12,
    }),
    fuseBody: new THREE.MeshStandardMaterial({
      color: 0xe6e3dc,
      roughness: 0.42,
      metalness: 0.05,
    }),
    ledOk: new THREE.MeshStandardMaterial({
      color: 0x5ba37f,
      emissive: 0x2a6648,
      emissiveIntensity: 0.55,
      roughness: 0.3,
    }),
    ledWarn: new THREE.MeshStandardMaterial({
      color: 0xd19f47,
      emissive: 0x6b4d14,
      emissiveIntensity: 0.6,
      roughness: 0.3,
    }),
    ledFault: new THREE.MeshStandardMaterial({
      color: 0xc45649,
      emissive: 0x6e2018,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    }),
    ledOff: new THREE.MeshStandardMaterial({
      color: 0x36423d,
      roughness: 0.45,
    }),
    disposeAll: () => {
      textures.forEach((t) => t.dispose());
      Object.values(mats).forEach((v) => {
        if (v instanceof THREE.Material) v.dispose();
      });
    },
  };

  return mats;
}

export function tagPart(obj: THREE.Object3D, partId: string): void {
  obj.traverse((child) => {
    child.userData.partId = partId;
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}
