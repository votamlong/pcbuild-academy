import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Cable,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  GripVertical,
  Hand,
  Monitor,
  Power,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Wrench,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  evaluatePcAssembly,
  evaluateWireDrop,
  getCompleteAssemblyState,
  getDefaultAssemblyState,
  type AssemblyPartId,
  type AssemblyState,
  type SocketHoleId,
  type WireActionId,
} from '../../data/pcCatalog';
import { buildPcScene3D, type PcPinAnchor, type SocketHoleAnchor } from './three/pcSceneBuilder';
import { PartInspectorModal } from './PartInspectorModal';
import type { InspectTargetId } from './PhysicalDiagramSvg';

interface ProjectedPartPin extends PcPinAnchor {
  x: number;
  y: number;
  visible: boolean;
}

interface ProjectedSocketHole extends SocketHoleAnchor {
  x: number;
  y: number;
  visible: boolean;
}

const HARDWARE_TRAY: { id: Exclude<AssemblyPartId, 'cables'>; name: string; shortDesc: string }[] = [
  { id: 'mainboard', name: '1. Mainboard B760M', shortDesc: 'Bo mạch chủ + VRM + CMOS + Khe PCIe' },
  { id: 'cpu', name: '2. CPU Intel + Keo', shortDesc: 'Vi xử lý LGA1700 + Pin 1 + Keo tản nhiệt' },
  { id: 'cooler', name: '3. Tháp Tản nhiệt 4 Ống đồng', shortDesc: '14 lá nhôm + Quạt PWM (Nhớ bóc seal đáy!)' },
  { id: 'ram', name: '4. 2x Thanh RAM DDR5 RGB', shortDesc: 'Cắm khe A2 + B2 bật Dual-Channel' },
  { id: 'nvme', name: '5. Ổ cứng SSD NVMe M.2', shortDesc: '1TB PCIe Gen4 x4 bắt vít góc trên' },
  { id: 'psu', name: '6. Bộ nguồn PSU 750W Gold', shortDesc: 'Khoang đáy Case (Nhớ bật công tắc I/O!)' },
  { id: 'gpu', name: '7. Card Đồ họa RTX 4060', shortDesc: 'Khe PCIe x16 bọc thép + 2 Quạt làm mát' },
];

const WIRE_TRAY: {
  id: WireActionId;
  name: string;
  plugDesc: string;
  isPlugged: (s: AssemblyState) => boolean;
}[] = [
  {
    id: 'wire24Pin',
    name: 'Dây 1: Cáp nguồn 24-Pin ATX',
    plugDesc: 'Đầu 24 lỗ to → Cắm cạnh phải Mainboard',
    isPlugged: (s) => s.installed.cables,
  },
  {
    id: 'wireCpu8Pin',
    name: 'Dây 2: Cáp 8-Pin CPU EPS (4+4)',
    plugDesc: 'Đầu 4+4 Pin → Góc trên trái Mainboard',
    isPlugged: (s) => s.cpu8PinPlugged,
  },
  {
    id: 'wireGpuPcie',
    name: 'Dây 3: Cáp 8-Pin PCIe VGA (6+2)',
    plugDesc: 'Đầu 6+2 Pin → Cạnh trên Card đồ họa RTX',
    isPlugged: (s) => s.gpuPowerPlugged,
  },
  {
    id: 'wireCpuFan',
    name: 'Dây 4: Dây quạt 4-Pin PWM',
    plugDesc: 'Từ Tháp tản nhiệt → Header CPU_FAN',
    isPlugged: (s) => s.wireCpuFanPlugged,
  },
  {
    id: 'wireFrontPanel',
    name: 'Dây 5: Cụm F_PANEL + USB 3.0',
    plugDesc: 'Nút Power (PWR_SW) + USB 3.0 xanh',
    isPlugged: (s) => s.frontPanelWired,
  },
  {
    id: 'wireHdmi',
    name: 'Dây 6: Cáp Màn hình HDMI',
    plugDesc: 'Mặt sau Card RTX → Màn hình Gaming 24"',
    isPlugged: (s) => s.hdmiPlugged,
  },
];

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        const std = m as THREE.MeshStandardMaterial;
        if (std.map) std.map.dispose();
        m.dispose();
      }
    }
  });
}

