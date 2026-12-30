import { useState } from 'react';
import {
  AlertTriangle,
  Cable,
  CheckCircle2,
  Cpu,
  HardDrive,
  Info,
  MemoryStick,
  Power,
  Wrench,
  X,
} from 'lucide-react';
import type { AssemblyPartId, AssemblyState, WireActionId } from '../../data/pcCatalog';
import { PhysicalDiagramSvg, type InspectTargetId } from './PhysicalDiagramSvg';

interface PartInspectorModalProps {
  partId: InspectTargetId | null;
  state: AssemblyState;
  onChangeState: (next: AssemblyState) => void;
  onClose: () => void;
}

const PART_INFO: Record<
  InspectTargetId,
  { title: string; spec: string; kidGuide: string; connectorHint: string }
> = {
  mainboard: {
    title: 'Bo mạch chủ Mainboard B760M / Z790',
    spec: 'Socket LGA1700 • 4 Khe RAM DIMM • 2 Khe PCIe x16 • 2 Khe M.2 NVMe',
    kidGuide: 'Tấm bản mạch lớn đóng vai trò "xương sống" kết nối CPU, RAM, SSD, Card màn hình và Nguồn.',
    connectorHint: 'Bắt đủ 6–9 ốc lên trụ đồng Standoffs tránh chập đáy bo mạch vào vỏ sắt Case.',
  },
  cpu: {
    title: 'Vi xử lý CPU Intel Core i5 / i7 (LGA1700)',
    spec: 'Socket LGA1700 • Mũi tên vàng Pin 1 góc dưới trái • Keo tản nhiệt lưng IHS',
    kidGuide: 'Bộ não thực hiện mọi phép tính. Nhớ căn tam giác vàng khớp góc Socket, không chạm tay lên chân kim!',
    connectorHint: 'Phải bôi 1 hạt đậu keo tản nhiệt lên lưng CPU trước khi úp Tản nhiệt lên trên.',
  },
  cooler: {
    title: 'Tháp Tản nhiệt Khí 4 Ống đồng + Quạt PWM',
    spec: 'Đế đồng tiếp xúc trực tiếp • Quạt 120mm cắm vào CPU_FAN • Ống dẫn nhiệt',
    kidGuide: 'Hút khí nóng ra khỏi CPU. Lỗi kinh điển nhất là QUÊN bóc tấm nilon bảo vệ trong suốt ở mặt đáy!',
    connectorHint: 'Gió thổi xuyên lá nhôm hướng ra quạt xả mặt sau Case.',
  },
  ram: {
    title: 'Bộ nhớ RAM 32GB (2 × 16GB) DDR5-6000 RGB',
    spec: '288-Pin • Rãnh khuyết chống cắm ngược • Khe chuẩn Dual-Channel A2 + B2',
    kidGuide: 'Bàn làm việc tạm của máy tính. Cắm 2 thanh cách 1 khe (A2 + B2) giúp băng thông nhanh gấp đôi!',
    connectorHint: 'Mở ngàm nhựa trước khi ấn dứt khoát hai đầu tới khi nghe tiếng "Tách!".',
  },
  nvme: {
    title: 'Ổ cứng SSD M.2 NVMe 1TB PCIe Gen4 x4',
    spec: 'Kích thước M.2 2280 • Đọc ghi 7.000 MB/s • Cắm thẳng lên Mainboard không dây',
    kidGuide: 'Nơi cài đặt Windows 11, phần mềm và lưu trữ tài liệu, game không bị mất khi tắt máy.',
    connectorHint: 'Đưa nghiêng 30° vào khe M.2 rồi ép ngang xuống và vặn ốc nhỏ cố định.',
  },
  psu: {
    title: 'Bộ nguồn PSU 750W 80 Plus Gold',
    spec: 'Single Rail +12V • Công tắc nguồn I/O mặt sau • Quạt làm mát thông minh',
    kidGuide: 'Biến điện 220V từ ổ cắm tường thành điện sạch (+12V, +5V, +3.3V). Nhớ bật công tắc I ở mặt sau!',
    connectorHint: 'Đặt ở khoang riêng dưới đáy Case để quạt nguồn tự hút khí mát từ lưới đáy.',
  },
  cables: {
    title: 'Bộ Dây Cáp Nguồn & Dây Nút bấm Mặt trước (F_PANEL)',
    spec: '24-Pin ATX Mainboard • 4+4 Pin CPU EPS • Dây PWR_SW / RESET_SW',
    kidGuide: 'Hệ thống mạch máu dẫn điện từ Nguồn lên bo mạch và dẫn tín hiệu từ nút bấm Power.',
    connectorHint: 'Phân biệt rõ: 4+4 Pin là dây CPU (góc trên trái Main); tuyệt đối không nhầm sang dây VGA!',
  },
  gpu: {
    title: 'Card Đồ họa RTX Dual-Fan + Cổng Xuất Hình HDMI',
    spec: 'Khe PCIe 4.0 x16 (ngàm khóa đuôi) • Nguồn phụ 6+2 Pin PCIe • HDMI / DP',
    kidGuide: 'Chuyên xử lý hình ảnh 3D, Render Video và AI. Dây màn hình HDMI bắt buộc cắm vào Card rời này!',
    connectorHint: 'Kiểm tra đủ 3 việc: Vào khít khe PCIe x16 + Cắm dây 8-Pin PCIe + Cắm HDMI vào GPU.',
  },
  wire24Pin: {
    title: 'Cáp Nguồn Chính 24-Pin ATX (Bản to nhất)',
    spec: '2 Hàng × 12 Lỗ • Ngàm khóa nhựa bên hông • Đường điện +12V, +5V, +3.3V, PSON',
    kidGuide: 'Đây là sợi dây to nhất trong máy tính, cấp nguồn nuôi toàn bộ Mainboard, khe RAM và khe M.2.',
    connectorHint: 'Hướng mặt có ngàm khóa quay ra mép ngoài Mainboard rồi ấn chặt dọc khe 24-Pin bên phải.',
  },
  wireCpu8Pin: {
    title: 'Cáp Nguồn CPU EPS 8-Pin (Tách đôi 4+4 Pin)',
    spec: 'Hàng trên +12V Vàng • Hàng dưới GND Đen • Cắm góc trên trái Mainboard',
    kidGuide: 'Cung cấp dòng điện khỏe riêng cho CPU. Nếu quên sợi này máy bật quạt nhưng đèn CPU đỏ rực!',
    connectorHint: 'Lỗ vuông/vát ở hàng trên khác hoàn toàn cáp 6+2 VGA — KHÔNG bao giờ cố ép cắm nhầm!',
  },
  wireGpuPcie: {
    title: 'Cáp Nguồn Card Đồ họa 8-Pin PCIe (Tách 6+2 Pin)',
    spec: 'Hàng trên GND • Hàng dưới +12V (Ngược cực 4+4 CPU!) • Cắm cạnh trên RTX',
    kidGuide: 'Cung cấp thêm 150W điện cho Card RTX 4060 khi khe PCIe x16 chỉ cấp tối đa 75W.',
    connectorHint: 'Gộp nhánh 2-pin khớp ngàm bên hông cụm 6-pin rồi cắm vào đầu Card RTX.',
  },
  wireCpuFan: {
    title: 'Dây Quạt Tản nhiệt CPU 4-Pin PWM',
    spec: '4 Lỗ nhỏ (GND, +12V, Tacho RPM, PWM Control) • Gờ trượt chống ngược',
    kidGuide: 'Giúp quạt tháp tản nhiệt quay nhanh/chậm tự động theo độ nóng của CPU.',
    connectorHint: 'Cắm đúng vào 4 chân nhỏ có gờ nhựa ngay cạnh trên Socket CPU (CPU_FAN).',
  },
  wireFrontPanel: {
    title: 'Cụm Dây Mặt trước Case (9-Pin F_PANEL & USB 3.0)',
    spec: 'PWR_SW (Không cực) • RESET_SW • PLED+/HDD_LED+ • USB 3.0 19-Pin Xanh dương',
    kidGuide: 'Truyền tín hiệu từ nút bấm Power ngoài vỏ Case vào đánh thức Mainboard.',
    connectorHint: 'Cắm vào cụm pin góc dưới bên phải Mainboard (Chân 10 khuyết để định vị chiều).',
  },
  wireHdmi: {
    title: 'Cáp Xuất Hình Màn hình HDMI (19-Pin Hình Thang)',
    spec: 'Đầu cắm hình thang vát 2 góc dưới • Truyền hình ảnh 4K + Âm thanh ra Màn hình',
    kidGuide: 'Sợi dây dẫn hình ảnh từ máy tính ra màn hình. Trên PC có VGA rời phải cắm xuống Card RTX!',
    connectorHint: 'Cắm ở cổng ngang phía dưới (Card RTX); cắm nhầm lên lỗ Mainboard sẽ bị NO SIGNAL!',
  },
};

