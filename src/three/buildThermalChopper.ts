import * as THREE from 'three';
import { tagPart, type TwinMaterials } from './materials';

export interface ThermalHandles {
  root: THREE.Group;
  pcmGroup: THREE.Group;
  pcmCover: THREE.Mesh;
  pcmWaxMesh: THREE.Mesh;
  chopperGroup: THREE.Group;
  chopperRibbons: THREE.Mesh[];
  fanRotors: THREE.Group[];
  updateThermal: (tPcm: number, pcmMeltFrac: number, tChopper: number, chopperActive: boolean, fanDegraded: boolean, dt: number) => void;
  dispose: () => void;
}

export function buildThermalChopper(mats: TwinMaterials): ThermalHandles {
  const root = new THREE.Group();
  root.name = 'thermal_chopper_bay';

  // --- Pin-Fin Cold Plate + 6.0 kg Sealed RT50 PCM Cavity (directly behind 3L-NPC) ---
  const pcmGroup = new THREE.Group();
  pcmGroup.position.set(0.20, 1.18, -0.35);

  // Heavy machined aluminum cold-plate frame
  const casingBack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.68, 0.025), mats.anodizedDark);
  casingBack.position.set(0, 0, -0.08);
  pcmGroup.add(casingBack);

  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.68, 0.17), mats.brushedAl);
  sideL.position.set(-0.366, 0, -0.005);
  pcmGroup.add(sideL);
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.68, 0.17), mats.brushedAl);
  sideR.position.set(0.366, 0, -0.005);
  pcmGroup.add(sideR);
  const wallT = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.028, 0.17), mats.brushedAl);
  wallT.position.set(0, 0.326, -0.005);
  pcmGroup.add(wallT);
  const wallB = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.028, 0.17), mats.brushedAl);
  wallB.position.set(0, -0.326, -0.005);
  pcmGroup.add(wallB);

  // Hermetically sealed pin-fin array inside cavity (clearly visible when PCM cutaway is ON)
  const pinGeo = new THREE.CylinderGeometry(0.011, 0.012, 0.13, 8);
  pinGeo.rotateX(Math.PI / 2);
  const pinCountX = 11;
  const pinCountY = 9;
  const pins = new THREE.InstancedMesh(pinGeo, mats.brushedAl, pinCountX * pinCountY);
  const dummy = new THREE.Object3D();
  let pIdx = 0;
  for (let ix = 0; ix < pinCountX; ix++) {
    for (let iy = 0; iy < pinCountY; iy++) {
      dummy.position.set(
        -0.30 + ix * 0.06,
        -0.25 + iy * 0.0625,
        -0.01
      );
      dummy.updateMatrix();
      pins.setMatrixAt(pIdx++, dummy.matrix);
    }
  }
  pins.instanceMatrix.needsUpdate = true;
  pcmGroup.add(pins);

  // 6.0 kg Paraffin RT50 PCM wax block (shifts cream-white solid -> warm translucent amber liquid!)
  const waxMat = mats.pcmWax.clone();
  const pcmWaxMesh = new THREE.Mesh(new THREE.BoxGeometry(0.695, 0.615, 0.115), waxMat);
  pcmWaxMesh.position.set(0, 0, -0.008);
  pcmGroup.add(pcmWaxMesh);

  // Front bolted aluminum seal plate (slides open / fades on cutaway.pcmCavity)
  const coverMat = mats.brushedAl.clone();
  const pcmCover = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.66, 0.018), coverMat);
  pcmCover.position.set(0, 0, 0.082);
  pcmGroup.add(pcmCover);

  // Secondary rear extruded finned heatsink (15 fins across bay)
  for (let f = 0; f < 16; f++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.64, 0.085), mats.anodizedDark);
    fin.position.set(-0.34 + f * 0.0453, 0, -0.13);
    pcmGroup.add(fin);
  }

  // 3× Rear Axial Forced-Air Cooling Fans
  const fanRotors: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const fx = -0.22 + i * 0.22;
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.045, 22), mats.epoxyBlack);
    housing.rotation.x = Math.PI / 2;
    housing.position.set(fx, -0.10, -0.19);
    pcmGroup.add(housing);

    const rotor = new THREE.Group();
    rotor.position.set(fx, -0.10, -0.195);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.036, 14), mats.anodizedDark);
    hub.rotation.x = Math.PI / 2;
    rotor.add(hub);
    for (let b = 0; b < 7; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.022, 0.006), mats.skidDarkFrame);
      const ang = (b / 7) * Math.PI * 2;
      blade.position.set(Math.cos(ang) * 0.048, Math.sin(ang) * 0.048, 0);
      blade.rotation.z = ang + 0.35;
      blade.rotation.x = 0.42;
      rotor.add(blade);
    }
    fanRotors.push(rotor);
    pcmGroup.add(rotor);
  }

  tagPart(pcmGroup, 'pcm_coldplate');
  root.add(pcmGroup);

  // --- Braking Chopper Resistor Bank (1.9 Ω / ≥ 4.0 MJ pulse rated, top center) ---
  const chopperGroup = new THREE.Group();
  chopperGroup.position.set(0.20, 1.76, -0.18);

  // Galvanized base pan
  const pan = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.026, 0.46), mats.galvanizedSteel);
  pan.position.set(0, -0.115, 0);
  chopperGroup.add(pan);

  // Ceramic standoff rails
  for (const xS of [-0.31, 0, 0.31]) {
    const insulator = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.16, 12), mats.ceramicWhite);
    insulator.position.set(xS, -0.02, -0.14);
    chopperGroup.add(insulator);
    const ins2 = insulator.clone();
    ins2.position.set(xS, -0.02, 0.14);
    chopperGroup.add(ins2);
  }

  // Serpentine stainless steel ribbon resistors (heat tint linked to T_chopper)
  const chopperRibbons: THREE.Mesh[] = [];
  const ribbonMat = mats.chopperRibbon.clone();
  for (let r = 0; r < 6; r++) {
    const rz = -0.145 + r * 0.058;
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.095, 0.010), ribbonMat);
    ribbon.position.set(0, -0.02, rz);
    chopperGroup.add(ribbon);
    chopperRibbons.push(ribbon);
  }
  // Copper terminal bars feeding chopper IGBT
  for (const sx of [-0.33, 0.33]) {
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.18, 0.014), mats.brushedCopper);
    tab.position.set(sx, -0.08, 0.18);
    chopperGroup.add(tab);
  }

  // Perforated galvanized steel cage (semi-open front so ribbons remain visible)
  const cageTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.018, 0.46), mats.chopperCage);
  cageTop.position.set(0, 0.125, 0);
  chopperGroup.add(cageTop);
  const cageL = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.24, 0.46), mats.chopperCage);
  cageL.position.set(-0.371, 0.005, 0);
  chopperGroup.add(cageL);
  const cageR = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.24, 0.46), mats.chopperCage);
  cageR.position.set(0.371, 0.005, 0);
  chopperGroup.add(cageR);
  // Subtle lower front guard rail
  const guardRail = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.022, 0.02), mats.safetyYellow);
  guardRail.position.set(0, 0.115, 0.225);
  chopperGroup.add(guardRail);

  tagPart(chopperGroup, 'chopper');
  root.add(chopperGroup);

  const solidColor = new THREE.Color(0xe3dfd0);
  const liquidColor = new THREE.Color(0xcfa05a);
  const ribbonCool = new THREE.Color(0x525654);
  const ribbonHot = new THREE.Color(0x8a472d);

  const updateThermal = (
    tPcm: number,
    pcmMeltFrac: number,
    tChopper: number,
    chopperActive: boolean,
    fanDegraded: boolean,
    dt: number
  ) => {
    // PCM visual state: solid milky-cream -> translucent warm amber liquid during 50.8 °C plateau
    const meltT = Math.max(0, Math.min(1, pcmMeltFrac));
    waxMat.color.lerpColors(solidColor, liquidColor, meltT);
    waxMat.opacity = 0.90 - meltT * 0.44;
    waxMat.roughness = 0.42 - meltT * 0.28;

    // Chopper ribbon thermal shift (matte realistic oxidation + clamped dull glow, ZERO bloom)
    const heatT = Math.max(0, Math.min(1, (tChopper - 60) / 180));
    ribbonMat.color.lerpColors(ribbonCool, ribbonHot, heatT);
    ribbonMat.emissiveIntensity = chopperActive ? Math.max(0.28, heatT * 0.72) : heatT * 0.22;

    // Spin fans smoothly; visibly slow / stall when fanDegraded is toggled
    const rpmSpeed = fanDegraded ? 0.9 : 14.0;
    fanRotors.forEach((r, idx) => {
      r.rotation.z += dt * rpmSpeed * (fanDegraded && idx === 1 ? 0.15 : 1.0);
    });
  };

  return {
    root,
    pcmGroup,
    pcmCover,
    pcmWaxMesh,
    chopperGroup,
    chopperRibbons,
    fanRotors,
    updateThermal,
    dispose: () => {
      pinGeo.dispose();
      waxMat.dispose();
      coverMat.dispose();
      ribbonMat.dispose();
    },
  };
}