export default function PcBuilder3DLab({ onLabComplete }: { onLabComplete?: () => void }) {
  const [state, setState] = useState<AssemblyState>(getDefaultAssemblyState);
  const [trayTab, setTrayTab] = useState<'parts' | 'wires'>('parts');
  const [showSideGlass, setShowSideGlass] = useState(false);
  const [powerAttempted, setPowerAttempted] = useState(false);
  const [biosXmpOn, setBiosXmpOn] = useState(false);
  const [inspectPart, setInspectPart] = useState<InspectTargetId | null>(null);
  const [draggedToken, setDraggedToken] = useState<string | null>(null);
  const [dragOverCase, setDragOverCase] = useState(false);
  const [heldWire, setHeldWire] = useState<WireActionId | null>(null);
  const [hoverHoleId, setHoverHoleId] = useState<SocketHoleId | null>(null);
  const [wireFeedback, setWireFeedback] = useState<{ kind: 'ok' | 'warn' | 'err'; text: string } | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [pins, setPins] = useState<ProjectedPartPin[]>([]);
  const [socketHoles, setSocketHoles] = useState<ProjectedSocketHole[]>([]);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const bootResult = useMemo(() => evaluatePcAssembly(state), [state]);

  const installPartSmart = (partId: Exclude<AssemblyPartId, 'cables'>) => {
    setPowerAttempted(false);
    setState((prev) => {
      const next: AssemblyState = {
        ...prev,
        installed: { ...prev.installed, [partId]: true },
      };
      if (partId === 'cpu') next.thermalPasteApplied = true;
      if (partId === 'cooler') next.coolerPeelRemoved = true;
      if (partId === 'ram') next.ramDualChannel = true;
      if (partId === 'psu') next.psuSwitchOn = true;
      return next;
    });
  };

  const toggleWirePlug = (wireId: WireActionId, plugged: boolean, hdmiGpu = true) => {
    setPowerAttempted(false);
    setState((prev) => {
      const next = { ...prev, installed: { ...prev.installed } };
      switch (wireId) {
        case 'wire24Pin':
          next.installed.cables = plugged;
          break;
        case 'wireCpu8Pin':
          next.cpu8PinPlugged = plugged;
          break;
        case 'wireGpuPcie':
          next.gpuPowerPlugged = plugged;
          break;
        case 'wireCpuFan':
          next.wireCpuFanPlugged = plugged;
          break;
        case 'wireFrontPanel':
          next.frontPanelWired = plugged;
          break;
        case 'wireHdmi':
          next.hdmiPlugged = plugged;
          next.hdmiInGpu = hdmiGpu;
          break;
      }
      return next;
    });
  };

  const attemptPlugIntoHole = (wireId: WireActionId, targetHoleId: SocketHoleId) => {
    const outcome = evaluateWireDrop(wireId, targetHoleId);
    if (!outcome.accepted) {
      setWireFeedback({ kind: 'err', text: outcome.message });
      return;
    }
    toggleWirePlug(wireId, true, targetHoleId === 'wireHdmiGpu');
    setHeldWire(null);
    setWireFeedback({ kind: outcome.warning ? 'warn' : 'ok', text: outcome.message });
  };

  const handleDropTokenOnBackdrop = (token: string) => {
    if (!token) return;
    if (token.startsWith('wire:')) {
      setWireFeedback({
        kind: 'err',
        text: 'Chưa trúng lỗ cắm! Hãy kéo đầu dây thả TRỰC TIẾP vào vòng tròn Lỗ cắm đang phát sáng trên Mainboard / GPU / Mặt sau Case.',
      });
      return;
    }
    installPartSmart(token as Exclude<AssemblyPartId, 'cables'>);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return undefined;
    }

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 480;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060b19);
    scene.fog = new THREE.FogExp2(0x060b19, 0.015);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(-4.2, 4.6, 11.6);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0.8, 2.7, -0.2);
    controls.minDistance = 4.2;
    controls.maxDistance = 20;
    controls.update();
    controlsRef.current = controls;

    const ambient = new THREE.AmbientLight(0xe2e8f0, 1.05);
    scene.add(ambient);

    const frontKey = new THREE.DirectionalLight(0xffffff, 1.35);
    frontKey.position.set(5, 10, 11);
    scene.add(frontKey);

    const interiorLight = new THREE.PointLight(0x38bdf8, 1.45, 14);
    interiorLight.position.set(0, 4.2, 2.8);
    scene.add(interiorLight);

    const built = buildPcScene3D(state, bootResult, showSideGlass);
    scene.add(built.root);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const cw = container.clientWidth || 640;
      const ch = container.clientHeight || 480;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    });
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    let frame = 0;
    const poweredSpin =
      state.installed.psu &&
      state.psuSwitchOn &&
      state.installed.cables &&
      state.frontPanelWired &&
      (bootResult.booted || bootResult.ezDebugLed !== 'NONE');

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = clock.getDelta();
      const elapsed = clock.getElapsedTime();
      controls.update();

      if (poweredSpin) {
        built.spinningFans.forEach((rotor) => {
          rotor.rotation.z -= dt * 11;
        });
        built.rgbMeshes.forEach((mesh, idx) => {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.emissiveIntensity = 0.6 + 0.5 * Math.sin(elapsed * 3.5 + idx);
        });
      }

      // Pulse target socket beacons where cables still need plugging
      built.socketBeacons.forEach((b, idx) => {
        const s = 0.9 + 0.28 * Math.sin(elapsed * 5 + idx);
        b.scale.set(s, s, 1);
      });

      if (frame % 3 === 0) {
        const cw = container.clientWidth || 640;
        const ch = container.clientHeight || 480;
        const projected: ProjectedPartPin[] = built.anchors.map((a) => {
          const v = a.position.clone().project(camera);
          return {
            ...a,
            x: (v.x * 0.5 + 0.5) * cw,
            y: (-v.y * 0.5 + 0.5) * ch,
            visible: v.z < 1 && v.x >= -1 && v.x <= 1 && v.y >= -1 && v.y <= 1,
          };
        });
        setPins(projected);

        const projectedHoles: ProjectedSocketHole[] = built.socketHoles.map((s) => {
          const v = s.position.clone().project(camera);
          return {
            ...s,
            x: (v.x * 0.5 + 0.5) * cw,
            y: (-v.y * 0.5 + 0.5) * ch,
            visible: v.z < 1 && v.x >= -1 && v.x <= 1 && v.y >= -1 && v.y <= 1,
          };
        });
        setSocketHoles(projectedHoles);
      }
      frame += 1;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      disposeObject3D(scene);
      renderer.dispose();
    };
  }, [state, bootResult, showSideGlass]);

  const handleCameraPreset = (preset: 'desk' | 'inside' | 'rear') => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    if (preset === 'desk') {
      ctrl.target.set(0.8, 2.7, -0.2);
      cam.position.set(-4.2, 4.6, 11.6);
    } else if (preset === 'inside') {
      ctrl.target.set(-0.7, 3.1, -0.2);
      cam.position.set(-0.3, 3.4, 7.2);
    } else {
      ctrl.target.set(-0.8, 2.7, -0.3);
      cam.position.set(-8.6, 3.6, 2.6);
    }
    ctrl.update();
  };

  const adjustZoom = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const offset = cam.position.clone().sub(ctrl.target).multiplyScalar(factor);
    if (offset.length() >= 4 && offset.length() <= 20) {
      cam.position.copy(ctrl.target).add(offset);
      ctrl.update();
    }
  };

  const handlePowerOn = () => {
    setPowerAttempted(true);
    if (bootResult.booted && bootResult.score === 100) {
      onLabComplete?.();
    }
  };

  const handleBuildPerfect = () => {
    setState(getCompleteAssemblyState());
    setPowerAttempted(true);
    onLabComplete?.();
  };

  const handleResetCase = () => {
    setState(getDefaultAssemblyState());
    setPowerAttempted(false);
    setBiosXmpOn(false);
    setHeldWire(null);
    setWireFeedback(null);
  };

  const showSocketTargets = trayTab === 'wires' || heldWire !== null || Boolean(draggedToken?.startsWith('wire:'));

  const partsInstalledCount = HARDWARE_TRAY.filter((p) => state.installed[p.id]).length;
  const wiresPluggedCount = WIRE_TRAY.filter((w) => w.isPlugged(state)).length;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-sky-500" />
            Xưởng Lắp Ráp PC 3D Thực tế (Linh kiện Chi tiết • Cắm từng Dây thật • Màn hình BIOS)
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Lắp <strong>7 linh kiện</strong> ở Tab 1 → Chuyển sang Tab 2 <strong>cắm đủ 6 sợi dây nguồn &amp; HDMI</strong>{' '}
            vào các vòng sáng mục tiêu trong Case → Bấm <strong>Nút Nguồn Case</strong> để xem màn hình 3D bên phải
            lên BIOS!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-500/30">
            Linh kiện: {partsInstalledCount}/7
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30">
            Cắm dây: {wiresPluggedCount}/6
          </span>
          <button
            type="button"
            onClick={handleResetCase}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-rose-500"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Tháo hết làm lại
          </button>
        </div>
      </div>

      {/* Camera & View Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-900 border border-slate-800 px-4 py-2.5 text-xs text-slate-200">
        <div className="flex items-center gap-2">
          <Hand className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            <strong>Chuột trái</strong> xoay 360° • <strong>Cuộn</strong> soi chân cắm • Vòng tròn nhấp nháy trong Case là
            chân cắm đang chờ nối dây!
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowSideGlass((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${
              showSideGlass ? 'bg-sky-500 text-white' : 'bg-slate-800 hover:bg-slate-700 text-emerald-300'
            }`}
          >
            {showSideGlass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showSideGlass ? 'Đang đóng kính' : 'Mở kính hông'}
          </button>
          <button
            type="button"
            onClick={() => handleCameraPreset('desk')}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            Case &amp; Màn hình
          </button>
          <button
            type="button"
            onClick={() => handleCameraPreset('inside')}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 font-medium"
          >
            Soi kỹ Mainboard
          </button>
          <button
            type="button"
            onClick={() => handleCameraPreset('rear')}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-medium"
          >
            Mặt sau (PSU/HDMI)
          </button>
          <button
            type="button"
            aria-label="Phóng to 3D"
            onClick={() => adjustZoom(0.84)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            aria-label="Thu nhỏ 3D"
            onClick={() => adjustZoom(1.2)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main 3D Case + Monitor Viewport & Hardware/Wire Tray */}
      <div className="grid gap-4 xl:grid-cols-12 items-start">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOverCase(true);
          }}
          onDragLeave={() => setDragOverCase(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOverCase(false);
            const raw = e.dataTransfer.getData('text/plain') || draggedToken || '';
            handleDropTokenOnBackdrop(raw);
            setDraggedToken(null);
          }}
          className={`xl:col-span-7 relative h-[460px] sm:h-[520px] rounded-2xl border-2 overflow-hidden bg-slate-950 transition ${
            dragOverCase ? 'border-cyan-400 ring-4 ring-cyan-500/30' : 'border-slate-800'
          }`}
        >
          {webglError ? (
            <div className="h-full flex items-center justify-center p-6 text-sm text-slate-300 text-center">
              Trình duyệt chưa hỗ trợ WebGL 3D. Hãy bấm lắp các món bên cạnh rồi bấm Bật nguồn để kiểm tra!
            </div>
          ) : (
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          )}

          {/* Projected Interactive Pins OR Socket Hole Drop Targets */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {!showSocketTargets &&
              pins.map((pin) => {
                if (!pin.visible) return null;
                const isWarn =
                  pin.sub.includes('!') ||
                  pin.sub.includes('Single') ||
                  pin.sub.includes('Thiếu') ||
                  pin.sub.includes('Chưa');
                return (
                  <button
                    key={pin.partId}
                    type="button"
                    onClick={() => setInspectPart(pin.partId)}
                    style={{ left: `${pin.x}px`, top: `${pin.y}px`, transform: 'translate(-50%, -100%)' }}
                    className={`pointer-events-auto absolute px-2 py-1 rounded-lg border text-left shadow-lg backdrop-blur-md transition hover:scale-105 ${
                      isWarn
                        ? 'bg-amber-950/90 border-amber-400 text-amber-100'
                        : 'bg-slate-900/85 border-cyan-500/50 text-white'
                    }`}
                  >
                    <div className="flex items-center gap-1 text-[10px] font-bold whitespace-nowrap">
                      <Settings className="w-2.5 h-2.5 text-sky-400" />
                      {pin.label}
                    </div>
                    <div className={`text-[9px] whitespace-nowrap ${isWarn ? 'text-amber-300' : 'text-cyan-300'}`}>
                      {pin.sub}
                    </div>
                  </button>
                );
              })}

            {showSocketTargets &&
              socketHoles.map((hole) => {
                if (!hole.visible) return null;
                const isHovered = hoverHoleId === hole.holeId;
                return (
                  <div
                    key={hole.holeId}
                    data-socket-hole={hole.holeId}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setHoverHoleId(hole.holeId);
                    }}
                    onDragLeave={() => setHoverHoleId((prev) => (prev === hole.holeId ? null : prev))}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setHoverHoleId(null);
                      setDragOverCase(false);
                      const raw = e.dataTransfer.getData('text/plain') || draggedToken || '';
                      setDraggedToken(null);
                      if (raw.startsWith('wire:')) {
                        attemptPlugIntoHole(raw.replace('wire:', '') as WireActionId, hole.holeId);
                      } else if (heldWire) {
                        attemptPlugIntoHole(heldWire, hole.holeId);
                      }
                    }}
                    onClick={() => {
                      if (heldWire) {
                        attemptPlugIntoHole(heldWire, hole.holeId);
                      } else {
                        setWireFeedback({
                          kind: 'warn',
                          text: `Đây là "${hole.label}" (${hole.shortHint}). Hãy chọn "Cầm đầu dây" hoặc kéo sợi dây bên phải thả thẳng vào lỗ này!`,
                        });
                      }
                    }}
                    style={{ left: `${hole.x}px`, top: `${hole.y}px`, transform: 'translate(-50%, -50%)' }}
                    className={`pointer-events-auto absolute px-2 py-1 rounded-full border-2 text-center shadow-xl backdrop-blur-md transition cursor-pointer ${
                      hole.plugged
                        ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
                        : isHovered || heldWire
                          ? 'bg-amber-500/95 border-white text-slate-950 scale-110 ring-4 ring-amber-400/50'
                          : 'bg-slate-900/90 border-amber-400 text-amber-200 hover:scale-105'
                    }`}
                  >
                    <div className="text-[10px] font-extrabold whitespace-nowrap leading-tight">
                      {hole.plugged ? '✓ ' : '◎ '}
                      {hole.label}
                    </div>
                  </div>
                );
              })}
          </div>

          {dragOverCase && draggedToken && !draggedToken.startsWith('wire:') && (
            <div className="pointer-events-none absolute inset-0 bg-cyan-500/15 flex items-center justify-center">
              <div className="px-4 py-2 rounded-xl bg-slate-950/95 border border-cyan-400 text-cyan-300 text-sm font-bold shadow-2xl">
                Thả vào đây để lắp linh kiện vào Case 3D!
              </div>
            </div>
          )}

          {partsInstalledCount === 0 && (
            <div className="pointer-events-none absolute top-3 left-3 px-3 py-1.5 rounded-xl bg-slate-950/90 border border-slate-700 text-xs text-slate-300">
              Bước 1: Kéo <strong>1. Mainboard B760M</strong> từ bên phải vào Thùng Case 3D!
            </div>
          )}
        </div>

        {/* Right: 2-Tab Assembly Tray (7 Hardware Parts + 6 Individual Cables) */}
        <div className="xl:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-200/80 dark:bg-slate-900 flex-1">
              <button
                type="button"
                onClick={() => setTrayTab('parts')}
                className={`py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 ${
                  trayTab === 'parts' ? 'bg-sky-500 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Cpu className="w-3.5 h-3.5" /> Linh kiện ({partsInstalledCount}/7)
              </button>
              <button
                type="button"
                onClick={() => setTrayTab('wires')}
                className={`py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 ${
                  trayTab === 'wires' ? 'bg-amber-500 text-slate-950' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Cable className="w-3.5 h-3.5" /> Cắm Dây ({wiresPluggedCount}/6)
              </button>
            </div>
            <button
              type="button"
              onClick={handleBuildPerfect}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 text-[11px] font-bold hover:bg-amber-500/25 shrink-0"
            >
              <Sparkles className="w-3 h-3" /> Lắp nhanh 100%
            </button>
          </div>

          {trayTab === 'parts' ? (
            <div className="space-y-2 max-h-[385px] overflow-y-auto pr-1">
              {HARDWARE_TRAY.map((item) => {
                const isInstalled = state.installed[item.id];
                return (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={(e) => {
                      setDraggedToken(item.id);
                      e.dataTransfer.setData('text/plain', item.id);
                    }}
                    onDragEnd={() => {
                      setDraggedToken(null);
                      setDragOverCase(false);
                    }}
                    className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border transition cursor-grab active:cursor-grabbing ${
                      isInstalled
                        ? 'border-emerald-500/50 bg-emerald-500/10'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-400'
                    }`}
                  >
                    <div
                      onClick={() => (isInstalled ? setInspectPart(item.id) : installPartSmart(item.id))}
                      className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer"
                    >
                      <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-slate-900 dark:text-white truncate">{item.name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{item.shortDesc}</div>
                      </div>
                    </div>
                    {isInstalled ? (
                      <button
                        type="button"
                        onClick={() => setInspectPart(item.id)}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 text-sky-300 text-[11px] font-bold inline-flex items-center gap-1 hover:bg-sky-500 hover:text-white shrink-0"
                      >
                        <Wrench className="w-3 h-3" /> Chỉnh
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => installPartSmart(item.id)}
                        className="px-2.5 py-1 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-[11px] font-bold shrink-0"
                      >
                        Lắp vào
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2 max-h-[385px] overflow-y-auto pr-1">
              {socketHoles.length === 0 && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300">
                  Hãy lắp ít nhất <strong>Mainboard</strong> ở Tab Linh kiện để lộ ra các lỗ chân cắm dây trên bo mạch!
                </div>
              )}

              {wireFeedback && (
                <div
                  className={`p-2.5 rounded-xl border text-xs font-medium ${
                    wireFeedback.kind === 'ok'
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-200'
                      : wireFeedback.kind === 'warn'
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-800 dark:text-amber-200'
                        : 'bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-200'
                  }`}
                >
                  {wireFeedback.text}
                </div>
              )}

              {heldWire && (
                <div className="p-2.5 rounded-xl bg-sky-500/15 border border-sky-500/40 text-xs text-sky-700 dark:text-sky-200 font-semibold flex items-center justify-between gap-2">
                  <span>Đang cầm dây — hãy bấm vào đúng lỗ tròn ◎ trên mô hình 3D!</span>
                  <button
                    type="button"
                    onClick={() => setHeldWire(null)}
                    className="px-2 py-0.5 rounded bg-slate-800 text-white text-[10px]"
                  >
                    Thả tay
                  </button>
                </div>
              )}

              {WIRE_TRAY.map((wire) => {
                const plugged = wire.isPlugged(state);
                const isHolding = heldWire === wire.id;
                return (
                  <div
                    key={wire.id}
                    draggable={!plugged}
                    onDragStart={(e) => {
                      const tok = `wire:${wire.id}`;
                      setDraggedToken(tok);
                      setHeldWire(wire.id);
                      e.dataTransfer.setData('text/plain', tok);
                    }}
                    onDragEnd={() => {
                      setDraggedToken(null);
                      setHoverHoleId(null);
                      setDragOverCase(false);
                    }}
                    onClick={() => {
                      if (plugged) {
                        toggleWirePlug(wire.id, false);
                        setWireFeedback({ kind: 'warn', text: `Đã rút ${wire.name} ra khỏi lỗ cắm.` });
                      } else {
                        setHeldWire(isHolding ? null : wire.id);
                      }
                    }}
                    className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border transition cursor-grab active:cursor-grabbing ${
                      plugged
                        ? 'border-emerald-500/50 bg-emerald-500/10'
                        : isHolding
                          ? 'border-sky-500 bg-sky-500/15 ring-2 ring-sky-500/30'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-amber-400'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <GripVertical className="w-4 h-4 text-amber-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-slate-900 dark:text-white truncate">{wire.name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{wire.plugDesc}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectPart(wire.id);
                        }}
                        title="Xem hình vật lý các lỗ chân cắm của dây này"
                        className="px-2 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-sky-500 text-sky-300 hover:text-white text-[11px] font-bold inline-flex items-center gap-1 transition"
                      >
                        <Search className="w-3 h-3" /> Soi lỗ
                      </button>
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${
                          plugged
                            ? 'bg-emerald-500 text-slate-950'
                            : isHolding
                              ? 'bg-sky-500 text-white'
                              : 'bg-amber-500 text-slate-950'
                        }`}
                      >
                        {plugged ? 'Rút dây' : isHolding ? 'Đang cầm...' : 'Kéo / Cầm'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Power On */}
          <button
            type="button"
            onClick={handlePowerOn}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
          >
            <Power className="w-4 h-4" />
            Bấm Nút Nguồn Case (POWER ON &amp; Boot BIOS)
          </button>
        </div>
      </div>

      {/* Live Boot / BIOS Simulation Result */}
      {powerAttempted && (
        <div
          className={`rounded-2xl border p-5 space-y-4 ${
            bootResult.booted && bootResult.score === 100
              ? 'border-emerald-500/40 bg-emerald-500/10'
              : 'border-amber-500/40 bg-amber-500/10'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold text-base text-slate-900 dark:text-white">{bootResult.headline}</div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold text-white ${
                bootResult.score === 100 ? 'bg-emerald-600' : 'bg-rose-600'
              }`}
            >
              {bootResult.score} / 100 điểm
            </span>
          </div>

          {bootResult.booted && (
            <div className="rounded-2xl bg-slate-950 border-2 border-cyan-500/50 p-4 text-slate-100 font-mono text-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                <span className="font-bold text-cyan-400 flex items-center gap-1.5">
                  <Monitor className="w-4 h-4" /> UEFI BIOS UTILITY — EZ MODE (ĐANG HIỂN THỊ TRÊN MÀN HÌNH 3D!)
                </span>
                <span className="text-emerald-400 font-bold">POST OK • CPU {bootResult.tempC}°C</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1 text-slate-300">
                  <div>CPU: Intel Core i5-14400F (LGA1700)</div>
                  <div>Memory: {bootResult.ramModeLabel}</div>
                  <div>Storage: NVMe SSD M.2 1000GB (UEFI GPT)</div>
                  <div>Graphics: NVIDIA GeForce RTX 4060 (PCIe x16)</div>
                </div>
                <div className="flex flex-col justify-between gap-2 bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <div className="text-amber-300 font-bold">
                    X.M.P Profile: {biosXmpOn ? 'Profile 1 (DDR5-6000 ENABLED)' : 'Disabled (Mặc định 4800MHz)'}
                  </div>
                  <button
                    type="button"
                    onClick={() => setBiosXmpOn((v) => !v)}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs ${
                      biosXmpOn ? 'bg-emerald-500 text-slate-950' : 'bg-sky-500 text-white hover:bg-sky-400'
                    }`}
                  >
                    {biosXmpOn ? 'Đã bật XMP đạt tốc độ tối đa!' : 'Bấm bật XMP RAM ngay trong BIOS'}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-2 sm:grid-cols-2">
            {bootResult.checks.map((c) => (
              <div
                key={c.label}
                className="flex items-start gap-2.5 p-3 rounded-xl bg-white/90 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800"
              >
                {c.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{c.label}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{c.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <PartInspectorModal
        partId={inspectPart}
        state={state}
        onChangeState={(next) => {
          setState(next);
          setPowerAttempted(false);
        }}
        onClose={() => setInspectPart(null)}
      />
    </div>
  );
}
