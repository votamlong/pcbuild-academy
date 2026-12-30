import * as THREE from 'three';
import type { AssemblyPartId, AssemblyState, BootResult, SocketHoleId, WireActionId } from '../../../data/pcCatalog';

export interface PcPinAnchor {
  partId: AssemblyPartId;
  label: string;
  sub: string;
  position: THREE.Vector3;
}

export interface SocketHoleAnchor {
  holeId: SocketHoleId;
  label: string;
  shortHint: string;
  plugged: boolean;
  position: THREE.Vector3;
}

export interface BuiltPcScene {
  root: THREE.Group;
  spinningFans: THREE.Object3D[];
  rgbMeshes: THREE.Mesh[];
  socketBeacons: THREE.Mesh[];
  guideBeads: THREE.Mesh[];
  anchors: PcPinAnchor[];
  socketHoles: SocketHoleAnchor[];
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  color: number,
  x: number,
  y: number,
  z: number,
  opts: {
    emissive?: number;
    emissiveIntensity?: number;
    opacity?: number;
    metalness?: number;
    roughness?: number;
    map?: THREE.Texture;
  } = {},
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({
    color,
    map: opts.map ?? null,
    metalness: opts.metalness ?? 0.35,
    roughness: opts.roughness ?? 0.45,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: (opts.opacity ?? 1) < 1,
    opacity: opts.opacity ?? 1,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function createPcbTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#13223b';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle copper circuit traces between CPU, RAM and PCIe zones
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 24; i += 1) {
    ctx.beginPath();
    ctx.moveTo(150 + i * 3, 140);
    ctx.lineTo(290, 140 + i * 4);
    ctx.lineTo(360, 140 + i * 4);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.26)';
  for (let i = 0; i < 16; i += 1) {
    ctx.beginPath();
    ctx.moveTo(120 + i * 4, 210);
    ctx.lineTo(120 + i * 4, 355);
    ctx.lineTo(220 + i * 4, 355);
    ctx.stroke();
  }

  // Real White Silkscreen Connector Boxes & Port Names aligned with 3D headers!
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('8P CPU →', 16, 56);
  ctx.fillText('CPU_FAN', 240, 48);
  ctx.fillText('A1  A2  B1  B2', 330, 50);

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(465, 138, 38, 112);
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('ATX 24P →', 376, 198);

  ctx.fillStyle = '#38bdf8';
  ctx.fillText('USB3 →', 402, 366);

  ctx.strokeStyle = '#f59e0b';
  ctx.strokeRect(408, 474, 80, 32);
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('F_PANEL', 416, 466);

  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('M.2 NVMe', 176, 336);
  ctx.fillText('PCIe x16 (RTX)', 130, 398);

  // Silkscreen branding
  ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('B760M PRO DDR5', 22, 465);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPsuLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 232);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('750W', 36, 110);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('80 PLUS GOLD', 210, 102);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '22px monospace';
  ctx.fillText('+12V Single Rail: 62.5A | Full Modular', 36, 185);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNvmeStickerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 256, 96);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 0, 256, 22);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('NVMe SSD 1TB', 18, 56);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '16px monospace';
  ctx.fillText('PCIe 4.0 x4 M.2', 18, 80);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMonitorTexture(powered: boolean, boot: BootResult): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  if (!powered) {
    ctx.fillStyle = '#05080f';
    ctx.fillRect(0, 0, 512, 320);
  } else if (boot.booted) {
    ctx.fillStyle = '#081426';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(0, 0, 512, 42);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('UEFI BIOS UTILITY - EZ MODE', 18, 28);

    ctx.fillStyle = '#22c55e';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`POST STATUS: OK   |   CPU TEMP: ${boot.tempC}C`, 18, 80);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '16px monospace';
    ctx.fillText('CPU : Intel Core i5-14400F (LGA1700)', 18, 125);
    ctx.fillText(`RAM : ${boot.ramModeLabel.slice(0, 34)}`, 18, 158);
    ctx.fillText('SSD : M.2_1 NVMe 1000GB (UEFI GPT)', 18, 191);
    ctx.fillText('VGA : NVIDIA RTX 4060 PCIe x16', 18, 224);

    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(18, 254, 476, 42);
    ctx.fillStyle = '#090d16';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('SAN SANG KHOI DONG WINDOWS 11!', 75, 282);
  } else {
    ctx.fillStyle = '#0a0f1c';
    ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 5;
    ctx.strokeRect(24, 52, 464, 210);
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 34px monospace';
    ctx.fillText('NO SIGNAL!', 155, 130);
    ctx.fillStyle = '#fbbf24';
    ctx.font = '18px monospace';
    ctx.fillText(`EZ DEBUG LED: [${boot.ezDebugLed}]`, 135, 178);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px monospace';
    ctx.fillText('Kiem tra cap HDMI / Nguon / RAM / CPU', 88, 220);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSpinningFan(
  parent: THREE.Object3D,
  spinningFans: THREE.Object3D[],
  rgbMeshes: THREE.Mesh[],
  radius: number,
  x: number,
  y: number,
  z: number,
  rotY: number,
  rotX = 0,
  rgbColor = 0x38bdf8,
  active = false,
) {
  const holder = new THREE.Group();
  holder.position.set(x, y, z);
  holder.rotation.set(rotX, rotY, 0);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius, radius * 0.085, 10, 32),
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: active ? rgbColor : 0x000000,
      emissiveIntensity: active ? 0.75 : 0,
    }),
  );
  holder.add(rim);
  if (active) rgbMeshes.push(rim);

  const rotor = new THREE.Group();
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.25, radius * 0.25, radius * 0.16, 18),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 }),
  );
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);

  for (let i = 0; i < 7; i += 1) {
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 0.14, radius * 0.72, 0.025),
      new THREE.MeshStandardMaterial({
        color: active ? rgbColor : 0x64748b,
        emissive: active ? rgbColor : 0x000000,
        emissiveIntensity: active ? 0.28 : 0,
      }),
    );
    const angle = (i / 7) * Math.PI * 2;
    blade.position.set(Math.cos(angle) * (radius * 0.48), Math.sin(angle) * (radius * 0.48), 0);
    blade.rotation.z = angle + 0.42;
    rotor.add(blade);
  }
  holder.add(rotor);
  spinningFans.push(rotor);
  parent.add(holder);
}

