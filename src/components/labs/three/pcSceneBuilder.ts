import * as THREE from 'three';
import type { AssemblyPartId, AssemblyState, BootResult } from '../../../data/pcCatalog';

export interface PcPinAnchor {
  partId: AssemblyPartId;
  label: string;
  sub: string;
  position: THREE.Vector3;
}

export interface BuiltPcScene {
  root: THREE.Group;
  spinningFans: THREE.Object3D[];
  rgbMeshes: THREE.Mesh[];
  anchors: PcPinAnchor[];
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
  } = {},
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({
    color,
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

  // Outer ring frame
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius, radius * 0.09, 10, 28),
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: active ? rgbColor : 0x000000,
      emissiveIntensity: active ? 0.65 : 0,
    }),
  );
  holder.add(rim);
  if (active) rgbMeshes.push(rim);

  // Spinning rotor hub + 5 blades
  const rotor = new THREE.Group();
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, radius * 0.16, 16),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 }),
  );
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);

  for (let i = 0; i < 5; i += 1) {
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 0.16, radius * 0.72, 0.03),
      new THREE.MeshStandardMaterial({
        color: active ? rgbColor : 0x64748b,
        emissive: active ? rgbColor : 0x000000,
        emissiveIntensity: active ? 0.25 : 0,
      }),
    );
    const angle = (i / 5) * Math.PI * 2;
    blade.position.set(Math.cos(angle) * (radius * 0.48), Math.sin(angle) * (radius * 0.48), 0);
    blade.rotation.z = angle + 0.35;
    rotor.add(blade);
  }
  holder.add(rotor);
  spinningFans.push(rotor);

  parent.add(holder);
}

function addCableTube(
  parent: THREE.Object3D,
  points: THREE.Vector3[],
  color: number,
  radius = 0.055,
  glow = false,
) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 24, radius, 8, false);
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: glow ? color : 0x000000,
    emissiveIntensity: glow ? 0.35 : 0,
    roughness: 0.45,
  });
  parent.add(new THREE.Mesh(geo, mat));
}

