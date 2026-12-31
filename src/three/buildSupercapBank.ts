import * as THREE from 'three';
import { tagPart, type TwinMaterials } from './materials';
import { createSkelModLabelTexture } from './textures';

export interface SupercapHandles {
  root: THREE.Group;
  bankGroup: THREE.Group;
  fuseGroup: THREE.Group;
  eolBadgeMesh: THREE.Mesh;
  updateConfig: (isLean: boolean, isEol: boolean) => void;
  dispose: () => void;
}

export function buildSupercapBank(mats: TwinMaterials): SupercapHandles {
  const root = new THREE.Group();
  root.name = 'supercap_bay';

  const bankGroup = new THREE.Group();
  bankGroup.position.set(-0.75, 0.17, -0.02);

  // Structural seismic tray & 4 vertical corner tie-rods
  const trayBase = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.80), mats.anodizedDark);
  trayBase.position.set(0, 0.02, 0);
  bankGroup.add(trayBase);

  for (const xSign of [-1, 1]) {
    for (const zSign of [-1, 1]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.18, 12), mats.stainlessSteel);
      rod.position.set(xSign * 0.39, 0.62, zSign * 0.36);
      bankGroup.add(rod);
    }
  }

  // Textures for 4 combinations
  const labelFullBol = createSkelModLabelTexture(false, false);
  const labelFullEol = createSkelModLabelTexture(false, true);
  const labelLeanBol = createSkelModLabelTexture(true, false);
  const labelLeanEol = createSkelModLabelTexture(true, true);

  const labelMat = new THREE.MeshStandardMaterial({
    map: labelFullBol,
    roughness: 0.45,
    metalness: 0.15,
  });

  // 5 series-connected SkelMod 162 V, 62 F modules (stacked cleanly)
  const moduleMeshes: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const mod = new THREE.Group();
    mod.position.set(0, 0.14 + i * 0.215, 0);

    // Main brushed aluminum extruded casing
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.175, 0.62), mats.brushedAl);
    chassis.name = 'mod_chassis';
    mod.add(chassis);

    // Ribbed side cooling fins
    for (let f = -3; f <= 3; f++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.735, 0.014, 0.56), mats.anodizedDark);
      rib.position.set(0, f * 0.022, 0);
      mod.add(rib);
    }

    // Front anodized bezel + SkelMod silkscreen label
    const frontFace = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.155, 0.018), mats.anodizedDark);
    frontFace.position.set(0, 0, 0.315);
    mod.add(frontFace);

    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.128), labelMat);
    label.position.set(-0.04, 0, 0.326);
    mod.add(label);

    // + / - M10 bolted terminals with insulated boots on right-front face
    const posBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.036, 14), mats.cableRed);
    posBoot.rotation.x = Math.PI / 2;
    posBoot.position.set(0.26, 0.038, 0.325);
    mod.add(posBoot);

    const negBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.036, 14), mats.cableBlack);
    negBoot.rotation.x = Math.PI / 2;
    negBoot.position.set(0.26, -0.038, 0.325);
    mod.add(negBoot);

    // Series inter-module copper jumper strap connecting i to i+1
    if (i < 4) {
      const jumper = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.15, 0.012), mats.brushedCopper);
      jumper.position.set(0.26 + (i % 2 === 0 ? 0.05 : -0.05), 0.11, 0.342);
      mod.add(jumper);
    }

    // Cell balancing wire harness plug (left side)
    const balPlug = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.03), mats.nomexCream);
    balPlug.position.set(-0.30, 0, 0.325);
    mod.add(balPlug);

    moduleMeshes.push(mod);
    bankGroup.add(mod);
  }

  // Vertical balance cable trunk
  const balTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.02, 10), mats.cableGrey);
  balTrunk.position.set(-0.32, 0.56, 0.33);
  bankGroup.add(balTrunk);

  // Top seismic clamp plate + EOL inspection badge
  const topClamp = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.78), mats.anodizedDark);
  topClamp.position.set(0, 1.21, 0);
  bankGroup.add(topClamp);

  const eolBadgeMat = new THREE.MeshStandardMaterial({
    color: 0x3e755a,
    roughness: 0.4,
    metalness: 0.1,
  });
  const eolBadgeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.025), eolBadgeMat);
  eolBadgeMesh.position.set(0, 1.23, 0.388);
  bankGroup.add(eolBadgeMesh);

  tagPart(bankGroup, 'supercap');
  root.add(bankGroup);

  // --- Precharge Unit (15 A / ~10 kW) + 1,000 V DC aR Fuse + DC SPD (mounted above bank) ---
  const fuseGroup = new THREE.Group();
  fuseGroup.position.set(-0.75, 1.54, 0.04);

  const backPlate = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.36, 0.025), mats.galvanizedSteel);
  backPlate.position.set(0, 0, -0.22);
  fuseGroup.add(backPlate);

  // Precharge 15 A resistor box + bypass contactor
  const prechBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.20, 0.22), mats.anodizedDark);
  prechBox.position.set(-0.24, -0.02, -0.06);
  fuseGroup.add(prechBox);
  const prechCoil = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.16), mats.ceramicWhite);
  prechCoil.position.set(-0.24, 0.11, -0.06);
  fuseGroup.add(prechCoil);

  // Bypass contactor (≥95%)
  const contactor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.16), mats.epoxyBlack);
  contactor.position.set(0.02, -0.02, -0.06);
  fuseGroup.add(contactor);
  const contactorTab = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.02), mats.spdAccentGreen);
  contactorTab.position.set(0.02, 0.04, 0.025);
  fuseGroup.add(contactorTab);

  // High-speed 1,000 V DC aR Fuse (~15 kA interrupt)
  const fuseHolder = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.06), mats.epoxyBlack);
  fuseHolder.position.set(0.22, 0, -0.10);
  fuseGroup.add(fuseHolder);
  const fuseCeramic = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.14, 0.075), mats.fuseBody);
  fuseCeramic.position.set(0.22, 0, -0.05);
  fuseGroup.add(fuseCeramic);
  for (const yS of [-0.085, 0.085]) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.015), mats.brushedCopper);
    blade.position.set(0.22, yS, -0.05);
    fuseGroup.add(blade);
  }
  const fuseStripe = new THREE.Mesh(new THREE.BoxGeometry(0.077, 0.02, 0.077), mats.spdAccentRed);
  fuseStripe.position.set(0.22, 0.02, -0.05);
  fuseGroup.add(fuseStripe);

  // IEC 61643-31 Type 1+2 DC SPD block (12.5 kA, 10/350 µs)
  for (let s = 0; s < 3; s++) {
    const spd = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.13, 0.10), mats.spdBodyGrey);
    spd.position.set(0.34 + s * 0.038, -0.01, -0.09);
    fuseGroup.add(spd);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.008), mats.spdAccentGreen);
    flag.position.set(0.34 + s * 0.038, 0.03, -0.038);
    fuseGroup.add(flag);
  }

  tagPart(fuseGroup, 'precharge_fuse');
  root.add(fuseGroup);

  const updateConfig = (isLean: boolean, isEol: boolean) => {
    labelMat.map = isLean
      ? isEol
        ? labelLeanEol
        : labelLeanBol
      : isEol
      ? labelFullEol
      : labelFullBol;
    labelMat.needsUpdate = true;

    // Physically scale module depth & chassis slightly for Lean 5-6 F bank option
    const zScale = isLean ? 0.68 : 1.0;
    const xScale = isLean ? 0.88 : 1.0;
    moduleMeshes.forEach((m) => {
      m.scale.set(xScale, 1.0, zScale);
    });
    topClamp.scale.set(xScale, 1.0, zScale);
    eolBadgeMat.color.setHex(isEol ? 0xb55346 : 0x3e755a);
  };

  return {
    root,
    bankGroup,
    fuseGroup,
    eolBadgeMesh,
    updateConfig,
    dispose: () => {
      labelFullBol.dispose();
      labelFullEol.dispose();
      labelLeanBol.dispose();
      labelLeanEol.dispose();
      labelMat.dispose();
      eolBadgeMat.dispose();
    },
  };
}