function addBraidedBundle(
  parent: THREE.Object3D,
  points: THREE.Vector3[],
  strandColors: number[],
  strandRadius = 0.026,
  spread = 0.04,
) {
  strandColors.forEach((col, idx) => {
    const offset = (idx - (strandColors.length - 1) / 2) * spread;
    const shifted = points.map((p) => new THREE.Vector3(p.x, p.y + offset * 0.4, p.z + offset));
    const curve = new THREE.CatmullRomCurve3(shifted);
    const geo = new THREE.TubeGeometry(curve, 26, strandRadius, 7, false);
    const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.48, metalness: 0.2 });
    parent.add(new THREE.Mesh(geo, mat));
  });
}

function addSocketBeacon(
  parent: THREE.Object3D,
  socketBeacons: THREE.Mesh[],
  x: number,
  y: number,
  z: number,
  color = 0xf59e0b,
) {
  const beacon = new THREE.Mesh(
    new THREE.RingGeometry(0.14, 0.23, 24),
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }),
  );
  beacon.position.set(x, y, z);
  parent.add(beacon);
  socketBeacons.push(beacon);
}

function addSocketPinGrid(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  cols: number,
  rows: number,
  dx: number,
  dy: number,
  color = 0xfacc15,
  isHole = true,
) {
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const px = x + (c - (cols - 1) / 2) * dx;
      const py = y + (r - (rows - 1) / 2) * dy;
      addBox(
        parent,
        dx * 0.55,
        dy * 0.55,
        isHole ? 0.04 : 0.09,
        isHole ? 0x1e293b : color,
        px,
        py,
        isHole ? z : z + 0.03,
        {
          emissive: isHole ? color : 0x000000,
          emissiveIntensity: isHole ? 0.25 : 0,
          metalness: isHole ? 0.3 : 0.95,
        },
      );
    }
  }
}

function addRoutingGuide(
  parent: THREE.Object3D,
  guideBeads: THREE.Mesh[],
  points: THREE.Vector3[],
  color: number,
) {
  const curve = new THREE.CatmullRomCurve3(points);
  const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.038, 8, false);
  const tubeMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.45 });
  parent.add(new THREE.Mesh(tubeGeo, tubeMat));

  // Source origin ring
  const start = points[0];
  const originRing = new THREE.Mesh(
    new THREE.RingGeometry(0.16, 0.24, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }),
  );
  originRing.position.copy(start);
  parent.add(originRing);

  // Flowing directional guide beads along the wire route
  const beadGeo = new THREE.SphereGeometry(0.068, 12, 12);
  const steps = 14;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const pt = curve.getPointAt(t);
    const bead = new THREE.Mesh(
      beadGeo,
      new THREE.MeshBasicMaterial({ color: i === steps ? 0x22c55e : color, transparent: true, opacity: 0.92 }),
    );
    bead.position.copy(pt);
    parent.add(bead);
    guideBeads.push(bead);
  }

  // Target Pointer Cone pointing directly into the final destination socket!
  const end = points[points.length - 1];
  const pointer = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.34, 16),
    new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.95 }),
  );
  pointer.rotation.x = -Math.PI / 2;
  pointer.position.set(end.x, end.y, end.z + 0.34);
  parent.add(pointer);
  guideBeads.push(pointer);
}

