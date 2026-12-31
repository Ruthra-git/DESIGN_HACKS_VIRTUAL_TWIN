import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

// Deterministic pseudo-random for reproducible industrial PBR textures
function mulberry32(seed: number): () => number {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createPowderCoatBump(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const rand = mulberry32(101);
  const img = ctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 112 + Math.floor(rand() * 34);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export function createBrushedMetalTexture(baseHex: string, seed = 202, streakAlpha = 0.09): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 256);
  const rand = mulberry32(seed);
  for (let y = 0; y < 256; y++) {
    const bright = rand() > 0.5;
    ctx.fillStyle = bright
      ? `rgba(255,255,255,${(rand() * streakAlpha).toFixed(3)})`
      : `rgba(0,0,0,${(rand() * streakAlpha * 1.1).toFixed(3)})`;
    ctx.fillRect(0, y, 512, 1);
  }
  // Subtle micro-scratches
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = `rgba(255,255,255,${(rand() * 0.045).toFixed(3)})`;
    ctx.fillRect(rand() * 512, rand() * 256, 25 + rand() * 110, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createLouverVentTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#525C58';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 12; y < 246; y += 16) {
    ctx.fillStyle = '#202624';
    ctx.fillRect(14, y, 228, 7);
    ctx.fillStyle = '#6D7873';
    ctx.fillRect(14, y + 7, 228, 4);
    ctx.fillStyle = '#3E4643';
    ctx.fillRect(14, y + 11, 228, 2);
  }
  ctx.strokeStyle = '#3C4441';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 248);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPerforatedGrilleTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#6C7370';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#1B201E';
  for (let y = 8; y < 256; y += 12) {
    const offset = ((y / 12) % 2) * 6;
    for (let x = 6; x < 256; x += 12) {
      ctx.beginPath();
      ctx.arc(x + offset, y, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

export function createSkelModLabelTexture(isLean: boolean, isEol: boolean): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = '#2B3136';
  ctx.fillRect(0, 0, 512, 160);

  // Subtle metallic bevel frame
  ctx.strokeStyle = '#5B656C';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 500, 148);

  // Left accent bar (SkelMod slate-blue-green stripe, restrained)
  ctx.fillStyle = isLean ? '#B0853D' : '#3C6D78';
  ctx.fillRect(10, 10, 22, 140);

  ctx.fillStyle = '#E6ECE8';
  ctx.font = 'bold 34px Inter, sans-serif';
  ctx.fillText(isLean ? 'LEAN 5–6 F MODULE' : 'SkelMod 162V / 62F', 48, 56);

  ctx.fillStyle = '#AEB9B3';
  ctx.font = '19px monospace';
  ctx.fillText(
    isLean
      ? '5S1P COST-CUT · 720 V STDBY · CHOPPER EMPH.'
      : '162 VDC · 62 F · 35 kg · ESR 13 mΩ/mod',
    48,
    92
  );

  // Voltage & ESR badge
  ctx.fillStyle = isEol ? '#9C4D42' : '#376953';
  ctx.fillRect(48, 108, 185, 32);
  ctx.fillStyle = '#F2F5F3';
  ctx.font = 'bold 17px monospace';
  ctx.fillText(isEol ? 'EOL 130 mΩ (200%)' : 'BOL 65 mΩ NOMINAL', 58, 130);

  ctx.fillStyle = '#8FA098';
  ctx.font = '16px monospace';
  ctx.fillText('810 V BANK · 1000 V aR', 252, 130);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createModuleLabelTexture(isSic: boolean): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 320);
  ctx.fillStyle = '#222625';
  ctx.fillRect(0, 0, 256, 320);

  // Laser-etched matte silkscreen look
  ctx.strokeStyle = '#3B423F';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 240, 304);

  ctx.fillStyle = isSic ? '#7CA1B3' : '#9EB0A6';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(isSic ? '3L-NPC SiC' : '3L-NPC IGBT', 28, 52);

  ctx.fillStyle = '#C8D0CC';
  ctx.font = '18px monospace';
  ctx.fillText('1,200 V / 900 A', 28, 84);
  ctx.fillText(isSic ? 'f_sw = 15 kHz' : 'f_sw = 10 kHz', 28, 112);

  // Schematic half-bridge mark
  ctx.strokeStyle = '#808B86';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, 148);
  ctx.lineTo(216, 148);
  ctx.moveTo(128, 148);
  ctx.lineTo(128, 232);
  ctx.stroke();

  ctx.fillStyle = '#88948E';
  ctx.font = '14px monospace';
  ctx.fillText('+DC   N   -DC', 62, 260);
  ctx.fillText('Rth <= 0.045 K/W', 50, 286);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGateDriverPcbTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 192);
  ctx.fillStyle = '#1E4634'; // Classic solder-mask dark green
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = '#2B6249';
  ctx.lineWidth = 2;
  // Traces
  for (let i = 0; i < 16; i++) {
    const y = 14 + i * 10;
    ctx.beginPath();
    ctx.moveTo(12, y);
    ctx.lineTo(120 + (i % 4) * 24, y);
    ctx.lineTo(148 + (i % 4) * 18, y + 10);
    ctx.stroke();
  }
  // White silkscreen outlines
  ctx.strokeStyle = '#BFCBC4';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 62, 48);
  ctx.strokeRect(102, 20, 62, 48);
  ctx.strokeRect(184, 20, 50, 150);
  // Pads
  ctx.fillStyle = '#D5C38A';
  for (let x = 22; x < 236; x += 14) {
    ctx.beginPath();
    ctx.arc(x, 174, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#DDE6E0';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('ISO-GD 3L', 24, 152);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createControlFaceplateTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = '#2C3833';
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = '#4A5B54';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 504, 312);

  // Header stripe
  ctx.fillStyle = '#1B2420';
  ctx.fillRect(10, 10, 492, 42);
  ctx.fillStyle = '#DCE5DF';
  ctx.font = 'bold 20px Inter, sans-serif';
  ctx.fillText('TI C2000 F28379D  ·  E-02 GFM CONTROLLER', 24, 38);

  // Embedded monochrome LCD display mockup
  ctx.fillStyle = '#172821';
  ctx.fillRect(22, 72, 240, 118);
  ctx.strokeStyle = '#456356';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 72, 240, 118);
  ctx.fillStyle = '#A9CDBB';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('VSM H=1.50s  D=20pu', 34, 102);
  ctx.fillText('KF 10kHz  X_est OK', 34, 128);
  ctx.fillText('L5 COMMIT: ACTIVE', 34, 154);
  ctx.fillText('GOOSE/MODBUS: LINK', 34, 178);

  // Slot dividers on right half (DAQ cards)
  for (let i = 0; i < 4; i++) {
    const x = 282 + i * 54;
    ctx.fillStyle = '#222D28';
    ctx.fillRect(x, 72, 46, 224);
    ctx.strokeStyle = '#3D4F47';
    ctx.strokeRect(x, 72, 46, 224);
    ctx.fillStyle = '#A4B5AC';
    ctx.font = '11px monospace';
    ctx.fillText(['V_PCC', 'I_ABC', 'DC/TJ', 'ETH'][i], x + 6, 94);
    // Tiny terminal pins
    ctx.fillStyle = '#5B9A7C';
    ctx.beginPath();
    ctx.arc(x + 23, 114, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111614';
    ctx.fillRect(x + 12, 134, 22, 60);
    ctx.fillStyle = '#B87B50';
    ctx.fillRect(x + 16, 210, 14, 24);
  }

  // Labels bottom left
  ctx.fillStyle = '#92A59C';
  ctx.font = '13px monospace';
  ctx.fillText('500 kVA · 415 V · 50 Hz · SCR 1.5–2.5', 22, 220);
  ctx.fillText('RUN  [OK]    SYNC [OK]    PROBE [AUTO]', 22, 250);
  ctx.fillText('RS485 / IEC 61850 GOOSE / SCADA RJ45', 22, 282);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSafetyMcuTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 320);
  ctx.fillStyle = '#30342F';
  ctx.fillRect(0, 0, 256, 320);

  // Restrained matte industrial safety-amber stripe
  ctx.fillStyle = '#B78D3B';
  ctx.fillRect(0, 0, 256, 34);
  ctx.fillStyle = '#1A1C19';
  ctx.font = 'bold 17px Inter, sans-serif';
  ctx.fillText('SAFETY MCU · 5 ms WD', 22, 23);

  ctx.strokeStyle = '#565E58';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 36, 248, 280);

  ctx.fillStyle = '#DCE2DE';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('LOCKSTEP CORE', 24, 72);
  ctx.fillStyle = '#A6B2AC';
  ctx.font = '14px monospace';
  ctx.fillText('WDT: 5.0 ms HW', 24, 102);
  ctx.fillText('GATE BLK: ARMED', 24, 128);
  ctx.fillText('DUMP: 1.9Ω / 4 MJ', 24, 154);
  ctx.fillText('RCD / OVP / OVERTEMP', 24, 180);

  // Key switch graphic
  ctx.strokeStyle = '#89948E';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 244, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#1B1E1C';
  ctx.fillRect(122, 224, 12, 40);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWarningSignTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#6B7772';
  ctx.fillRect(0, 0, 512, 256);
  // Subtle bolted nameplate
  ctx.fillStyle = '#E6ECE8';
  ctx.fillRect(14, 14, 484, 228);
  ctx.strokeStyle = '#1E2421';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 216);

  ctx.fillStyle = '#B78B36';
  ctx.fillRect(24, 24, 464, 58);
  ctx.fillStyle = '#181B18';
  ctx.font = 'bold 34px Inter, sans-serif';
  ctx.fillText('CAUTION · 810 V DC / 415 V AC', 36, 65);

  ctx.fillStyle = '#1A221F';
  ctx.font = 'bold 26px Inter, sans-serif';
  ctx.fillText('E-02 HYBRID GFM SUPPORT UNIT', 36, 122);
  ctx.font = '20px monospace';
  ctx.fillText('500 kVA · 50 Hz · IP66 COASTAL SKID', 36, 158);
  ctx.fillText('5S1P SUPERCAP BANK · 1000 V aR FUSE', 36, 188);
  ctx.font = '16px monospace';
  ctx.fillStyle = '#53605A';
  ctx.fillText('VERIFY ZERO ENERGY BEFORE SERVICE · 1.9Ω DUMP', 36, 218);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFloorGridTexture(isDark: boolean): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = isDark ? '#27302C' : '#C7CDCA';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = isDark ? 'rgba(180,200,190,0.08)' : 'rgba(40,56,48,0.10)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  ctx.strokeStyle = isDark ? 'rgba(180,200,190,0.14)' : 'rgba(40,56,48,0.18)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  return tex;
}
