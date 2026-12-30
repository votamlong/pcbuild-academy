import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  GripVertical,
  Hand,
  Monitor,
  Power,
  RotateCcw,
  Settings,
  Sparkles,
  Wrench,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  evaluatePcAssembly,
  getCompleteAssemblyState,
  getDefaultAssemblyState,
  type AssemblyPartId,
  type AssemblyState,
} from '../../data/pcCatalog';
import { buildPcScene3D, type PcPinAnchor } from './three/pcSceneBuilder';
import { PartInspectorModal } from './PartInspectorModal';

interface ProjectedPartPin extends PcPinAnchor {
  x: number;
  y: number;
  visible: boolean;
}

const PART_TRAY: { id: AssemblyPartId; name: string; stepTag: string; shortDesc: string }[] = [
  { id: 'mainboard', name: '1. Mainboard B760M', stepTag: 'Bước 1', shortDesc: 'Bo mạch chủ Socket LGA1700' },
  { id: 'cpu', name: '2. CPU Intel + Keo', stepTag: 'Bước 2', shortDesc: 'Vi xử lý + hạt keo tản nhiệt' },
  { id: 'cooler', name: '3. Tản nhiệt CPU Tháp', stepTag: 'Bước 3', shortDesc: 'Quạt 120mm (Nhớ bóc seal đáy!)' },
  { id: 'ram', name: '4. 2x Thanh RAM DDR5', stepTag: 'Bước 4', shortDesc: 'Cắm đúng khe A2 + B2 Dual-Channel' },
  { id: 'nvme', name: '5. Ổ cứng SSD NVMe M.2', stepTag: 'Bước 5', shortDesc: 'Ổ 1TB Gen4 x4 gắn trên Mainboard' },
  { id: 'psu', name: '6. Bộ nguồn PSU 750W', stepTag: 'Bước 6', shortDesc: 'Nguồn 80 Plus (Bật công tắc sau I)' },
  { id: 'cables', name: '7. Bộ dây nguồn + F_PANEL', stepTag: 'Bước 7', shortDesc: '24-Pin + 8-Pin CPU + PWR_SW' },
  { id: 'gpu', name: '8. Card Đồ họa RTX + HDMI', stepTag: 'Bước 8', shortDesc: 'Khe PCIe x16 + Nguồn PCIe + HDMI' },
];

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) m.dispose();
    }
  });
}

