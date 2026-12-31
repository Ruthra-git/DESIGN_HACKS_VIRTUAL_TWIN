import * as THREE from 'three';
import { tagPart, type TwinMaterials } from './materials';
import { createGateDriverPcbTexture, createModuleLabelTexture } from './textures';

export interface NpcHandles {
  root: THREE.Group;
  npcGroup: THREE.Group;
  filmCapGroup: THREE.Group;
  coverShield: THREE.Group;
  updateConfig: (isSic: boolean) => void;
  dispose: () => void;
}

export function buildNpcPowerStage(mats: TwinMaterials): NpcHandles {
  const root = new THREE.Group();
  root.name = 'npc_stage_bay';

  const npcGroup = new THREE.Group();
  npcGroup.position.set(0.20, 1.18, -0.14);

  const igbtTex = createModuleLabelTexture(false);
  const sicTex = createModuleLabelTexture(true);
  const gdTex = createGateDriverPcbTexture();

  const labelMat = new THREE.MeshStandardMaterial({
    map: igbtTex,
    roughness: 0.5,
    metalness: 0.12,
  });
  const gdMat = new THREE.MeshStandardMaterial({
    map: gdTex,
    roughness: 0.52,
    metalness: 0.15,
  });

  // Mounting sub-frame backing rail
  const backPlate = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.62, 0.02), mats.brushedAl);
  backPlate.position.set(0, 0, -0.09);
  npcGroup.add(backPlate);

  // Three Phase Legs (U, V, W)
  const legXs = [-0.23, 0, 0.23];
  legXs.forEach((lx, idx) => {
    const leg = new THREE.Group();
    leg.position.set(lx, 0, 0);

    // Copper baseplate bolted to cold plate
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.42, 0.014), mats.brushedCopper);
    basePlate.position.set(0, 0, -0.073);
    leg.add(basePlate);

    // Matte black epoxy 1,200 V / 900 A 3L-NPC module housing
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.38, 0.056), mats.epoxyBlack);
    body.position.set(0, 0, -0.038);
    leg.add(body);

    // Silkscreen module top decal
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.145, 0.19), labelMat);
    face.position.set(0, 0.06, -0.008);
    leg.add(face);

    // Clamping diode sub-pack (lower half)
    const diodePack = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.044), mats.anodizedDark);
    diodePack.position.set(0, -0.10, -0.008);
    leg.add(diodePack);

    // Copper AC phase output terminal tab extending down/forward
    const acTab = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.095, 0.012), mats.brushedCopper);
    acTab.position.set(0, -0.22, -0.002);
    leg.add(acTab);
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.022, 6), mats.stainlessSteel);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(0, -0.23, 0.006);
    leg.add(bolt);

    // Phase ring indicator (matte muted brown / black / grey IEC)
    const phaseMat = idx === 0 ? mats.cableBrown : idx === 1 ? mats.cableBlack : mats.cableGrey;
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.018, 0.02), phaseMat);
    collar.position.set(0, -0.19, 0.004);
    leg.add(collar);

    // Isolated Gate-Driver PCB sitting on standoffs in front of module
    const gdPcb = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.135, 0.012), gdMat);
    gdPcb.position.set(0, 0.08, 0.026);
    leg.add(gdPcb);

    // Tiny pulse transformers on GD PCB
    for (const tx of [-0.042, 0.042]) {
      const xfmr = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.026, 0.02), mats.safetyYellow);
      xfmr.position.set(tx, 0.11, 0.04);
      leg.add(xfmr);
    }

    // DC+ / N / DC- terminal studs along top edge for laminated busbar landing
    for (const [dx, mat] of [
      [-0.048, mats.brushedCopper],
      [0.0, mats.brushedAl],
      [0.048, mats.brushedCopper],
    ] as const) {
      const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.036, 10), mat);
      stud.rotation.x = Math.PI / 2;
      stud.position.set(dx, 0.17, 0.01);
      leg.add(stud);
    }

    // Fiber / twisted-pair control header to C2000 rack
    const hdr = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.025, 0.025), mats.nomexCream);
    hdr.position.set(0.052, 0.03, 0.038);
    leg.add(hdr);

    npcGroup.add(leg);
  });

  // Protective clear polycarbonate / perforated finger-safe shroud (toggleable cutaway)
  const coverShield = new THREE.Group();
  const shieldFrame = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.56, 0.016), mats.skidDoorGlass);
  shieldFrame.position.set(0, 0.02, 0.088);
  coverShield.add(shieldFrame);
  for (const xS of [-0.365, 0.365]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.58, 0.028), mats.anodizedDark);
    rail.position.set(xS, 0.02, 0.088);
    coverShield.add(rail);
  }
  npcGroup.add(coverShield);

  tagPart(npcGroup, 'npc');
  root.add(npcGroup);

  // --- Split DC-Link Film Capacitors (2 × 5 mF = 2.5 mF series midpoint) ---
  const filmCapGroup = new THREE.Group();
  filmCapGroup.position.set(0.20, 0.50, -0.02);

  const capRack = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.026, 0.44), mats.galvanizedSteel);
  capRack.position.set(0, -0.17, 0);
  filmCapGroup.add(capRack);

  // Two banks: upper C1 (+DC to N) and lower C2 (N to -DC), 4 cans per half-bus = 8 cylindrical MKP cans
  for (let row = 0; row < 2; row++) {
    const bankZ = row === 0 ? -0.095 : 0.095;
    for (let col = 0; col < 4; col++) {
      const cx = -0.255 + col * 0.17;
      const can = new THREE.Mesh(
        new THREE.CylinderGeometry(0.056, 0.056, 0.28, 22),
        row === 0 ? mats.filmCapCan : mats.filmCapGrey
      );
      can.position.set(cx, -0.02, bankZ);
      filmCapGroup.add(can);

      // Molded insulating lid + metallic crimp ring
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.014, 22), mats.brushedAl);
      ring.position.set(cx, 0.122, bankZ);
      filmCapGroup.add(ring);

      // M8 threaded studs on top
      for (const sx of [-0.022, 0.022]) {
        const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.032, 10), mats.brushedBrass);
        stud.position.set(cx + sx, 0.145, bankZ);
        filmCapGroup.add(stud);
      }
    }
  }

  // Front label strip indicating "2 x 5 mF SPLIT DC-LINK · N MIDPOINT"
  const capBand = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.036, 0.012), mats.anodizedDark);
  capBand.position.set(0, -0.14, 0.22);
  filmCapGroup.add(capBand);

  // Neutral midpoint copper collector bar across center
  const nBar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.012, 0.044), mats.brushedAl);
  nBar.position.set(0, 0.155, 0);
  filmCapGroup.add(nBar);

  tagPart(filmCapGroup, 'film_caps');
  root.add(filmCapGroup);

  const updateConfig = (isSic: boolean) => {
    labelMat.map = isSic ? sicTex : igbtTex;
    labelMat.needsUpdate = true;
  };

  return {
    root,
    npcGroup,
    filmCapGroup,
    coverShield,
    updateConfig,
    dispose: () => {
      igbtTex.dispose();
      sicTex.dispose();
      gdTex.dispose();
      labelMat.dispose();
      gdMat.dispose();
    },
  };
}
