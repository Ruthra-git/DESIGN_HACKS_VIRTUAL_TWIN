import * as THREE from 'three';
import { tagPart, type TwinMaterials } from './materials';
import { createControlFaceplateTexture, createSafetyMcuTexture } from './textures';

export interface ControlBayHandles {
  root: THREE.Group;
  c2000Group: THREE.Group;
  safetyGroup: THREE.Group;
  ledRun: THREE.Mesh;
  ledProbe: THREE.Mesh;
  ledBoost: THREE.Mesh;
  ledSafety: THREE.Mesh;
  updateIndicators: (ok: boolean, probeActive: boolean, boostActive: boolean, hardTrip: boolean) => void;
  dispose: () => void;
}

export function buildControlBay(mats: TwinMaterials): ControlBayHandles {
  const root = new THREE.Group();
  root.name = 'control_safety_bay';

  // --- TI C2000 F28379D-class Controller Rack ---
  const c2000Group = new THREE.Group();
  c2000Group.position.set(0.95, 1.56, 0.14);

  const rackChassis = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.38), mats.anodizedDark);
  c2000Group.add(rackChassis);

  const faceTex = createControlFaceplateTexture();
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.42,
    metalness: 0.18,
  });
  const faceplate = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.32), faceMat);
  faceplate.position.set(0, 0, 0.192);
  c2000Group.add(faceplate);

  // Subtle status LED beads (no halos/bloom)
  const ledGeo = new THREE.SphereGeometry(0.008, 10, 10);
  const ledRun = new THREE.Mesh(ledGeo, mats.ledOk);
  ledRun.position.set(-0.20, -0.09, 0.195);
  c2000Group.add(ledRun);

  const ledBoost = new THREE.Mesh(ledGeo, mats.ledOff);
  ledBoost.position.set(-0.12, -0.09, 0.195);
  c2000Group.add(ledBoost);

  const ledProbe = new THREE.Mesh(ledGeo, mats.ledOff);
  ledProbe.position.set(-0.04, -0.09, 0.195);
  c2000Group.add(ledProbe);

  tagPart(c2000Group, 'control_bay');
  root.add(c2000Group);

  // --- Independent Safety MCU / 5 ms Hardware Watchdog Module ---
  const safetyGroup = new THREE.Group();
  safetyGroup.position.set(0.95, 1.27, 0.16);

  const safetyBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.30), mats.anodizedDark);
  safetyGroup.add(safetyBody);

  const safeTex = createSafetyMcuTexture();
  const safeMat = new THREE.MeshStandardMaterial({
    map: safeTex,
    roughness: 0.45,
    metalness: 0.15,
  });
  const safeFace = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.20), safeMat);
  safeFace.position.set(0, 0, 0.152);
  safetyGroup.add(safeFace);

  const ledSafety = new THREE.Mesh(ledGeo, mats.ledOk);
  ledSafety.position.set(0.09, 0.055, 0.156);
  safetyGroup.add(ledSafety);

  // Adjacent DIN-rail terminal block strip for sensor conditioning
  const termStrip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.14), mats.spdBodyGrey);
  termStrip.position.set(0.16, 0, -0.02);
  safetyGroup.add(termStrip);

  tagPart(safetyGroup, 'safety_mcu');
  root.add(safetyGroup);

  const updateIndicators = (
    ok: boolean,
    probeActive: boolean,
    boostActive: boolean,
    hardTrip: boolean
  ) => {
    ledRun.material = hardTrip ? mats.ledFault : ok ? mats.ledOk : mats.ledOff;
    ledBoost.material = boostActive ? mats.ledWarn : mats.ledOff;
    ledProbe.material = probeActive ? mats.ledOk : mats.ledOff;
    ledSafety.material = hardTrip ? mats.ledFault : mats.ledOk;
  };

  return {
    root,
    c2000Group,
    safetyGroup,
    ledRun,
    ledProbe,
    ledBoost,
    ledSafety,
    updateIndicators,
    dispose: () => {
      faceTex.dispose();
      faceMat.dispose();
      safeTex.dispose();
      safeMat.dispose();
      ledGeo.dispose();
    },
  };
}
