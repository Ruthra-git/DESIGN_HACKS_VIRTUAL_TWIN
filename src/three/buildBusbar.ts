import * as THREE from 'three';
import { tagPart, type TwinMaterials } from './materials';

export interface BusbarHandles {
  root: THREE.Group;
  dispose: () => void;
}

export function buildBusbar(mats: TwinMaterials): BusbarHandles {
  const root = new THREE.Group();
  root.name = 'laminated_busbar';

  // Precision laminated stack (~20 nH stray inductance):
  //   Outer Copper (+DC) / Kapton Amber / Aluminum (N Midpoint) / Kapton Amber / Inner Copper (-DC)
  const makeLaminatedPlate = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    vertical = true
  ) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const step = 0.008;
    const layers: Array<[THREE.Material, number]> = [
      [mats.brushedCopper, -step * 2],
      [mats.kaptonAmber, -step],
      [mats.brushedAl, 0],
      [mats.kaptonAmber, step],
      [mats.brushedCopper, step * 2],
    ];
    layers.forEach(([mat, offset]) => {
      const isIns = mat === mats.kaptonAmber;
      const pad = isIns ? 0.014 : 0; // Amber Kapton insulation overhangs 7 mm for creepage!
      const thickness = isIns ? 0.003 : 0.006;
      const geo = vertical
        ? new THREE.BoxGeometry(w + pad, h + pad, thickness)
        : new THREE.BoxGeometry(w + pad, thickness, d + pad);
      const mesh = new THREE.Mesh(geo, mat);
      if (vertical) mesh.position.z = offset;
      else mesh.position.y = offset;
      g.add(mesh);
    });
    return g;
  };

  // Horizontal bridge bridging from supercap/fuse bay (X=-0.52) across to 3L-NPC top header (X=+0.45)
  root.add(makeLaminatedPlate(1.02, 0.095, 0.04, -0.02, 1.38, -0.055, true));

  // Vertical spine linking laminated top bridge down to split DC-link film caps (Y=0.65..1.38)
  root.add(makeLaminatedPlate(0.66, 0.11, 0.04, 0.20, 0.72, -0.085, true));

  // Flat laminated cap-top distribution deck sitting on M8 studs of 2×5 mF film cans
  root.add(makeLaminatedPlate(0.68, 0.04, 0.30, 0.20, 0.665, -0.02, false));

  // Three drop-in tab stacks joining horizontal header to the three NPC phase leg DC terminals
  for (const lx of [-0.03, 0.20, 0.43]) {
    root.add(makeLaminatedPlate(0.11, 0.10, 0.03, lx, 1.34, -0.08, true));
    // Torque-marked stainless bolt heads
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.042, 6), mats.stainlessSteel);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(lx, 1.38, -0.055);
    root.add(bolt);
  }

  // Left vertical feeder leg coming down from 1,000 V DC aR fuse into supercap main trunk
  root.add(makeLaminatedPlate(0.085, 0.28, 0.03, -0.52, 1.44, -0.04, true));

  tagPart(root, 'busbar');
  return { root, dispose: () => {} };
}