export function buildPcScene3D(
  state: AssemblyState,
  boot: BootResult,
  showSideGlass: boolean,
): BuiltPcScene {
  const root = new THREE.Group();
  const spinningFans: THREE.Object3D[] = [];
  const rgbMeshes: THREE.Mesh[] = [];
  const anchors: PcPinAnchor[] = [];

  const { installed } = state;
  const powered = installed.psu && state.psuSwitchOn && installed.cables && state.frontPanelWired;
  const activeFans = powered && (boot.booted || boot.ezDebugLed !== 'NONE');

  // Workbench Desk top
  addBox(root, 12, 0.28, 7.6, 0x1e293b, 0, -0.14, 0, { roughness: 0.65 });
  addBox(root, 8.6, 0.05, 5.2, 0x0f172a, 0, 0.01, 0); // Anti-static workbench mat

  // ==================== ATX PC CASE CHASSIS ====================
  // Case sits centered horizontally: X [-2.9..2.9], Y [0.15..5.65], Z [-1.35..1.35]
  // Rear panel at X = -2.9, Front mesh intake at X = +2.9, Motherboard tray at Z = -0.95
  const caseColor = 0x111827;
  // Bottom feet & base
  addBox(root, 0.5, 0.18, 0.5, 0x334155, -2.5, 0.09, -1.0);
  addBox(root, 0.5, 0.18, 0.5, 0x334155, 2.5, 0.09, -1.0);
  addBox(root, 0.5, 0.18, 0.5, 0x334155, -2.5, 0.09, 1.0);
  addBox(root, 0.5, 0.18, 0.5, 0x334155, 2.5, 0.09, 1.0);
  addBox(root, 5.8, 0.12, 2.7, caseColor, 0, 0.24, 0, { metalness: 0.6 });
  // Top roof panel with magnetic dust filter
  addBox(root, 5.8, 0.14, 2.7, caseColor, 0, 5.58, 0, { metalness: 0.6 });
  addBox(root, 3.6, 0.04, 1.5, 0x1e293b, -0.2, 5.66, -0.1);
  // Motherboard back tray & right rear wall
  addBox(root, 5.8, 5.3, 0.14, 0x0f172a, 0, 2.9, -1.28, { metalness: 0.5 });
  addBox(root, 0.14, 5.3, 2.7, caseColor, -2.85, 2.9, 0, { metalness: 0.55 });
  // Front bezel frame + Perforated Airflow Grille (X = +2.85)
  addBox(root, 0.18, 5.3, 2.7, 0x0b1220, 2.84, 2.9, 0, { opacity: 0.55 });
  // PSU Shroud Chamber at bottom
  addBox(root, 5.6, 0.1, 2.5, 0x1f2937, 0, 1.38, 0, { metalness: 0.5 });
  addBox(root, 2.4, 1.12, 0.08, 0x1f2937, -1.65, 0.82, 1.24);
  // Front top Power Button
  addBox(root, 0.22, 0.06, 0.22, powered ? 0x22c55e : 0x64748b, 2.45, 5.67, 0.9, {
    emissive: powered ? 0x22c55e : 0x000000,
    emissiveIntensity: powered ? 1.1 : 0,
  });

  // 3 Front RGB Intake Fans + 1 Rear Exhaust Fan
  [2.1, 3.3, 4.5].forEach((fy) => {
    createSpinningFan(root, spinningFans, rgbMeshes, 0.5, 2.65, fy, 0, Math.PI / 2, 0, 0x38bdf8, activeFans);
  });
  createSpinningFan(root, spinningFans, rgbMeshes, 0.52, -2.68, 4.35, -0.05, Math.PI / 2, 0, 0x22c55e, activeFans);

  // ==================== 1. MAINBOARD ====================
  const boardZ = -0.92;
  if (installed.mainboard) {
    // PCB slab
    addBox(root, 3.6, 3.7, 0.09, 0x0b172a, -0.45, 3.45, boardZ, { metalness: 0.45, roughness: 0.35 });
    // Rear I/O Aluminum Armor + VRM Heatsinks
    addBox(root, 0.45, 1.75, 0.36, 0x334155, -2.0, 4.2, boardZ + 0.2, { metalness: 0.7 });
    addBox(root, 1.15, 0.34, 0.3, 0x475569, -0.75, 4.82, boardZ + 0.16, { metalness: 0.7 });
    // Chipset PCH Heatsink (bottom-right of Mainboard)
    addBox(root, 0.85, 0.85, 0.22, 0x1e293b, 0.65, 2.2, boardZ + 0.14, {
      emissive: powered ? 0x0ea5e9 : 0x000000,
      emissiveIntensity: powered ? 0.5 : 0,
    });

    // CPU LGA Socket frame (-0.75, 4.05)
    addBox(root, 0.86, 0.86, 0.09, 0x94a3b8, -0.75, 4.05, boardZ + 0.08, { metalness: 0.85 });

    // 4 Vertical RAM Slots (A1, A2, B1, B2) at X = 0.22..0.70, Y = 4.05
    [0.24, 0.4, 0.56, 0.72].forEach((rx) => {
      addBox(root, 0.08, 1.5, 0.14, 0x1e293b, rx, 4.05, boardZ + 0.11);
    });

    // 2 Reinforced PCIe x16 Slots (Horizontal) at Y = 2.65 and Y = 1.95
    addBox(root, 1.65, 0.14, 0.16, 0xcbd5e1, -0.95, 2.65, boardZ + 0.12, { metalness: 0.9 });
    addBox(root, 1.65, 0.12, 0.14, 0x475569, -0.95, 1.95, boardZ + 0.1, { metalness: 0.5 });

    // M.2 NVMe slot at Y = 3.05
    addBox(root, 0.95, 0.28, 0.08, 0x334155, -0.75, 3.08, boardZ + 0.08);

    // Connectors: 24-Pin ATX (right edge), 8-Pin CPU (top-left), F_PANEL (bottom-right)
    addBox(root, 0.16, 0.65, 0.18, 0x0f172a, 1.15, 3.9, boardZ + 0.13);
    addBox(root, 0.38, 0.16, 0.18, 0x0f172a, -1.85, 5.12, boardZ + 0.13);
    addBox(root, 0.42, 0.12, 0.14, 0xf59e0b, 0.9, 1.72, boardZ + 0.1);

    // EZ Debug 4 LEDs next to 24-Pin
    const ledMap: { key: BootResult['ezDebugLed']; yOff: number; col: number }[] = [
      { key: 'CPU', yOff: 4.55, col: 0xef4444 },
      { key: 'DRAM', yOff: 4.42, col: 0xf59e0b },
      { key: 'VGA', yOff: 4.29, col: 0xffffff },
      { key: 'BOOT', yOff: 4.16, col: 0x22c55e },
    ];
    for (const item of ledMap) {
      const lit = powered && boot.ezDebugLed === item.key;
      addBox(root, 0.08, 0.07, 0.08, lit ? item.col : 0x1e293b, 1.15, item.yOff, boardZ + 0.11, {
        emissive: lit ? item.col : 0x000000,
        emissiveIntensity: lit ? 1.8 : 0,
      });
    }

    anchors.push({
      partId: 'mainboard',
      label: 'Mainboard B760M',
      sub: boot.ezDebugLed !== 'NONE' && powered ? `EZ Debug: ${boot.ezDebugLed}!` : 'Đủ cổng & F_PANEL',
      position: new THREE.Vector3(0.65, 2.15, boardZ + 0.25),
    });
  }

  // ==================== 2. CPU + THERMAL PASTE ====================
  if (installed.cpu && installed.mainboard) {
    addBox(root, 0.68, 0.68, 0.07, 0xd1d5db, -0.75, 4.05, boardZ + 0.14, { metalness: 0.9, roughness: 0.2 });
    if (state.thermalPasteApplied) {
      const paste = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.16, 0.04, 16),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.2 }),
      );
      paste.rotation.x = Math.PI / 2;
      paste.position.set(-0.75, 4.05, boardZ + 0.19);
      root.add(paste);
    }
    anchors.push({
      partId: 'cpu',
      label: 'CPU Core i5/i7',
      sub: state.thermalPasteApplied ? 'Đã bôi keo' : 'Thiếu keo tản nhiệt!',
      position: new THREE.Vector3(-0.75, 4.45, boardZ + 0.3),
    });
  }

  // ==================== 3. CPU AIR TOWER COOLER ====================
  if (installed.cooler && installed.mainboard) {
    // Aluminum Fin Block + Copper Heatpipes
    addBox(root, 1.0, 1.08, 0.95, 0x94a3b8, -0.75, 4.05, boardZ + 0.68, { metalness: 0.8, roughness: 0.28 });
    addBox(root, 1.02, 0.08, 0.98, 0x0f172a, -0.75, 4.62, boardZ + 0.68);
    // Copper heatpipe tips sticking out
    [-0.25, 0, 0.25].forEach((hz) => {
      addBox(root, 0.1, 0.12, 0.1, 0xd97706, -0.75, 4.68, boardZ + 0.68 + hz, { metalness: 0.9 });
    });
    // Spinning Cooler PWM Fan facing Right (towards RAM side intake -> blowing Left to rear exhaust)
    createSpinningFan(root, spinningFans, rgbMeshes, 0.44, -0.18, 4.05, boardZ + 0.68, Math.PI / 2, 0, 0x38bdf8, activeFans);

    // Warning yellow tag sticking under cooler if user forgot to remove plastic peel!
    if (!state.coolerPeelRemoved) {
      addBox(root, 0.55, 0.05, 0.45, 0xfacc15, -0.75, 3.52, boardZ + 0.45, {
        emissive: 0xfacc15,
        emissiveIntensity: 0.55,
      });
    }

    anchors.push({
      partId: 'cooler',
      label: 'Tản nhiệt CPU',
      sub: !state.coolerPeelRemoved ? 'Cảnh báo: Chưa bóc seal!' : activeFans ? `${boot.tempC}°C Ổn định` : 'Sẵn sàng',
      position: new THREE.Vector3(-0.75, 4.95, boardZ + 0.85),
    });
  }

  // ==================== 4. RAM (DUAL-CHANNEL A2+B2 vs A1+A2) ====================
  if (installed.ram && installed.mainboard) {
    const slotXs = state.ramDualChannel ? [0.4, 0.72] : [0.24, 0.4];
    const rgbCol = state.ramDualChannel ? 0x22c55e : 0xf59e0b;
    slotXs.forEach((rx) => {
      addBox(root, 0.07, 1.44, 0.34, 0x1e293b, rx, 4.05, boardZ + 0.25, { metalness: 0.5 });
      const rgbTop = addBox(root, 0.05, 1.4, 0.06, rgbCol, rx, 4.05, boardZ + 0.44, {
        emissive: powered ? rgbCol : 0x000000,
        emissiveIntensity: powered ? 1.1 : 0,
      });
      if (powered) rgbMeshes.push(rgbTop);
    });
    anchors.push({
      partId: 'ram',
      label: 'RAM DDR5 32GB',
      sub: state.ramDualChannel ? 'A2+B2 (Dual Channel)' : 'A1+A2 (Single - Hãy đổi!)',
      position: new THREE.Vector3(0.58, 4.9, boardZ + 0.42),
    });
  }

  // ==================== 5. M.2 NVME SSD ====================
  if (installed.nvme && installed.mainboard) {
    addBox(root, 0.88, 0.24, 0.06, 0x0284c7, -0.75, 3.08, boardZ + 0.13, {
      emissive: powered ? 0x0284c7 : 0x000000,
      emissiveIntensity: 0.25,
    });
    addBox(root, 0.22, 0.18, 0.04, 0x0f172a, -1.0, 3.08, boardZ + 0.16); // Controller
    anchors.push({
      partId: 'nvme',
      label: 'SSD M.2 NVMe 1TB',
      sub: 'Chuẩn Gen4 x4',
      position: new THREE.Vector3(-0.75, 3.25, boardZ + 0.22),
    });
  }

  // ==================== 6. POWER SUPPLY (PSU) ====================
  if (installed.psu) {
    addBox(root, 1.75, 1.0, 1.65, 0x0f172a, -1.75, 0.82, -0.1, { metalness: 0.7 });
    // Rear I/O Rocker Switch at X = -2.65
    addBox(root, 0.08, 0.22, 0.18, state.psuSwitchOn ? 0x22c55e : 0xef4444, -2.65, 0.85, -0.35, {
      emissive: state.psuSwitchOn ? 0x22c55e : 0xef4444,
      emissiveIntensity: 0.8,
    });
    anchors.push({
      partId: 'psu',
      label: 'Nguồn PSU 750W',
      sub: state.psuSwitchOn ? 'Công tắc sau: BẬT (I)' : 'Chưa bật công tắc sau (O)!',
      position: new THREE.Vector3(-1.85, 0.9, 1.2),
    });
  }

  // ==================== 7. POWER CABLES (24-PIN, 8-PIN CPU, F_PANEL) ====================
  if (installed.cables && installed.mainboard && installed.psu) {
    // 24-Pin Mainboard cable from PSU chamber up right cutout into 24-pin header
    addCableTube(
      root,
      [
        new THREE.Vector3(-0.9, 0.8, -0.4),
        new THREE.Vector3(1.5, 1.5, -1.1),
        new THREE.Vector3(1.5, 3.85, -0.9),
        new THREE.Vector3(1.15, 3.9, boardZ + 0.2),
      ],
      0x334155,
      0.085,
      false,
    );
    // 8-Pin CPU EPS cable along top-left corner
    if (state.cpu8PinPlugged) {
      addCableTube(
        root,
        [
          new THREE.Vector3(-1.4, 0.9, -1.1),
          new THREE.Vector3(-2.1, 4.9, -1.12),
          new THREE.Vector3(-1.85, 5.12, boardZ + 0.2),
        ],
        0x38bdf8,
        0.055,
        powered,
      );
    }
    // Front Panel wire (PWR_SW)
    if (state.frontPanelWired) {
      addCableTube(
        root,
        [
          new THREE.Vector3(2.45, 5.5, 0.9),
          new THREE.Vector3(1.9, 2.2, 0.2),
          new THREE.Vector3(0.9, 1.72, boardZ + 0.16),
        ],
        0xf59e0b,
        0.035,
        true,
      );
    }

    anchors.push({
      partId: 'cables',
      label: 'Hệ thống Dây nguồn',
      sub: state.cpu8PinPlugged && state.frontPanelWired ? 'Đủ 24P + 8P CPU + F_PANEL' : 'Thiếu 8-Pin CPU hoặc F_PANEL!',
      position: new THREE.Vector3(1.38, 3.8, boardZ + 0.35),
    });
  }

  // ==================== 8. GRAPHICS CARD (GPU RTX) + HDMI CABLE ====================
  if (installed.gpu && installed.mainboard) {
    // Card Backplate & Heatsink Shroud sitting horizontally at Y = 2.55, Z = -0.15
    addBox(root, 2.45, 0.42, 1.18, 0x1e293b, -0.82, 2.55, -0.22, { metalness: 0.7, roughness: 0.28 });
    // Glowing GEFORCE RTX bar on outer side edge
    const gpuStrip = addBox(
      root,
      1.35,
      0.08,
      0.06,
      boot.booted ? 0x22c55e : 0x38bdf8,
      -0.8,
      2.72,
      0.38,
      {
        emissive: powered ? (boot.booted ? 0x22c55e : 0x38bdf8) : 0x000000,
        emissiveIntensity: powered ? 1.1 : 0,
      },
    );
    if (powered) rgbMeshes.push(gpuStrip);

    // 2 Dual-Fans mounted on bottom of GPU facing down
    createSpinningFan(root, spinningFans, rgbMeshes, 0.42, -1.4, 2.32, -0.22, 0, Math.PI / 2, 0x06b6d4, activeFans);
    createSpinningFan(root, spinningFans, rgbMeshes, 0.42, -0.25, 2.32, -0.22, 0, Math.PI / 2, 0x06b6d4, activeFans);

    // GPU 8-Pin PCIe Power Cable from bottom shroud
    if (state.gpuPowerPlugged && installed.psu) {
      addCableTube(
        root,
        [
          new THREE.Vector3(0.05, 1.38, 0.25),
          new THREE.Vector3(0.18, 2.25, 0.45),
          new THREE.Vector3(0.05, 2.68, 0.25),
        ],
        0xa855f7,
        0.055,
        powered,
      );
    }

    // Monitor HDMI Cable at rear of Case (either plugged properly into GPU OR mistakenly into Mainboard!)
    const hdmiStartY = state.hdmiInGpu ? 2.55 : 4.15;
    addCableTube(
      root,
      [
        new THREE.Vector3(-2.85, hdmiStartY, -0.35),
        new THREE.Vector3(-3.8, hdmiStartY - 0.3, -0.2),
        new THREE.Vector3(-4.5, 1.6, 0.2),
      ],
      state.hdmiInGpu ? 0x22c55e : 0xef4444,
      0.048,
      true,
    );

    anchors.push({
      partId: 'gpu',
      label: 'Card đồ họa RTX',
      sub: !state.gpuPowerPlugged
        ? 'Thiếu dây 8-Pin PCIe!'
        : !state.hdmiInGpu
          ? 'Cắm nhầm dây HDMI vào Main!'
          : 'Khe PCIe x16 • HDMI OK',
      position: new THREE.Vector3(-0.75, 2.8, 0.45),
    });
  }

  // Tempered Glass Side Panel (toggleable!)
  if (showSideGlass) {
    addBox(root, 5.65, 5.15, 0.05, 0x38bdf8, 0, 2.9, 1.34, {
      opacity: 0.14,
      metalness: 0.2,
      roughness: 0.08,
    });
  }

  return { root, spinningFans, rgbMeshes, anchors };
}
