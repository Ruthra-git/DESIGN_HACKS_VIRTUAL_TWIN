import * as THREE from 'three';
import { tagPart, type TwinMaterials } from './materials';
import { createWarningSignTexture } from './textures';

export interface SkidHandles {
  root: THREE.Group;
  enclosureShell: THREE.Group;
  doorLeft: THREE.Group;
  doorRight: THREE.Group;
  roofHood: THREE.Group;
  backPanelGroup: THREE.Group;
  dispose: () => void;
}

export function buildSkidFrame(mats: TwinMaterials): SkidHandles {
  const root = new THREE.Group();
  root.name = 'skid_frame';

  const W = 2.60;
  const D = 1.24;
  const BASE_H = 0.16;
  const BODY_H = 1.84;

  // --- Structural Steel Base Skid (stays visible in cutaway) ---
  const baseGroup = new THREE.Group();
  const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(W + 0.08, 0.04, D + 0.08), mats.skidDarkFrame);
  baseSlab.position.set(0, BASE_H - 0.02, 0);
  baseGroup.add(baseSlab);

  // Two longitudinal I-beam rails + forklift pockets
  for (const zSign of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(W + 0.10, BASE_H - 0.04, 0.10), mats.skidDarkFrame);
    rail.position.set(0, (BASE_H - 0.04) * 0.5, zSign * (D * 0.5 - 0.05));
    baseGroup.add(rail);
  }
  for (const xPos of [-1.22, -0.58, 0.58, 1.22]) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.08, BASE_H - 0.04, D - 0.16), mats.skidDarkFrame);
    cross.position.set(xPos, (BASE_H - 0.04) * 0.5, 0);
    baseGroup.add(cross);
  }
  // Forklift pocket collars
  for (const xPos of [-0.46, 0.46]) {
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.10, D + 0.04), mats.anodizedDark);
    pocket.position.set(xPos, 0.06, 0);
    baseGroup.add(pocket);
  }
  // Corner lifting lugs
  for (const xSign of [-1, 1]) {
    for (const zSign of [-1, 1]) {
      const lug = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.025), mats.anodizedDark);
      lug.position.set(xSign * (W * 0.5 - 0.05), BASE_H + BODY_H + 0.055, zSign * (D * 0.5 - 0.08));
      baseGroup.add(lug);
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 14), mats.brushedAl);
      hole.rotation.x = Math.PI / 2;
      hole.position.copy(lug.position);
      baseGroup.add(hole);
    }
  }

  // Internal bay divider walls (open-frame vertical gussets so bays read clearly)
  for (const xDiv of [-0.22, 0.64]) {
    const postF = new THREE.Mesh(new THREE.BoxGeometry(0.028, BODY_H - 0.04, 0.04), mats.skidDarkFrame);
    postF.position.set(xDiv, BASE_H + BODY_H * 0.5 - 0.02, D * 0.5 - 0.06);
    baseGroup.add(postF);

    const postR = new THREE.Mesh(new THREE.BoxGeometry(0.028, BODY_H - 0.04, 0.04), mats.skidDarkFrame);
    postR.position.set(xDiv, BASE_H + BODY_H * 0.5 - 0.02, -D * 0.5 + 0.06);
    baseGroup.add(postR);

    const lowerPartition = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.90, D - 0.22), mats.galvanizedSteel);
    lowerPartition.position.set(xDiv, BASE_H + 0.45, -0.02);
    baseGroup.add(lowerPartition);
  }

  // Internal equipment floor deck plate & shelf
  const rightShelf = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.022, 0.98), mats.galvanizedSteel);
  rightShelf.position.set(0.95, 1.12, -0.02);
  baseGroup.add(rightShelf);

  // Rear structural frame posts (4 corners)
  for (const xSign of [-1, 1]) {
    for (const zSign of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.055, BODY_H, 0.055), mats.skidDarkFrame);
      col.position.set(xSign * (W * 0.5 - 0.028), BASE_H + BODY_H * 0.5, zSign * (D * 0.5 - 0.028));
      baseGroup.add(col);
    }
  }
  // Top perimeter frame rails
  for (const zSign of [-1, 1]) {
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(W, 0.055, 0.055), mats.skidDarkFrame);
    railTop.position.set(0, BASE_H + BODY_H - 0.027, zSign * (D * 0.5 - 0.028));
    baseGroup.add(railTop);
  }
  for (const xSign of [-1, 1]) {
    const railSide = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, D), mats.skidDarkFrame);
    railSide.position.set(xSign * (W * 0.5 - 0.028), BASE_H + BODY_H - 0.027, 0);
    baseGroup.add(railSide);
  }

  // Rear solid steel back panel (moves cleanly behind during exploded view)
  const backPanelGroup = new THREE.Group();
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(W - 0.06, BODY_H - 0.06, 0.028), mats.skidPowderCoat);
  backPanel.position.set(0, BASE_H + BODY_H * 0.5, -D * 0.5 + 0.02);
  backPanelGroup.add(backPanel);

  // Rear exhaust louvers aligned behind PCM cold plate & chopper
  for (const xVent of [-0.08, 0.42]) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.02), mats.skidLouver);
    vent.position.set(xVent, 1.18, -D * 0.5 - 0.004);
    backPanelGroup.add(vent);
  }
  baseGroup.add(backPanelGroup);

  // Anti-condensation heater strip mounted along inner bottom rail
  const heater = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.055), mats.anodizedDark);
  heater.position.set(-0.72, BASE_H + 0.04, 0.42);
  baseGroup.add(heater);

  // Cable gland plate (bottom right)
  const glandPlate = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.03, 0.24), mats.brushedBrass);
  glandPlate.position.set(0.95, BASE_H + 0.015, 0.36);
  baseGroup.add(glandPlate);
  for (let i = 0; i < 4; i++) {
    const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.065, 12), mats.anodizedDark);
    gland.position.set(0.80 + i * 0.10, BASE_H + 0.032, 0.36);
    baseGroup.add(gland);
  }

  root.add(baseGroup);

  // --- Removable / Cutaway IP66 Enclosure Shell ---
  const enclosureShell = new THREE.Group();
  enclosureShell.name = 'enclosure_shell';

  // Left & Right side walls with IP66 louvers
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.028, BODY_H - 0.08, D - 0.09), mats.skidPowderCoat);
  leftWall.position.set(-W * 0.5 + 0.018, BASE_H + BODY_H * 0.5, 0);
  enclosureShell.add(leftWall);

  const leftLouver = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.54, 0.62), mats.skidLouver);
  leftLouver.position.set(-W * 0.5 - 0.002, 0.92, 0);
  enclosureShell.add(leftLouver);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.028, BODY_H - 0.08, D - 0.09), mats.skidPowderCoat);
  rightWall.position.set(W * 0.5 - 0.018, BASE_H + BODY_H * 0.5, 0);
  enclosureShell.add(rightWall);

  const rightLouver = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.42, 0.56), mats.skidLouver);
  rightLouver.position.set(W * 0.5 + 0.002, 0.72, 0);
  enclosureShell.add(rightLouver);

  // Sloped IP66 Roof Drip Hood
  const roofHood = new THREE.Group();
  const roofPlate = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, 0.045, D + 0.22), mats.skidPowderCoat);
  roofPlate.position.set(0, BASE_H + BODY_H + 0.025, 0.03);
  roofPlate.rotation.x = 0.028;
  roofHood.add(roofPlate);
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(W + 0.17, 0.06, 0.03), mats.skidDarkFrame);
  roofTrim.position.set(0, BASE_H + BODY_H + 0.008, D * 0.5 + 0.13);
  roofHood.add(roofTrim);
  enclosureShell.add(roofHood);

  // Warning & Rating Nameplate texture
  const warningTex = createWarningSignTexture();
  const warningMat = new THREE.MeshStandardMaterial({
    map: warningTex,
    roughness: 0.42,
    metalness: 0.1,
  });

  // Hinged Twin Front Doors
  const doorLeft = new THREE.Group();
  doorLeft.position.set(-W * 0.5 + 0.035, BASE_H + 0.035, D * 0.5 - 0.012);
  const dlPanel = new THREE.Mesh(new THREE.BoxGeometry(1.24, BODY_H - 0.08, 0.028), mats.skidPowderCoat);
  dlPanel.position.set(0.62, (BODY_H - 0.08) * 0.5, 0);
  doorLeft.add(dlPanel);
  // Compression latches
  for (const yL of [0.46, 0.90, 1.38]) {
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.095, 0.038), mats.anodizedDark);
    latch.position.set(1.18, yL, 0.015);
    doorLeft.add(latch);
  }
  const dlLouver = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 0.018), mats.skidLouver);
  dlLouver.position.set(0.62, 0.52, 0.016);
  doorLeft.add(dlLouver);
  const warningSign = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.23), warningMat);
  warningSign.position.set(0.62, 1.36, 0.016);
  doorLeft.add(warningSign);
  enclosureShell.add(doorLeft);

  const doorRight = new THREE.Group();
  doorRight.position.set(W * 0.5 - 0.035, BASE_H + 0.035, D * 0.5 - 0.012);
  // Right door constructed with cutout framing around the glass inspection window
  const drLeft = new THREE.Mesh(new THREE.BoxGeometry(0.48, BODY_H - 0.08, 0.028), mats.skidPowderCoat);
  drLeft.position.set(-1.00, (BODY_H - 0.08) * 0.5, 0);
  doorRight.add(drLeft);
  const drRight = new THREE.Mesh(new THREE.BoxGeometry(0.14, BODY_H - 0.08, 0.028), mats.skidPowderCoat);
  drRight.position.set(-0.07, (BODY_H - 0.08) * 0.5, 0);
  doorRight.add(drRight);
  const drBot = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.98, 0.028), mats.skidPowderCoat);
  drBot.position.set(-0.45, 0.49, 0);
  doorRight.add(drBot);
  const drTop = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.028), mats.skidPowderCoat);
  drTop.position.set(-0.45, BODY_H - 0.17, 0);
  doorRight.add(drTop);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.58, 0.012), mats.skidDoorGlass);
  glass.position.set(-0.45, 1.27, 0);
  doorRight.add(glass);
  // Swing handle latch
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.14, 0.042), mats.anodizedDark);
  handle.position.set(-1.18, 0.90, 0.018);
  doorRight.add(handle);
  enclosureShell.add(doorRight);

  root.add(enclosureShell);
  tagPart(root, 'skid');

  return {
    root,
    enclosureShell,
    doorLeft,
    doorRight,
    roofHood,
    backPanelGroup,
    dispose: () => {
      warningTex.dispose();
      warningMat.dispose();
    },
  };
}
