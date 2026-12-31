import * as THREE from 'three';
import { tagPart, type TwinMaterials } from './materials';

export interface FilterTransformerHandles {
  root: THREE.Group;
  lclGroup: THREE.Group;
  transformerGroup: THREE.Group;
  xfmrShell: THREE.Mesh;
  updateConfig: (isSic: boolean) => void;
  dispose: () => void;
}

export function buildProtectionFilter(mats: TwinMaterials): FilterTransformerHandles {
  const root = new THREE.Group();
  root.name = 'filter_xfmr_bay';

  // --- Lower Right Bay: LCL Filter Inductors, AC Filter Caps & Type 1+2 AC SPDs ---
  const lclGroup = new THREE.Group();
  lclGroup.position.set(0.95, 0.56, -0.02);

  // 3-phase laminated iron-core inductor bank (scales cleanly when SiC 15 kHz toggled!)
  const inductorBank = new THREE.Group();
  inductorBank.position.set(0, -0.18, -0.12);
  const coreBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.04, 0.34), mats.anodizedDark);
  coreBase.position.set(0, -0.14, 0);
  inductorBank.add(coreBase);

  for (let p = 0; p < 3; p++) {
    const px = -0.17 + p * 0.17;
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.18), mats.laminationSteel);
    core.position.set(px, 0, 0);
    inductorBank.add(core);
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.15, 18), mats.varnishCoil);
    coil.position.set(px, 0, 0.005);
    inductorBank.add(coil);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.126, 0.036, 0.19), mats.laminationSteel);
    topBar.position.set(px, 0.125, 0);
    inductorBank.add(topBar);
  }
  lclGroup.add(inductorBank);

  // Grid-side LCL choke (smaller upper tier)
  const gridChoke = new THREE.Group();
  gridChoke.position.set(-0.08, 0.16, -0.16);
  for (let p = 0; p < 3; p++) {
    const px = -0.12 + p * 0.12;
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.14, 0.13), mats.laminationSteel);
    c.position.set(px, 0, 0);
    gridChoke.add(c);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.095, 16), mats.varnishCoil);
    w.position.set(px, 0, 0);
    gridChoke.add(w);
  }
  lclGroup.add(gridChoke);

  // AC Filter Capacitor Cans (delta/wye polypropylene cylinders)
  for (let c = 0; c < 3; c++) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.17, 16), mats.brushedAl);
    cap.position.set(-0.16 + c * 0.10, 0.14, 0.14);
    lclGroup.add(cap);
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.015, 16), mats.epoxyBlack);
    capTop.position.set(-0.16 + c * 0.10, 0.228, 0.14);
    lclGroup.add(capTop);
  }

  // DIN Rail + IEC 61643-11/12 Type 1+2 AC SPD Blocks (4-pole 3P+N)
  const dinRail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.02), mats.stainlessSteel);
  dinRail.position.set(0.18, 0.20, 0.14);
  lclGroup.add(dinRail);
  for (let s = 0; s < 4; s++) {
    const spd = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.14, 0.10), mats.spdBodyGrey);
    spd.position.set(0.115 + s * 0.042, 0.20, 0.18);
    lclGroup.add(spd);
    const windowFlag = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.008), mats.spdAccentGreen);
    windowFlag.position.set(0.115 + s * 0.042, 0.24, 0.232);
    lclGroup.add(windowFlag);
  }

  tagPart(lclGroup, 'lcl_spd');
  root.add(lclGroup);

  // --- Braided Power Harnesses connecting NPC -> LCL -> Transformer PCC ---
  const makeCable = (pts: THREE.Vector3[], radius: number, mat: THREE.Material) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 24, radius, 10, false);
    return new THREE.Mesh(geo, mat);
  };

  const harnessGroup = new THREE.Group();
  const phaseMats = [mats.cableBrown, mats.cableBlack, mats.cableGrey];
  phaseMats.forEach((mat, i) => {
    const off = (i - 1) * 0.045;
    // NPC AC phase tabs down and over to LCL inductors
    harnessGroup.add(
      makeCable(
        [
          new THREE.Vector3(-0.03 + i * 0.23, 0.94, -0.14),
          new THREE.Vector3(0.16 + i * 0.16, 0.80, 0.22 + off * 0.4),
          new THREE.Vector3(0.78 + i * 0.17, 0.50, 0.06 + off * 0.4),
        ],
        0.015,
        mat
      )
    );
    // LCL out through cable bridge across to Dyn11 Isolation Transformer LV terminals
    harnessGroup.add(
      makeCable(
        [
          new THREE.Vector3(1.12, 0.42 + off * 0.5, -0.05 + off),
          new THREE.Vector3(1.38, 0.62, -0.08 + off),
          new THREE.Vector3(1.56, 1.06, -0.12 + off * 1.8),
        ],
        0.014,
        mat
      )
    );
  });

  // Heavy DC braided cables from supercap bank top to fuse/precharge block
  harnessGroup.add(
    makeCable(
      [
        new THREE.Vector3(-0.49, 1.24, 0.30),
        new THREE.Vector3(-0.49, 1.38, 0.24),
        new THREE.Vector3(-0.53, 1.48, 0.02),
      ],
      0.017,
      mats.cableRed
    )
  );
  harnessGroup.add(
    makeCable(
      [
        new THREE.Vector3(-0.49, 0.35, 0.30),
        new THREE.Vector3(-0.34, 0.42, 0.28),
        new THREE.Vector3(-0.34, 1.34, 0.06),
        new THREE.Vector3(-0.46, 1.38, -0.04),
      ],
      0.017,
      mats.cableBlack
    )
  );
  // Protective earth green/yellow bonding strap
  harnessGroup.add(
    makeCable(
      [
        new THREE.Vector3(1.16, 0.22, 0.22),
        new THREE.Vector3(1.42, 0.16, 0.22),
        new THREE.Vector3(1.66, 0.16, 0.20),
      ],
      0.011,
      mats.cableGreenYellow
    )
  );
  tagPart(harnessGroup, 'lcl_spd');
  root.add(harnessGroup);

  // --- Adjacent Reference Bay: 500 kVA Dyn11 Isolation Transformer (415/415 V, Z=4-5%, K>=4) ---
  const transformerGroup = new THREE.Group();
  transformerGroup.position.set(1.94, 0.0, -0.02);

  // Concrete / steel reference pad plinth
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 0.92), mats.skidDarkFrame);
  pad.position.set(0, 0.06, 0);
  transformerGroup.add(pad);

  // Bridge tray linking skid to transformer pad
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.022, 0.36), mats.galvanizedSteel);
  bridge.position.set(-0.56, 0.42, -0.08);
  transformerGroup.add(bridge);

  // Core bottom/top yokes (grain-oriented silicon steel)
  const yokeB = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.11, 0.26), mats.laminationSteel);
  yokeB.position.set(0, 0.21, 0);
  transformerGroup.add(yokeB);
  const yokeT = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.11, 0.26), mats.laminationSteel);
  yokeT.position.set(0, 0.89, 0);
  transformerGroup.add(yokeT);

  // 3 Dyn11 wound limbs (varnished copper HV/LV dry-type cast coils)
  for (let i = 0; i < 3; i++) {
    const cx = -0.21 + i * 0.21;
    const limb = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.62, 0.18), mats.laminationSteel);
    limb.position.set(cx, 0.55, 0);
    transformerGroup.add(limb);

    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.52, 24), mats.varnishCoil);
    coil.position.set(cx, 0.55, 0);
    transformerGroup.add(coil);

    // Porcelain / polymer LV & HV stand-off bushings on top yoke
    const bush = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 0.16, 16), mats.ceramicWhite);
    bush.position.set(cx, 1.03, -0.06);
    transformerGroup.add(bush);
    const lug = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.06, 0.012), mats.brushedCopper);
    lug.position.set(cx, 1.13, -0.06);
    transformerGroup.add(lug);
  }

  // Corrugated steel outer dry-type housing (ghosted/cutaway toggleable)
  const shellMat = mats.skidPowderCoat.clone();
  shellMat.transparent = true;
  shellMat.opacity = 0.26;
  shellMat.depthWrite = false;
  const xfmrShell = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.08, 0.72), shellMat);
  xfmrShell.position.set(0, 0.66, 0);
  transformerGroup.add(xfmrShell);

  tagPart(transformerGroup, 'transformer');
  root.add(transformerGroup);

  const updateConfig = (isSic: boolean) => {
    // 15 kHz SiC shrinks LCL inductors (~33% smaller core volume per proposal Table 2)
    const s = isSic ? 0.80 : 1.0;
    inductorBank.scale.set(s, s, s);
    gridChoke.scale.set(s, s, s);
  };

  return {
    root,
    lclGroup,
    transformerGroup,
    xfmrShell,
    updateConfig,
    dispose: () => {
      shellMat.dispose();
    },
  };
}