export function PartInspectorModal({ partId, state, onChangeState, onClose }: PartInspectorModalProps) {
  const [customTab, setCustomTab] = useState<'inspect' | 'tune'>('inspect');
  if (!partId) return null;

  const info = PART_INFO[partId];
  const isWireTarget = partId.startsWith('wire');
  const wirePluggedState: Record<WireActionId, boolean> = {
    wire24Pin: state.installed.cables,
    wireCpu8Pin: state.cpu8PinPlugged,
    wireGpuPcie: state.gpuPowerPlugged,
    wireCpuFan: state.wireCpuFanPlugged,
    wireFrontPanel: state.frontPanelWired,
    wireHdmi: state.hdmiPlugged,
  };
  const isInstalled = isWireTarget
    ? wirePluggedState[partId as WireActionId]
    : state.installed[partId as AssemblyPartId];

  const patch = (fields: Partial<AssemblyState>) => {
    onChangeState({ ...state, ...fields });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-5">
      <div className="w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 bg-slate-950 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-500/20 text-sky-400">
              {partId === 'cpu' && <Cpu className="w-5 h-5" />}
              {partId === 'ram' && <MemoryStick className="w-5 h-5" />}
              {partId === 'nvme' && <HardDrive className="w-5 h-5" />}
              {partId === 'psu' && <Power className="w-5 h-5" />}
              {partId === 'cables' && <Cable className="w-5 h-5" />}
              {(partId === 'gpu' || isWireTarget) && (
                <Cable className="w-5 h-5" />
              )}
              {(partId === 'mainboard' || partId === 'cooler') && <Wrench className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-bold text-base leading-tight">{info.title}</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">{info.spec}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ linh kiện"
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Plain Vietnamese Explanation for Kids */}
          <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/25 text-xs text-slate-700 dark:text-sky-100 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div>
                <strong>Dễ hiểu như đời thật:</strong> {info.kidGuide}
              </div>
              <div className="text-sky-600 dark:text-sky-300 font-medium">
                Mẹo kỹ thuật: {info.connectorHint}
              </div>
            </div>
          </div>

          {/* Toggle Inspect vs Tune */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCustomTab('inspect')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                customTab === 'inspect'
                  ? 'bg-sky-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Trạng thái lắp ráp &amp; Chân cắm
            </button>
            <button
              type="button"
              onClick={() => setCustomTab('tune')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                customTab === 'tune'
                  ? 'bg-sky-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Tinh chỉnh Kỹ thuật trên Linh kiện
            </button>
          </div>

          {customTab === 'inspect' ? (
            <div className="space-y-3 text-xs">
              <PhysicalDiagramSvg target={partId} state={state} />

              <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4 text-white flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-300">
                    {isWireTarget ? 'Trạng thái cắm dây vào lỗ:' : 'Tình trạng trong Thùng máy 3D:'}
                  </div>
                  <span
                    className={`mt-1 inline-block px-2.5 py-1 rounded-full font-bold ${
                      isInstalled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {isInstalled
                      ? isWireTarget
                        ? 'Đã cắm khít vào lỗ trên Case 3D'
                        : 'Đã gắn vào Case 3D'
                      : isWireTarget
                        ? 'Chưa cắm dây này'
                        : 'Chưa gắn vào Case'}
                  </span>
                </div>

                {!isWireTarget && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeState({
                        ...state,
                        installed: { ...state.installed, [partId]: !isInstalled },
                      })
                    }
                    className={`px-4 py-2 rounded-xl font-bold text-xs transition ${
                      isInstalled
                        ? 'bg-rose-600 hover:bg-rose-500 text-white'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    }`}
                  >
                    {isInstalled ? 'Tháo linh kiện khỏi Case' : 'Lắp ngay vào Thùng Case 3D'}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-xs">
              {partId === 'cpu' && (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">Tra keo tản nhiệt lên lưng CPU</div>
                    <div className="text-slate-500">Bôi 1 hạt đậu tròn giữa lưng CPU trước khi úp tản nhiệt.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => patch({ thermalPasteApplied: !state.thermalPasteApplied })}
                    className={`px-3 py-2 rounded-xl font-bold shrink-0 ${
                      state.thermalPasteApplied ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white'
                    }`}
                  >
                    {state.thermalPasteApplied ? 'Đã tra keo' : 'Chưa bôi keo'}
                  </button>
                </div>
              )}

              {partId === 'cooler' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">
                        Bóc tấm seal nilon trong suốt ở đáy tản nhiệt
                      </div>
                      <div className="text-slate-500">Nếu quên bóc nilon, nhiệt độ CPU sẽ vọt lên 96°C+!</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => patch({ coolerPeelRemoved: !state.coolerPeelRemoved })}
                      className={`px-3 py-2 rounded-xl font-bold shrink-0 ${
                        state.coolerPeelRemoved ? 'bg-emerald-500 text-slate-950' : 'bg-amber-500 text-slate-950'
                      }`}
                    >
                      {state.coolerPeelRemoved ? 'Đã bóc seal' : 'Chưa bóc (Lỗi!)'}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">Cắm dây 4-Pin PWM vào chân CPU_FAN</div>
                      <div className="text-slate-500">Cung cấp điện &amp; điều tốc cho quạt tháp tản nhiệt.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => patch({ wireCpuFanPlugged: !state.wireCpuFanPlugged })}
                      className={`px-3 py-2 rounded-xl font-bold shrink-0 ${
                        state.wireCpuFanPlugged ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white'
                      }`}
                    >
                      {state.wireCpuFanPlugged ? 'Đã cắm CPU_FAN' : 'Chưa cắm dây quạt'}
                    </button>
                  </div>
                </div>
              )}

              {partId === 'ram' && (
                <div className="space-y-2">
                  <div className="font-bold text-slate-900 dark:text-white">Chọn 2 khe cắm RAM trên Mainboard:</div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => patch({ ramDualChannel: true })}
                      className={`p-3 rounded-xl border text-left ${
                        state.ramDualChannel
                          ? 'border-emerald-500 bg-emerald-500/15 font-semibold'
                          : 'border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      <div>Khe A2 + B2 (Cách 1 khe)</div>
                      <div className="text-[11px] text-emerald-500">Chuẩn Dual-Channel x2 băng thông!</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => patch({ ramDualChannel: false })}
                      className={`p-3 rounded-xl border text-left ${
                        !state.ramDualChannel
                          ? 'border-amber-500 bg-amber-500/15 font-semibold'
                          : 'border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      <div>Khe A1 + A2 (Cắm sát nhau)</div>
                      <div className="text-[11px] text-amber-500">Chỉ chạy Single-Channel (Chậm)</div>
                    </button>
                  </div>
                </div>
              )}

              {partId === 'psu' && (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      Công tắc nguồn I/O ở mặt sau bộ nguồn PSU
                    </div>
                    <div className="text-slate-500">Ký hiệu I là BẬT điện, O là TẮT điện hoàn toàn.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => patch({ psuSwitchOn: !state.psuSwitchOn })}
                    className={`px-3 py-2 rounded-xl font-bold shrink-0 ${
                      state.psuSwitchOn ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white'
                    }`}
                  >
                    {state.psuSwitchOn ? 'Đang gạt I (BẬT)' : 'Đang ở O (TẮT)'}
                  </button>
                </div>
              )}

              {partId === 'cables' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">Cắm dây 8-Pin CPU (4+4 góc trên trái)</div>
                      <div className="text-slate-500">Quên sợi này đèn CPU EZ Debug sẽ sáng đỏ!</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => patch({ cpu8PinPlugged: !state.cpu8PinPlugged })}
                      className={`px-3 py-1.5 rounded-xl font-bold ${
                        state.cpu8PinPlugged ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white'
                      }`}
                    >
                      {state.cpu8PinPlugged ? 'Đã cắm 8-Pin CPU' : 'Chưa cắm'}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">Đấu dây nút bấm mặt trước F_PANEL</div>
                      <div className="text-slate-500">Nối chân PWR_SW để nút Power vỏ Case hoạt động.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => patch({ frontPanelWired: !state.frontPanelWired })}
                      className={`px-3 py-1.5 rounded-xl font-bold ${
                        state.frontPanelWired ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white'
                      }`}
                    >
                      {state.frontPanelWired ? 'Đã đấu F_PANEL' : 'Chưa đấu'}
                    </button>
                  </div>
                </div>
              )}

              {partId === 'gpu' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">Cắm dây nguồn phụ 6+2 Pin PCIe cho Card</div>
                      <div className="text-slate-500">Không cắm dây nguồn phụ GPU sẽ không xuất hình.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => patch({ gpuPowerPlugged: !state.gpuPowerPlugged })}
                      className={`px-3 py-1.5 rounded-xl font-bold ${
                        state.gpuPowerPlugged ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white'
                      }`}
                    >
                      {state.gpuPowerPlugged ? 'Đã cắm 6+2 PCIe' : 'Chưa cắm'}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">Cắm dây HDMI nối PC ra Màn hình ngoài</div>
                      <div className="text-slate-500">Chưa gắn dây HDMI thì màn hình bên cạnh không lên hình.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => patch({ hdmiPlugged: !state.hdmiPlugged })}
                      className={`px-3 py-1.5 rounded-xl font-bold ${
                        state.hdmiPlugged ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white'
                      }`}
                    >
                      {state.hdmiPlugged ? 'Đã cắm HDMI' : 'Chưa cắm HDMI'}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">Vị trí cắm dây màn hình HDMI phía sau</div>
                      <div className="text-slate-500">Luôn cắm dây màn hình vào Card đồ họa rời thay vì Mainboard.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => patch({ hdmiInGpu: !state.hdmiInGpu, hdmiPlugged: true })}
                      className={`px-3 py-1.5 rounded-xl font-bold ${
                        state.hdmiInGpu ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white'
                      }`}
                    >
                      {state.hdmiInGpu ? 'Đúng: Cổng GPU' : 'Sai: Cổng Mainboard!'}
                    </button>
                  </div>
                </div>
              )}

              {(partId === 'mainboard' || partId === 'nvme') && (
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium">
                  {isInstalled ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> Linh kiện này tự động khớp chuẩn chân khi lắp vào Case!
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-amber-500" /> Hãy chuyển sang tab Trạng thái hoặc kéo-thả vào
                      Thùng Case 3D để lắp!
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