export default function PcBuilder3DLab({ onLabComplete }: { onLabComplete?: () => void }) {
  const [state, setState] = useState<AssemblyState>(getDefaultAssemblyState);
  const [showSideGlass, setShowSideGlass] = useState(false);
  const [powerAttempted, setPowerAttempted] = useState(false);
  const [biosXmpOn, setBiosXmpOn] = useState(false);
  const [inspectPart, setInspectPart] = useState<AssemblyPartId | null>(null);
  const [draggedPart, setDraggedPart] = useState<AssemblyPartId | null>(null);
  const [dragOverCase, setDragOverCase] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [pins, setPins] = useState<ProjectedPartPin[]>([]);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const bootResult = useMemo(() => evaluatePcAssembly(state), [state]);

  const installPartSmart = (partId: AssemblyPartId) => {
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
      if (partId === 'cables') {
        next.cpu8PinPlugged = true;
        next.frontPanelWired = true;
      }
      if (partId === 'gpu') {
        next.gpuPowerPlugged = true;
        next.hdmiInGpu = true;
      }
      return next;
    });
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
    scene.fog = new THREE.FogExp2(0x060b19, 0.02);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(1.6, 4.1, 9.2);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(-0.2, 2.9, -0.1);
    controls.minDistance = 4.2;
    controls.maxDistance = 18;
    controls.update();
    controlsRef.current = controls;

    // Bright studio workbench lighting so inside of PC case is crystal clear!
    const ambient = new THREE.AmbientLight(0xe2e8f0, 1.05);
    scene.add(ambient);

    const frontKey = new THREE.DirectionalLight(0xffffff, 1.35);
    frontKey.position.set(5, 9, 10);
    scene.add(frontKey);

    const interiorLight = new THREE.PointLight(0x38bdf8, 1.4, 14);
    interiorLight.position.set(0.5, 4.2, 2.6);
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

  const handleCameraPreset = (preset: 'inside' | 'rear' | 'angle') => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    ctrl.target.set(-0.2, 2.9, -0.1);
    if (preset === 'inside') {
      cam.position.set(0.2, 3.2, 8.6);
    } else if (preset === 'rear') {
      cam.position.set(-8.2, 3.5, 2.0);
    } else {
      cam.position.set(4.5, 4.4, 8.4);
    }
    ctrl.update();
  };

  const adjustZoom = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const offset = cam.position.clone().sub(ctrl.target).multiplyScalar(factor);
    if (offset.length() >= 4 && offset.length() <= 18) {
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
  };

  const installedCount = (Object.keys(state.installed) as AssemblyPartId[]).filter(
    (k) => state.installed[k],
  ).length;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-sky-500" />
            Xưởng Lắp Ráp PC 3D Thực tế (Kéo Thả • Mở Linh kiện • Boot BIOS)
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Kéo từng linh kiện bên phải thả vào Thùng Case 3D (hoặc bấm để gắn), bấm vào tên từng bộ phận để chỉnh chi
            tiết rồi bấm <strong>Nút Nguồn Case</strong> kiểm tra máy có lên hình BIOS không!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-500/30">
            Đã gắn: {installedCount}/8 linh kiện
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
            <strong>Chuột trái</strong> xoay góc 3D • <strong>Cuộn</strong> zoom • <strong>Bấm nhãn linh kiện</strong>{' '}
            trong Case để xem chân cắm &amp; sửa lỗi thật!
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
            {showSideGlass ? 'Đang đóng kính Case' : 'Đã tháo kính hông'}
          </button>
          <button
            type="button"
            onClick={() => handleCameraPreset('inside')}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 font-medium"
          >
            Nhìn thẳng Main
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
            onClick={() => handleCameraPreset('angle')}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            Góc chéo 3D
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

      {/* Main 3D Case Viewport + Hardware Tray */}
      <div className="grid gap-4 xl:grid-cols-12 items-start">
        {/* 3D Canvas */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOverCase(true);
          }}
          onDragLeave={() => setDragOverCase(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOverCase(false);
            const raw = e.dataTransfer.getData('text/plain') as AssemblyPartId;
            const part = raw || draggedPart;
            if (part) installPartSmart(part);
            setDraggedPart(null);
          }}
          className={`xl:col-span-7 relative h-[450px] sm:h-[510px] rounded-2xl border-2 overflow-hidden bg-slate-950 transition ${
            dragOverCase ? 'border-cyan-400 ring-4 ring-cyan-500/30' : 'border-slate-800'
          }`}
        >
          {webglError ? (
            <div className="h-full flex items-center justify-center p-6 text-sm text-slate-300 text-center">
              Trình duyệt chưa hỗ trợ WebGL để hiển thị Thùng máy 3D. Hãy bấm vào các linh kiện ở khay bên cạnh để lắp và
              kiểm tra Boot BIOS!
            </div>
          ) : (
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          )}

          {/* Projected Interactive Clickable Pins */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {pins.map((pin) => {
              if (!pin.visible) return null;
              const isWarn =
                pin.sub.includes('!') || pin.sub.includes('Single') || pin.sub.includes('Thiếu') || pin.sub.includes('Chưa');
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
          </div>

          {dragOverCase && (
            <div className="pointer-events-none absolute inset-0 bg-cyan-500/15 flex items-center justify-center">
              <div className="px-4 py-2 rounded-xl bg-slate-950/95 border border-cyan-400 text-cyan-300 text-sm font-bold shadow-2xl">
                Thả vào đây để lắp linh kiện vào Thùng máy 3D!
              </div>
            </div>
          )}

          {installedCount === 0 && (
            <div className="pointer-events-none absolute top-3 left-3 px-3 py-1.5 rounded-xl bg-slate-950/90 border border-slate-700 text-xs text-slate-300">
              Thùng Case rỗng đang chờ lắp — hãy kéo <strong>1. Mainboard</strong> vào đầu tiên!
            </div>
          )}
        </div>

        {/* Right: Draggable 8 Hardware Parts + Inspect Button */}
        <div className="xl:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">Kho Linh kiện 3D (Kéo thả / Bấm lắp)</h4>
            <button
              type="button"
              onClick={handleBuildPerfect}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300 text-[11px] font-bold hover:bg-amber-500/25"
            >
              <Sparkles className="w-3 h-3" /> Lắp nhanh 100%
            </button>
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {PART_TRAY.map((item) => {
              const isInstalled = state.installed[item.id];
              return (
                <div
                  key={item.id}
                  draggable
                  onDragStart={(e) => {
                    setDraggedPart(item.id);
                    e.dataTransfer.setData('text/plain', item.id);
                  }}
                  onDragEnd={() => {
                    setDraggedPart(null);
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

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isInstalled ? (
                      <button
                        type="button"
                        onClick={() => setInspectPart(item.id)}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 text-sky-300 text-[11px] font-bold inline-flex items-center gap-1 hover:bg-sky-500 hover:text-white transition"
                      >
                        <Wrench className="w-3 h-3" /> Chỉnh
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => installPartSmart(item.id)}
                        className="px-2.5 py-1 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-[11px] font-bold"
                      >
                        Lắp vào
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Big Case Power On Button */}
          <button
            type="button"
            onClick={handlePowerOn}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition"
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

          {/* Interactive Mini UEFI BIOS Monitor when Booted */}
          {bootResult.booted && (
            <div className="rounded-2xl bg-slate-950 border-2 border-cyan-500/50 p-4 text-slate-100 font-mono text-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                <span className="font-bold text-cyan-400 flex items-center gap-1.5">
                  <Monitor className="w-4 h-4" /> UEFI BIOS UTILITY — EZ MODE (NHẤN DEL ĐỂ CÀI ĐẶT)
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
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs transition ${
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

      {/* Modal Inspecting Real Part */}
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