export function buildPcScene3D(
  state: AssemblyState,
  boot: BootResult,
  showSideGlass: boolean,
  activeWireGuide: WireActionId | null = null,
): BuiltPcScene {
  const root = new THREE.Group();
  const spinningFans: THREE.Object3D[] = [];
  const rgbMeshes: THREE.Mesh[] = [];
  const socketBeacons: THREE.Mesh[] = [];
  const guideBeads: THREE.Mesh[] = [];
  const anchors: PcPinAnchor[] = [];
  const socketHoles: SocketHoleAnchor[] = [];

  const { installed } = state;
  const powered = installed.psu && state.psuSwitchOn && installed.cables && state.frontPanelWired;
  const activeFans = powered && (boot.booted || boot.ezDebugLed !== 'NONE');

  // Workbench Desk + Anti-static ESD Mat
  addBox(root, 15.5, 0.28, 8.0, 0x1e293b, 0.9, -0.14, 0, { roughness: 0.7 });
  addBox(root, 8.8, 0.04, 5.2, 0x0f172a, -0.2, 0.01, 0);

  // ==================== DESKTOP 24" GAMING MONITOR (Right side of Desk!) ====================
  const monX = 5.4;
  const monZ = -0.35;
  addBox(root, 1.5, 0.08, 1.1, 0x0f172a, monX, 0.06, monZ, { metalness: 0.6 }); // Stand Base
  addBox(root, 0.26, 2.2, 0.2, 0x1e293b, monX, 1.15, monZ - 0.15, { metalness: 0.7 }); // Neck
  addBox(root, 3.8, 2.35, 0.14, 0x090d16, monX, 2.45, monZ, { metalness: 0.4 }); // Bezel Frame
  const monitorTex = createMonitorTexture(powered && state.hdmiPlugged, boot);
  addBox(root, 3.55, 2.1, 0.04, 0xffffff, monX, 2.45, monZ + 0.07, {
    map: monitorTex,
    emissive: powered && state.hdmiPlugged ? 0x1e293b : 0x000000,
    emissiveIntensity: powered && state.hdmiPlugged ? 0.55 : 0,
    roughness: 0.15,
  });

  // ==================== REALISTIC ATX PC CASE ====================
  const caseX = -0.6;
  const caseCol = 0x111827;
  const caseGrp = new THREE.Group();
  caseGrp.position.set(caseX, 0, 0);
  root.add(caseGrp);

  // Feet & Bottom frame
  [
    [-2.5, -1.05],
    [2.5, -1.05],
    [-2.5, 1.05],
    [2.5, 1.05],
  ].forEach(([fx, fz]) => addBox(caseGrp, 0.48, 0.18, 0.48, 0x334155, fx, 0.09, fz));
  addBox(caseGrp, 5.8, 0.12, 2.75, caseCol, 0, 0.24, 0, { metalness: 0.65 });
  // Roof panel + top magnetic dust filter
  addBox(caseGrp, 5.8, 0.14, 2.75, caseCol, 0, 5.58, 0, { metalness: 0.65 });
  addBox(caseGrp, 3.5, 0.04, 1.5, 0x1e293b, -0.2, 5.66, -0.05);
  // Motherboard backplate tray + rubber cable-routing grommets
  addBox(caseGrp, 5.8, 5.3, 0.14, 0x0f172a, 0, 2.9, -1.3, { metalness: 0.55 });
  [3.9, 2.6].forEach((gy) => addBox(caseGrp, 0.24, 0.55, 0.06, 0x1f2937, 1.55, gy, -1.2)); // Right cable grommets
  addBox(caseGrp, 0.42, 0.22, 0.06, 0x1f2937, -1.8, 5.28, -1.2); // Top-left 8-pin CPU grommet

  // Rear Steel Chassis Wall + Expansion slots + Front Mesh Frame
  addBox(caseGrp, 0.14, 5.3, 2.75, caseCol, -2.85, 2.9, 0, { metalness: 0.6 });
  addBox(caseGrp, 0.16, 5.3, 2.75, 0x0b1220, 2.84, 2.9, 0, { opacity: 0.5 });
  // Bottom PSU Shroud Chamber
  addBox(caseGrp, 5.6, 0.1, 2.5, 0x1f2937, 0, 1.38, 0, { metalness: 0.55 });
  addBox(caseGrp, 2.6, 1.12, 0.08, 0x1e293b, -1.55, 0.82, 1.24);
  // Top Power Button
  addBox(caseGrp, 0.22, 0.07, 0.22, powered ? 0x22c55e : 0x64748b, 2.45, 5.67, 0.9, {
    emissive: powered ? 0x22c55e : 0x000000,
    emissiveIntensity: powered ? 1.2 : 0,
  });

  // 3 Front RGB Intake Fans + 1 Rear Exhaust Fan
  [2.1, 3.3, 4.5].forEach((fy) => {
    createSpinningFan(caseGrp, spinningFans, rgbMeshes, 0.5, 2.65, fy, 0, Math.PI / 2, 0, 0x38bdf8, activeFans);
  });
  createSpinningFan(caseGrp, spinningFans, rgbMeshes, 0.52, -2.68, 4.35, -0.05, Math.PI / 2, 0, 0x22c55e, activeFans);

  // ==================== 1. MAINBOARD (DETAILED PCB + VRM + CMOS + SOCKETS) ====================
  const boardZ = -0.92;
  if (installed.mainboard) {
    const pcbTex = createPcbTexture();
    addBox(caseGrp, 3.6, 3.7, 0.09, 0xffffff, -0.45, 3.45, boardZ, { map: pcbTex, metalness: 0.35, roughness: 0.4 });
    // Rear I/O Aluminum Armor + Finned VRM Heatsinks
    addBox(caseGrp, 0.45, 1.75, 0.38, 0x334155, -2.02, 4.2, boardZ + 0.22, { metalness: 0.8 });
    addBox(caseGrp, 1.2, 0.34, 0.32, 0x475569, -0.75, 4.84, boardZ + 0.18, { metalness: 0.8 });
    // Row of 8 cylindrical VRM Power Chokes around CPU socket
    for (let i = 0; i < 6; i += 1) {
      addBox(caseGrp, 0.12, 0.12, 0.14, 0x64748b, -1.45 + i * 0.22, 4.58, boardZ + 0.1, { metalness: 0.7 });
      addBox(caseGrp, 0.12, 0.12, 0.14, 0x64748b, -1.35, 3.55 + i * 0.17, boardZ + 0.1, { metalness: 0.7 });
    }
    // Silver CR2032 CMOS Battery on PCB
    const cmos = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.04, 20),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.15 }),
    );
    cmos.rotation.x = Math.PI / 2;
    cmos.position.set(-1.35, 2.25, boardZ + 0.08);
    caseGrp.add(cmos);

    // Chipset PCH Heatsink
    addBox(caseGrp, 0.88, 0.88, 0.22, 0x1e293b, 0.65, 2.2, boardZ + 0.14, {
      emissive: powered ? 0x0ea5e9 : 0x000000,
      emissiveIntensity: powered ? 0.55 : 0,
      metalness: 0.65,
    });

    // CPU LGA Socket frame + silver Retention lever arm
    addBox(caseGrp, 0.88, 0.88, 0.09, 0x94a3b8, -0.75, 4.05, boardZ + 0.08, { metalness: 0.9 });
    addBox(caseGrp, 0.04, 0.95, 0.04, 0xcbd5e1, -0.24, 4.05, boardZ + 0.12, { metalness: 0.9 });

    // 4 RAM Slots (A1, A2, B1, B2) with white top/bottom clip tabs
    [0.24, 0.4, 0.56, 0.72].forEach((rx, sIdx) => {
      const slotCol = sIdx === 1 || sIdx === 3 ? 0x334155 : 0x1e293b;
      addBox(caseGrp, 0.08, 1.5, 0.14, slotCol, rx, 4.05, boardZ + 0.11);
      addBox(caseGrp, 0.09, 0.09, 0.16, 0x94a3b8, rx, 4.82, boardZ + 0.12);
      addBox(caseGrp, 0.09, 0.09, 0.16, 0x94a3b8, rx, 3.28, boardZ + 0.12);
    });

    // Reinforced Metal PCIe x16 Slot + Secondary Slot + Locking Wing
    addBox(caseGrp, 1.65, 0.14, 0.16, 0xcbd5e1, -0.95, 2.65, boardZ + 0.12, { metalness: 0.95 });
    addBox(caseGrp, 0.14, 0.16, 0.18, 0x38bdf8, -0.08, 2.65, boardZ + 0.13);
    addBox(caseGrp, 1.65, 0.12, 0.14, 0x475569, -0.95, 1.95, boardZ + 0.1);
    // M.2 Key-M Socket
    addBox(caseGrp, 0.95, 0.28, 0.08, 0x334155, -0.75, 3.08, boardZ + 0.08);

    // High-contrast Molded Header Housings with real visible pin-holes & brass pins!
    // 24-Pin ATX (2 cols x 12 rows right edge — cream-slate collar so holes stand out!)
    addBox(caseGrp, 0.28, 0.84, 0.22, 0xe2e8f0, 1.15, 3.9, boardZ + 0.13);
    addBox(caseGrp, 0.22, 0.78, 0.25, 0x0f172a, 1.15, 3.9, boardZ + 0.15);
    addSocketPinGrid(caseGrp, 1.15, 3.9, boardZ + 0.28, 2, 12, 0.075, 0.058, 0xfacc15, true);
    // 8-Pin CPU EPS (4 cols x 2 rows top-left — bright sky rim)
    addBox(caseGrp, 0.5, 0.28, 0.22, 0x38bdf8, -1.85, 5.12, boardZ + 0.13);
    addBox(caseGrp, 0.44, 0.22, 0.25, 0x0f172a, -1.85, 5.12, boardZ + 0.15);
    addSocketPinGrid(caseGrp, -1.85, 5.12, boardZ + 0.28, 4, 2, 0.088, 0.08, 0xfacc15, true);
    // CPU_FAN 4-Pin male metal header
    addBox(caseGrp, 0.32, 0.14, 0.14, 0xf8fafc, -0.35, 4.78, boardZ + 0.11);
    addSocketPinGrid(caseGrp, -0.35, 4.78, boardZ + 0.17, 4, 1, 0.065, 0.06, 0xfacc15, false);
    // F_PANEL 9-Pin color-coded male pins (bottom-right)
    addBox(caseGrp, 0.54, 0.22, 0.14, 0xf59e0b, 0.9, 1.72, boardZ + 0.11);
    addBox(caseGrp, 0.48, 0.16, 0.15, 0x1e293b, 0.9, 1.72, boardZ + 0.12);
    addSocketPinGrid(caseGrp, 0.9, 1.72, boardZ + 0.18, 5, 2, 0.085, 0.065, 0xfacc15, false);
    // Blue USB 3.0 19-Pin header
    addBox(caseGrp, 0.2, 0.5, 0.18, 0x0ea5e9, 1.15, 2.7, boardZ + 0.14);
    addSocketPinGrid(caseGrp, 1.15, 2.7, boardZ + 0.22, 2, 6, 0.065, 0.065, 0xe2e8f0, false);

    // Glowing Target Beacons when wires are NOT plugged yet!
    if (!installed.cables) addSocketBeacon(caseGrp, socketBeacons, 1.15, 3.9, boardZ + 0.28, 0xf59e0b);
    if (!state.cpu8PinPlugged) addSocketBeacon(caseGrp, socketBeacons, -1.85, 5.12, boardZ + 0.28, 0x38bdf8);
    if (!state.frontPanelWired) addSocketBeacon(caseGrp, socketBeacons, 0.9, 1.72, boardZ + 0.24, 0xf59e0b);
    if (!state.wireCpuFanPlugged && installed.cooler) addSocketBeacon(caseGrp, socketBeacons, -0.35, 4.78, boardZ + 0.22, 0x22c55e);

    // Rear Mainboard I/O vertical HDMI Port on outer rear wall
    addBox(caseGrp, 0.14, 0.22, 0.14, 0x090d16, -2.9, 4.18, -0.35);

    socketHoles.push(
      {
        holeId: 'wire24Pin',
        label: 'Lỗ 24-Pin ATX',
        shortHint: 'Cạnh phải Mainboard',
        plugged: installed.cables,
        position: new THREE.Vector3(caseX + 1.15, 3.9, boardZ + 0.25),
      },
      {
        holeId: 'wireCpu8Pin',
        label: 'Lỗ 8-Pin CPU',
        shortHint: 'Góc trên trái Main',
        plugged: state.cpu8PinPlugged,
        position: new THREE.Vector3(caseX - 1.85, 5.14, boardZ + 0.25),
      },
      {
        holeId: 'wireFrontPanel',
        label: 'Chân F_PANEL',
        shortHint: 'Nút nguồn góc dưới',
        plugged: state.frontPanelWired,
        position: new THREE.Vector3(caseX + 0.9, 1.72, boardZ + 0.22),
      },
      {
        holeId: 'wireHdmiBoard',
        label: 'HDMI Main (Trên)',
        shortHint: 'Chỉ cho iGPU',
        plugged: state.hdmiPlugged && !state.hdmiInGpu,
        position: new THREE.Vector3(caseX - 2.9, 4.18, -0.35),
      },
    );
    if (installed.cooler) {
      socketHoles.push({
        holeId: 'wireCpuFan',
        label: 'Chân CPU_FAN',
        shortHint: 'Quạt 4-Pin phía trên CPU',
        plugged: state.wireCpuFanPlugged,
        position: new THREE.Vector3(caseX - 0.35, 4.78, boardZ + 0.2),
      });
    }

    // EZ Debug 4 LEDs next to 24-Pin
    const ledMap: { key: BootResult['ezDebugLed']; yOff: number; col: number }[] = [
      { key: 'CPU', yOff: 4.55, col: 0xef4444 },
      { key: 'DRAM', yOff: 4.42, col: 0xf59e0b },
      { key: 'VGA', yOff: 4.29, col: 0xffffff },
      { key: 'BOOT', yOff: 4.16, col: 0x22c55e },
    ];
    for (const item of ledMap) {
      const lit = powered && boot.ezDebugLed === item.key;
      addBox(caseGrp, 0.09, 0.07, 0.09, lit ? item.col : 0x1e293b, 1.15, item.yOff, boardZ + 0.12, {
        emissive: lit ? item.col : 0x000000,
        emissiveIntensity: lit ? 2.0 : 0,
      });
    }

    anchors.push({
      partId: 'mainboard',
      label: 'Mainboard B760M',
      sub: boot.ezDebugLed !== 'NONE' && powered ? `EZ Debug: ${boot.ezDebugLed}!` : 'VRM + CMOS + Khe PCIe',
      position: new THREE.Vector3(caseX + 0.65, 2.15, boardZ + 0.25),
    });
  }

  // ==================== 2. STEPPED REALISTIC CPU + GOLDEN PIN-1 TRIANGLE ====================
  if (installed.cpu && installed.mainboard) {
    addBox(caseGrp, 0.72, 0.72, 0.03, 0x15803d, -0.75, 4.05, boardZ + 0.13); // Green substrate PCB
    addBox(caseGrp, 0.62, 0.62, 0.06, 0xd1d5db, -0.75, 4.05, boardZ + 0.16, { metalness: 0.92, roughness: 0.18 }); // Nickel IHS
    addBox(caseGrp, 0.1, 0.1, 0.04, 0xfacc15, -1.03, 3.77, boardZ + 0.15, { emissive: 0xfacc15, emissiveIntensity: 0.5 }); // Pin 1 gold corner
    if (state.thermalPasteApplied) {
      const paste = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.15, 0.04, 16),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.2 }),
      );
      paste.rotation.x = Math.PI / 2;
      paste.position.set(-0.75, 4.05, boardZ + 0.21);
      caseGrp.add(paste);
    }
    anchors.push({
      partId: 'cpu',
      label: 'CPU Intel LGA1700',
      sub: state.thermalPasteApplied ? 'Khớp Pin 1 + Keo' : 'Chưa tra keo tản nhiệt!',
      position: new THREE.Vector3(caseX - 0.75, 4.45, boardZ + 0.3),
    });
  }

  // ==================== 3. 14-FIN + 4-HEATPIPE TOWER COOLER + PWM PLUG ====================
  if (installed.cooler && installed.mainboard) {
    // Copper Coldplate touching CPU
    addBox(caseGrp, 0.68, 0.68, 0.12, 0xb45309, -0.75, 4.05, boardZ + 0.25, { metalness: 0.85 });
    // 14 Stacked Brushed Aluminum Fins!
    for (let f = 0; f < 14; f += 1) {
      addBox(caseGrp, 1.0, 0.032, 0.92, 0xcbd5e1, -0.75, 3.55 + f * 0.075, boardZ + 0.72, { metalness: 0.85, roughness: 0.25 });
    }
    // 4 Copper Heatpipes piercing top fin cap + black anodized top cover
    addBox(caseGrp, 1.02, 0.07, 0.96, 0x0f172a, -0.75, 4.62, boardZ + 0.72, { metalness: 0.6 });
    [
      [-0.3, -0.22],
      [-0.3, 0.22],
      [0.3, -0.22],
      [0.3, 0.22],
    ].forEach(([hx, hz]) => {
      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 1.15, 12),
        new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.92, roughness: 0.2 }),
      );
      pipe.position.set(-0.75 + hx, 4.12, boardZ + 0.72 + hz);
      caseGrp.add(pipe);
    });

    // Spinning 120mm PWM Fan mounted on right side of tower
    createSpinningFan(caseGrp, spinningFans, rgbMeshes, 0.44, -0.18, 4.05, boardZ + 0.72, Math.PI / 2, 0, 0x38bdf8, activeFans && state.wireCpuFanPlugged);

    // Real 4-Pin PWM Wire & Black Plug connecting Cooler Fan -> Mainboard CPU_FAN header!
    if (state.wireCpuFanPlugged) {
      addBox(caseGrp, 0.2, 0.09, 0.12, 0x090d16, -0.35, 4.78, boardZ + 0.18); // Molded 4-pin plug
      addBraidedBundle(
        caseGrp,
        [
          new THREE.Vector3(-0.18, 4.48, boardZ + 0.72),
          new THREE.Vector3(-0.22, 4.82, boardZ + 0.45),
          new THREE.Vector3(-0.35, 4.78, boardZ + 0.18),
        ],
        [0x1e293b, 0x38bdf8],
        0.02,
        0.025,
      );
    }

    if (!state.coolerPeelRemoved) {
      addBox(caseGrp, 0.58, 0.05, 0.48, 0xfacc15, -0.75, 3.52, boardZ + 0.42, { emissive: 0xfacc15, emissiveIntensity: 0.65 });
    }

    anchors.push({
      partId: 'cooler',
      label: 'Tản nhiệt 4 Ống đồng',
      sub: !state.coolerPeelRemoved
        ? 'Chưa bóc seal nilon!'
        : !state.wireCpuFanPlugged
          ? 'Chưa cắm dây CPU_FAN!'
          : activeFans
            ? `${boot.tempC}°C Ổn định`
            : 'Sẵn sàng',
      position: new THREE.Vector3(caseX - 0.75, 4.95, boardZ + 0.85),
    });
  }

  // ==================== 4. GAMING RGB RAM STICKS ====================
  if (installed.ram && installed.mainboard) {
    const slotXs = state.ramDualChannel ? [0.4, 0.72] : [0.24, 0.4];
    const rgbCol = state.ramDualChannel ? 0x22c55e : 0xf59e0b;
    slotXs.forEach((rx) => {
      // Gold contact teeth along bottom
      addBox(caseGrp, 0.05, 1.38, 0.05, 0xfacc15, rx, 4.05, boardZ + 0.13, { metalness: 0.9 });
      // Stepped heatspreader crown + matte body
      addBox(caseGrp, 0.075, 1.44, 0.34, 0x1e293b, rx, 4.05, boardZ + 0.27, { metalness: 0.6 });
      const rgbTop = addBox(caseGrp, 0.055, 1.4, 0.07, rgbCol, rx, 4.05, boardZ + 0.46, {
        emissive: powered ? rgbCol : 0x000000,
        emissiveIntensity: powered ? 1.2 : 0,
      });
      if (powered) rgbMeshes.push(rgbTop);
    });
    anchors.push({
      partId: 'ram',
      label: 'RAM DDR5 32GB RGB',
      sub: state.ramDualChannel ? 'Khe A2+B2 Dual-Channel' : 'Khe A1+A2 (Single!)',
      position: new THREE.Vector3(caseX + 0.58, 4.9, boardZ + 0.42),
    });
  }

  // ==================== 5. M.2 NVME SSD WITH LABEL STICKER ====================
  if (installed.nvme && installed.mainboard) {
    const nvmeTex = createNvmeStickerTexture();
    addBox(caseGrp, 0.9, 0.25, 0.055, 0xffffff, -0.75, 3.08, boardZ + 0.13, { map: nvmeTex });
    addBox(caseGrp, 0.07, 0.07, 0.07, 0xe2e8f0, -0.32, 3.08, boardZ + 0.16, { metalness: 0.95 }); // Retention screw
    anchors.push({
      partId: 'nvme',
      label: 'SSD NVMe M.2 1TB',
      sub: 'Bắt vít Gen4 x4',
      position: new THREE.Vector3(caseX - 0.75, 3.25, boardZ + 0.22),
    });
  }

  // ==================== 6. REALISTIC PSU WITH STICKER & REAR AC + ROCKER SWITCH ====================
  if (installed.psu) {
    const psuTex = createPsuLabelTexture();
    addBox(caseGrp, 1.85, 1.0, 1.65, 0x0f172a, -1.7, 0.82, -0.1, { metalness: 0.7 });
    addBox(caseGrp, 1.35, 0.65, 0.02, 0xffffff, -1.7, 0.82, 0.74, { map: psuTex }); // Gold Wattage Sticker!
    // Rear AC power cord inlet + Glowing I/O Rocker Switch at X = -2.66
    addBox(caseGrp, 0.08, 0.34, 0.44, 0x1e293b, -2.65, 0.82, 0.25);
    addBox(caseGrp, 0.09, 0.24, 0.2, state.psuSwitchOn ? 0x22c55e : 0xef4444, -2.66, 0.85, -0.35, {
      emissive: state.psuSwitchOn ? 0x22c55e : 0xef4444,
      emissiveIntensity: 0.9,
    });
    anchors.push({
      partId: 'psu',
      label: 'Nguồn PSU 750W Gold',
      sub: state.psuSwitchOn ? 'Công tắc sau: BẬT (I)' : 'Chưa bật công tắc (O)!',
      position: new THREE.Vector3(caseX - 1.75, 0.92, 1.15),
    });
  }

  // ==================== 7. REALISTIC MOLDED POWER CABLE PLUGS & BRAIDED BUNDLES ====================
  if (installed.psu && installed.mainboard) {
    // 7A. 24-Pin ATX Plug + 3-Strand Wide Ribbon through right grommet
    if (installed.cables) {
      addBox(caseGrp, 0.24, 0.7, 0.22, 0x090d16, 1.24, 3.9, boardZ + 0.22); // Molded 24-Pin Plug Head
      addBox(caseGrp, 0.06, 0.25, 0.24, 0x64748b, 1.18, 3.9, boardZ + 0.22); // Clip latch
      addBraidedBundle(
        caseGrp,
        [
          new THREE.Vector3(-0.9, 0.8, -0.5),
          new THREE.Vector3(1.55, 1.5, -1.16),
          new THREE.Vector3(1.55, 3.85, -1.15),
          new THREE.Vector3(1.24, 3.9, boardZ + 0.22),
        ],
        [0x1e293b, 0x334155, 0x475569],
        0.028,
        0.06,
      );
    }

    // 7B. 8-Pin CPU EPS (4+4 Split Plug!) + Twin Cable through top-left grommet
    if (state.cpu8PinPlugged) {
      addBox(caseGrp, 0.2, 0.2, 0.2, 0x090d16, -1.96, 5.14, boardZ + 0.22); // First 4-pin half
      addBox(caseGrp, 0.2, 0.2, 0.2, 0x1e293b, -1.75, 5.14, boardZ + 0.22); // Second 4-pin half
      addBraidedBundle(
        caseGrp,
        [
          new THREE.Vector3(-1.4, 0.9, -1.12),
          new THREE.Vector3(-1.85, 5.25, -1.16),
          new THREE.Vector3(-1.85, 5.14, boardZ + 0.22),
        ],
        [0x0f172a, 0x38bdf8],
        0.026,
        0.045,
      );
    }

    // 7C. Front Panel Individual Colored Wires + Blue USB 3.0 19-Pin Plug!
    if (state.frontPanelWired) {
      addBox(caseGrp, 0.44, 0.14, 0.16, 0x090d16, 0.9, 1.72, boardZ + 0.18); // F_PANEL Dupont block
      addBox(caseGrp, 0.24, 0.48, 0.2, 0x0284c7, 1.24, 2.7, boardZ + 0.2); // Blue USB 3.0 Plug
      addBraidedBundle(
        caseGrp,
        [
          new THREE.Vector3(2.45, 5.5, 0.9),
          new THREE.Vector3(1.65, 2.55, -1.12),
          new THREE.Vector3(1.24, 2.7, boardZ + 0.2),
        ],
        [0x0284c7],
        0.036,
        0,
      );
      addBraidedBundle(
        caseGrp,
        [
          new THREE.Vector3(2.45, 5.4, 0.9),
          new THREE.Vector3(1.75, 1.85, -0.35),
          new THREE.Vector3(0.9, 1.72, boardZ + 0.18),
        ],
        [0xef4444, 0x22c55e, 0xf59e0b],
        0.016,
        0.028,
      );
    }

    anchors.push({
      partId: 'cables',
      label: 'Dây 24P / 8P CPU / F_PANEL',
      sub:
        installed.cables && state.cpu8PinPlugged && state.frontPanelWired
          ? 'Đã cắm khớp đủ đầu cắm'
          : 'Thiếu 24P, 8P CPU hoặc F_PANEL!',
      position: new THREE.Vector3(caseX + 1.38, 3.9, boardZ + 0.35),
    });
  }

  // ==================== 8. REALISTIC RTX GRAPHICS CARD + 6+2 PCIE PLUG + HDMI TO MONITOR ====================
  if (installed.gpu && installed.mainboard) {
    // Upper Metal Backplate with Airflow Cutouts
    addBox(caseGrp, 2.5, 0.06, 1.2, 0x1e293b, -0.82, 2.78, -0.22, { metalness: 0.75, roughness: 0.3 });
    // Visible Horizontal Aluminum Heatsink Fin Array + Copper Heatpipes
    addBox(caseGrp, 2.38, 0.22, 1.05, 0x94a3b8, -0.82, 2.6, -0.22, { metalness: 0.85, roughness: 0.25 });
    addBox(caseGrp, 2.15, 0.07, 0.07, 0xd97706, -0.8, 2.62, 0.34, { metalness: 0.9 }); // Exposed copper heatpipe!
    // Front Outer Shroud Frame + Glowing GEFORCE RTX LED Plate
    addBox(caseGrp, 2.52, 0.34, 0.12, 0x0f172a, -0.82, 2.56, 0.34, { metalness: 0.6 });
    const gpuStrip = addBox(
      caseGrp,
      1.35,
      0.08,
      0.04,
      boot.booted ? 0x22c55e : 0x38bdf8,
      -0.8,
      2.72,
      0.41,
      {
        emissive: powered ? (boot.booted ? 0x22c55e : 0x38bdf8) : 0x000000,
        emissiveIntensity: powered ? 1.25 : 0,
      },
    );
    if (powered) rgbMeshes.push(gpuStrip);

    // Rear Stainless Steel Bracket + Recessed GPU HDMI Port at X = -2.9
    addBox(caseGrp, 0.08, 0.48, 1.22, 0xe2e8f0, -2.08, 2.56, -0.22, { metalness: 0.95 });
    addBox(caseGrp, 0.14, 0.14, 0.24, 0x090d16, -2.9, 2.56, -0.35);

    socketHoles.push(
      {
        holeId: 'wireGpuPcie',
        label: 'Lỗ 6+2 GPU',
        shortHint: 'Nguồn phụ Card RTX',
        plugged: state.gpuPowerPlugged,
        position: new THREE.Vector3(caseX + 0.05, 2.86, 0.35),
      },
      {
        holeId: 'wireHdmiGpu',
        label: 'HDMI Card RTX (Dưới)',
        shortHint: 'Cổng chuẩn xuất hình!',
        plugged: state.hdmiPlugged && state.hdmiInGpu,
        position: new THREE.Vector3(caseX - 2.9, 2.56, -0.35),
      },
    );

    // 2 Dual Axial GPU Fans
    createSpinningFan(caseGrp, spinningFans, rgbMeshes, 0.43, -1.42, 2.36, -0.22, 0, Math.PI / 2, 0x06b6d4, activeFans);
    createSpinningFan(caseGrp, spinningFans, rgbMeshes, 0.43, -0.25, 2.36, -0.22, 0, Math.PI / 2, 0x06b6d4, activeFans);

    // 6+2 Pin PCIe Power Connector Socket (2x4 dark square holes) + Glowing Beacon or Plugged Split Connector!
    addBox(caseGrp, 0.36, 0.17, 0.18, 0xe2e8f0, 0.05, 2.72, 0.28);
    addSocketPinGrid(caseGrp, 0.05, 2.72, 0.36, 4, 2, 0.075, 0.062, 0xa855f7, true);
    if (!state.gpuPowerPlugged && installed.psu) {
      addSocketBeacon(caseGrp, socketBeacons, 0.05, 2.86, 0.36, 0xa855f7);
    } else if (state.gpuPowerPlugged && installed.psu) {
      // Split 6+2 Molded Plug Head (Purple/Black sleeved twin strands!)
      addBox(caseGrp, 0.24, 0.16, 0.18, 0x090d16, 0.01, 2.82, 0.28);
      addBox(caseGrp, 0.1, 0.16, 0.18, 0xa855f7, 0.18, 2.82, 0.28); // The "+2" extra pin ear!
      addBraidedBundle(
        caseGrp,
        [
          new THREE.Vector3(0.05, 1.38, 0.25),
          new THREE.Vector3(0.25, 2.25, 0.55),
          new THREE.Vector3(0.05, 2.82, 0.28),
        ],
        [0xa855f7, 0x1e293b],
        0.025,
        0.04,
      );
    }

    // Real Rear HDMI Monitor Cable linking PC Rear -> Right Desk Gaming Monitor!
    if (state.hdmiPlugged) {
      const hdmiY = state.hdmiInGpu ? 2.56 : 4.18;
      // Molded trapezoidal HDMI plug inserted into rear port
      addBox(caseGrp, 0.24, 0.12, 0.22, state.hdmiInGpu ? 0x22c55e : 0xef4444, -2.95, hdmiY, -0.35);
      addBraidedBundle(
        root,
        [
          new THREE.Vector3(caseX - 3.05, hdmiY, -0.35),
          new THREE.Vector3(caseX - 3.6, 1.4, -1.6),
          new THREE.Vector3(1.6, 0.3, -1.8),
          new THREE.Vector3(monX, 1.85, monZ - 0.15),
        ],
        [state.hdmiInGpu ? 0x22c55e : 0xef4444],
        0.04,
        0,
      );
    }

    anchors.push({
      partId: 'gpu',
      label: 'Card RTX 4060',
      sub: !state.gpuPowerPlugged
        ? 'Thiếu dây 6+2 Pin PCIe!'
        : !state.hdmiPlugged
          ? 'Chưa cắm dây màn hình HDMI!'
          : !state.hdmiInGpu
            ? 'Cắm nhầm HDMI lên Main!'
            : '6+2 Pin & HDMI GPU OK',
      position: new THREE.Vector3(caseX - 0.75, 2.9, 0.45),
    });
  }

  // ==================== 9. 3D ANIMATED CABLE ROUTING GUIDE PATHS ====================
  if (activeWireGuide === 'wire24Pin' && installed.mainboard && !installed.cables) {
    addRoutingGuide(
      caseGrp,
      guideBeads,
      [
        new THREE.Vector3(-0.9, 0.85, -0.45),
        new THREE.Vector3(1.55, 1.5, -1.16),
        new THREE.Vector3(1.55, 3.9, -1.15),
        new THREE.Vector3(1.15, 3.9, boardZ + 0.26),
      ],
      0xf59e0b,
    );
  }
  if (activeWireGuide === 'wireCpu8Pin' && installed.mainboard && !state.cpu8PinPlugged) {
    addRoutingGuide(
      caseGrp,
      guideBeads,
      [
        new THREE.Vector3(-1.4, 0.9, -1.12),
        new THREE.Vector3(-1.85, 3.2, -1.35),
        new THREE.Vector3(-1.85, 5.28, -1.12),
        new THREE.Vector3(-1.85, 5.14, boardZ + 0.26),
      ],
      0x38bdf8,
    );
  }
  if (activeWireGuide === 'wireGpuPcie' && installed.mainboard && installed.gpu && !state.gpuPowerPlugged) {
    addRoutingGuide(
      caseGrp,
      guideBeads,
      [
        new THREE.Vector3(-0.9, 0.9, 0.25),
        new THREE.Vector3(0.05, 1.48, 0.35),
        new THREE.Vector3(0.25, 2.25, 0.62),
        new THREE.Vector3(0.05, 2.84, 0.34),
      ],
      0xa855f7,
    );
  }
  if (activeWireGuide === 'wireCpuFan' && installed.mainboard && installed.cooler && !state.wireCpuFanPlugged) {
    addRoutingGuide(
      caseGrp,
      guideBeads,
      [
        new THREE.Vector3(-0.18, 4.48, boardZ + 0.72),
        new THREE.Vector3(-0.22, 4.88, boardZ + 0.48),
        new THREE.Vector3(-0.35, 4.78, boardZ + 0.2),
      ],
      0x22c55e,
    );
  }
  if (activeWireGuide === 'wireFrontPanel' && installed.mainboard && !state.frontPanelWired) {
    addRoutingGuide(
      caseGrp,
      guideBeads,
      [
        new THREE.Vector3(2.45, 5.45, 0.9),
        new THREE.Vector3(1.8, 3.4, -0.55),
        new THREE.Vector3(1.55, 1.9, -0.45),
        new THREE.Vector3(0.9, 1.72, boardZ + 0.22),
      ],
      0xf59e0b,
    );
  }
  if (activeWireGuide === 'wireHdmi' && installed.mainboard && !state.hdmiPlugged) {
    addRoutingGuide(
      root,
      guideBeads,
      [
        new THREE.Vector3(monX, 1.85, monZ - 0.15),
        new THREE.Vector3(1.6, 0.45, -1.8),
        new THREE.Vector3(caseX - 3.55, 1.45, -1.5),
        new THREE.Vector3(caseX - 2.9, installed.gpu ? 2.56 : 4.18, -0.35),
      ],
      0x22c55e,
    );
  }

  if (showSideGlass) {
    addBox(caseGrp, 5.65, 5.15, 0.05, 0x38bdf8, 0, 2.9, 1.35, {
      opacity: 0.13,
      metalness: 0.2,
      roughness: 0.08,
    });
  }

  return { root, spinningFans, rgbMeshes, socketBeacons, guideBeads, anchors, socketHoles };
}
