export type AssemblyPartId =
  | 'mainboard'
  | 'cpu'
  | 'cooler'
  | 'ram'
  | 'nvme'
  | 'psu'
  | 'cables'
  | 'gpu';

export interface AssemblyState {
  installed: Record<AssemblyPartId, boolean>;
  ramDualChannel: boolean; // true = slots A2+B2 (good), false = slots A1+A2 (single channel warn)
  thermalPasteApplied: boolean;
  coolerPeelRemoved: boolean; // forgetting plastic peel causes overheating!
  psuSwitchOn: boolean; // back I/O rocker switch
  cpu8PinPlugged: boolean;
  gpuPowerPlugged: boolean;
  wireCpuFanPlugged: boolean; // 4-pin PWM wire from CPU cooler to CPU_FAN header
  hdmiPlugged: boolean; // HDMI display cable connected from monitor to PC
  hdmiInGpu: boolean; // true = plugged into GPU, false = plugged into Mainboard (no display!)
  frontPanelWired: boolean;
}

export function getDefaultAssemblyState(): AssemblyState {
  return {
    installed: {
      mainboard: false,
      cpu: false,
      cooler: false,
      ram: false,
      nvme: false,
      psu: false,
      cables: false,
      gpu: false,
    },
    ramDualChannel: false,
    thermalPasteApplied: false,
    coolerPeelRemoved: false,
    psuSwitchOn: false,
    cpu8PinPlugged: false,
    gpuPowerPlugged: false,
    wireCpuFanPlugged: false,
    hdmiPlugged: false,
    hdmiInGpu: true,
    frontPanelWired: false,
  };
}

export function getCompleteAssemblyState(): AssemblyState {
  return {
    installed: {
      mainboard: true,
      cpu: true,
      cooler: true,
      ram: true,
      nvme: true,
      psu: true,
      cables: true,
      gpu: true,
    },
    ramDualChannel: true,
    thermalPasteApplied: true,
    coolerPeelRemoved: true,
    psuSwitchOn: true,
    cpu8PinPlugged: true,
    gpuPowerPlugged: true,
    wireCpuFanPlugged: true,
    hdmiPlugged: true,
    hdmiInGpu: true,
    frontPanelWired: true,
  };
}

export interface BootResult {
  booted: boolean;
  score: number;
  ezDebugLed: 'NONE' | 'CPU' | 'DRAM' | 'VGA' | 'BOOT';
  tempC: number;
  ramModeLabel: string;
  headline: string;
  checks: { label: string; ok: boolean; detail: string }[];
}

export function evaluatePcAssembly(state: AssemblyState): BootResult {
  const { installed } = state;

  const missingParts = (Object.keys(installed) as AssemblyPartId[]).filter((k) => !installed[k]);
  const hasPowerPath = installed.psu && state.psuSwitchOn && installed.cables && state.frontPanelWired;

  const checks: { label: string; ok: boolean; detail: string }[] = [
    {
      label: '1. Mainboard & Khung Case ATX',
      ok: installed.mainboard,
      detail: installed.mainboard
        ? 'Đã lắp Mainboard B760M khớp trụ ốc đồng cách điện (Standoffs).'
        : 'Chưa lắp Bo mạch chủ (Mainboard) vào bên trong thùng Case.',
    },
    {
      label: '2. CPU + Keo tản nhiệt + Quạt & Dây CPU_FAN',
      ok:
        installed.cpu &&
        installed.cooler &&
        state.thermalPasteApplied &&
        state.coolerPeelRemoved &&
        state.wireCpuFanPlugged,
      detail: !installed.cpu
        ? 'Thiếu vi xử lý CPU trong Socket.'
        : !installed.cooler
          ? 'Đã gắn CPU nhưng chưa lắp Tháp tản nhiệt CPU Cooler (CPU sẽ nóng >100°C ngay lập tức!).'
          : !state.wireCpuFanPlugged
            ? 'Quên cắm dây quạt 4-Pin vào chân CPU_FAN trên Mainboard (Quạt tản sẽ không quay!).'
            : !state.thermalPasteApplied
              ? 'Quên bôi keo tản nhiệt lên lưng CPU!'
              : !state.coolerPeelRemoved
                ? 'Cảnh báo kỹ thuật: Bạn QUÊN bóc tấm seal nilon ở đáy tản nhiệt → CPU quá nhiệt!'
                : 'CPU khớp mũi tên vàng Pin 1, đủ keo, đã bóc seal & cắm dây CPU_FAN.',
    },
    {
      label: '3. Thanh RAM (Cấu hình Dual-Channel A2 + B2)',
      ok: installed.ram && state.ramDualChannel,
      detail: !installed.ram
        ? 'Chưa gắn thanh RAM nào — đèn DRAM sẽ báo đỏ.'
        : !state.ramDualChannel
          ? 'Đã cắm 2 thanh RAM nhưng cắm sát A1+A2 nên chỉ chạy Single-Channel (giảm hiệu năng). Hãy chuyển sang A2 + B2!'
          : '2 thanh RAM DDR5 cắm đúng khe A2 + B2 chạy Dual-Channel tối ưu.',
    },
    {
      label: '4. Ổ cứng SSD M.2 NVMe',
      ok: installed.nvme,
      detail: installed.nvme
        ? 'SSD NVMe 1TB gắn chặt trong khe M.2 chuẩn Gen4 x4.'
        : 'Chưa lắp ổ cứng SSD NVMe — máy không có nơi chứa Windows để Boot.',
    },
    {
      label: '5. Nguồn PSU, Công tắc I/O & Dây nguồn (24-Pin + 8-Pin CPU + F_PANEL)',
      ok: hasPowerPath && state.cpu8PinPlugged,
      detail: !installed.psu
        ? 'Chưa lắp bộ nguồn PSU ở khoang đáy Case.'
        : !state.psuSwitchOn
          ? 'Đã lắp PSU nhưng công tắc I/O phía sau nguồn đang ở vị trí OFF (0)!'
          : !installed.cables || !state.frontPanelWired
            ? 'Chưa cắm đủ dây 24-Pin Mainboard & dây nút nguồn F_PANEL.'
            : !state.cpu8PinPlugged
              ? 'Quên cắm đầu 8-Pin (4+4) cấp điện riêng cho CPU ở góc trên trái Mainboard!'
              : 'PSU đã bật I (ON), đủ 24-Pin + 8-Pin CPU EPS + F_PANEL.',
    },
    {
      label: '6. Card đồ họa GPU + Dây PCIe + Cáp HDMI lên Màn hình',
      ok: installed.gpu && state.gpuPowerPlugged && state.hdmiPlugged && state.hdmiInGpu,
      detail: !installed.gpu
        ? 'Chưa gắn Card màn hình rời vào khe PCIe x16.'
        : !state.gpuPowerPlugged
          ? 'Quên cắm dây nguồn phụ 8-Pin (6+2) PCIe cho Card đồ họa GPU!'
          : !state.hdmiPlugged
            ? 'Chưa cắm dây màn hình HDMI từ PC ra màn hình!'
            : !state.hdmiInGpu
              ? 'Lỗi kinh điển! Đã gắn Card rời nhưng lại cắm dây HDMI lên Mainboard → Màn hình đen!'
              : 'GPU khóa ngàm PCIe x16 chắc chắn, đủ nguồn PCIe và xuất hình qua cổng HDMI trên GPU.',
    },
  ];

  const okCount = checks.filter((c) => c.ok).length;
  const score = Math.round((okCount / checks.length) * 100);

  let ezDebugLed: BootResult['ezDebugLed'] = 'NONE';
  if (!hasPowerPath) {
    ezDebugLed = 'NONE';
  } else if (!installed.cpu || !state.cpu8PinPlugged) {
    ezDebugLed = 'CPU';
  } else if (!installed.ram) {
    ezDebugLed = 'DRAM';
  } else if (!installed.gpu || !state.gpuPowerPlugged || !state.hdmiPlugged || !state.hdmiInGpu) {
    ezDebugLed = 'VGA';
  } else if (!installed.nvme) {
    ezDebugLed = 'BOOT';
  }

  const booted =
    missingParts.length === 0 &&
    hasPowerPath &&
    state.cpu8PinPlugged &&
    state.wireCpuFanPlugged &&
    state.gpuPowerPlugged &&
    state.hdmiPlugged &&
    state.hdmiInGpu &&
    state.thermalPasteApplied &&
    state.coolerPeelRemoved;

  let tempC = 37;
  if (!state.thermalPasteApplied || !state.coolerPeelRemoved || !installed.cooler) {
    tempC = 96;
  } else if (booted) {
    tempC = 38;
  }

  const ramModeLabel = !installed.ram
    ? 'Không nhận RAM'
    : state.ramDualChannel
      ? '32GB DDR5-6000 Dual-Channel (A2+B2)'
      : '32GB DDR5-4800 Single-Channel (Nên cắm A2+B2)';

  const headline = booted
    ? score === 100
      ? 'POST THÀNH CÔNG 100%! Máy khởi động vào BIOS/UEFI hoàn hảo!'
      : 'Máy đã lên hình BIOS, nhưng RAM đang cắm Single-Channel — hãy tối ưu khe A2+B2!'
    : !hasPowerPath
      ? 'Bấm nút nguồn KHÔNG LÊN ĐIỆN! Hãy kiểm tra PSU, công tắc sau nguồn (I) và dây 24-Pin / F_PANEL.'
      : `MÁY BẬT QUẠT NHƯNG KHÔNG LÊN HÌNH — Đèn báo lỗi: EZ Debug LED [${ezDebugLed}]!`;

  return { booted, score, ezDebugLed, tempC, ramModeLabel, headline, checks };
}

export type WireActionId =
  | 'wire24Pin'
  | 'wireCpu8Pin'
  | 'wireGpuPcie'
  | 'wireCpuFan'
  | 'wireFrontPanel'
  | 'wireHdmi';

export type SocketHoleId =
  | 'wire24Pin'
  | 'wireCpu8Pin'
  | 'wireGpuPcie'
  | 'wireCpuFan'
  | 'wireFrontPanel'
  | 'wireHdmiGpu'
  | 'wireHdmiBoard';

export interface WireDropOutcome {
  accepted: boolean;
  warning?: boolean;
  message: string;
}

export function evaluateWireDrop(wireId: WireActionId, targetHoleId: SocketHoleId): WireDropOutcome {
  if (wireId === 'wireHdmi') {
    if (targetHoleId === 'wireHdmiGpu') {
      return {
        accepted: true,
        message: 'Chính xác! Đã cắm dây HDMI vào cổng ngang trên Card đồ họa RTX → Màn hình sẽ nhận hình chuẩn!',
      };
    }
    if (targetHoleId === 'wireHdmiBoard') {
      return {
        accepted: true,
        warning: true,
        message:
          'Cảnh báo cắm nhầm cổng! Lỗ HDMI dọc trên Mainboard chỉ xuất hình nếu dùng CPU có iGPU; máy đang gắn Card rời nên màn hình sẽ báo NO SIGNAL!',
      };
    }
    return {
      accepted: false,
      message: 'Đầu HDMI dẹt chỉ cắm được vào cổng xuất hình mặt sau Case (Card RTX hoặc Mainboard), không cắm vào khe nguồn!',
    };
  }

  if (wireId === 'wireCpu8Pin' && targetHoleId === 'wireGpuPcie') {
    return {
      accepted: false,
      message:
        'NGUY HIỂM! Dây 8-Pin CPU (4+4) có cực +12V và Mass (GND) ĐẢO NGƯỢC với lỗ 6+2 Pin Card RTX — cố cắm sẽ gây chập cháy! Hãy kéo lên góc trên trái Mainboard.',
    };
  }

  if (wireId === 'wireGpuPcie' && targetHoleId === 'wireCpu8Pin') {
    return {
      accepted: false,
      message:
        'KHÔNG CẮM VỪA! Dây 6+2 Pin PCIe dành riêng cho Card đồ họa RTX, không cắm vào lỗ 8-Pin CPU trên Mainboard!',
    };
  }

  if (wireId === targetHoleId) {
    const okMessages: Record<Exclude<WireActionId, 'wireHdmi'>, string> = {
      wire24Pin: 'Chính xác! Đã cắm khít bó dây 24-Pin ATX bản to vào cạnh phải Mainboard.',
      wireCpu8Pin: 'Chính xác! Đã cắm đầu 8-Pin CPU (4+4) vào góc trên trái nuôi bộ não CPU.',
      wireGpuPcie: 'Chính xác! Đã cắm đầu 6+2 Pin PCIe vào cạnh trên Card đồ họa RTX.',
      wireCpuFan: 'Chính xác! Đã cắm dây quạt 4-Pin PWM vào chân CPU_FAN ngay phía trên CPU.',
      wireFrontPanel: 'Chính xác! Đã cắm cụm F_PANEL (PWR_SW/LED) & đầu xanh USB 3.0 vào góc dưới phải Mainboard.',
    };
    return { accepted: true, message: okMessages[wireId] };
  }

  const holeHints: Record<WireActionId, string> = {
    wire24Pin: 'Dây 24-Pin ATX to nhất chỉ cắm vừa vào khe 24 lỗ dọc cạnh phải Mainboard!',
    wireCpu8Pin: 'Dây 8-Pin CPU (4+4) cắm vào lỗ 8 chân ở góc trên cùng bên trái Mainboard!',
    wireGpuPcie: 'Dây 8-Pin PCIe (6+2) cắm vào lỗ nguồn trên thân Card đồ họa RTX!',
    wireCpuFan: 'Dây quạt 4-Pin PWM cắm vào chân nhỏ CPU_FAN ngay phía trên đế CPU!',
    wireFrontPanel: 'Cụm dây nút nguồn F_PANEL & USB 3.0 cắm vào dãy chân kim góc dưới phải Mainboard!',
    wireHdmi: 'Cáp màn hình HDMI cắm ra mặt sau Card đồ họa RTX!',
  };

  return { accepted: false, message: `Sai lỗ cắm! ${holeHints[wireId]}` };
}

// ==================== PART COMPATIBILITY & PSU CALCULATOR ====================
export interface CpuOption {
  id: string;
  name: string;
  socket: 'LGA1700' | 'AM5' | 'AM4';
  tdpW: number;
  tier: number; // 1=Entry, 2=Mid, 3=High
}

export interface BoardOption {
  id: string;
  name: string;
  socket: 'LGA1700' | 'AM5' | 'AM4';
  ramType: 'DDR4' | 'DDR5';
  formFactor: 'mATX' | 'ATX';
}

export interface RamOption {
  id: string;
  name: string;
  ramType: 'DDR4' | 'DDR5';
  watts: number;
}

export interface GpuOption {
  id: string;
  name: string;
  tdpW: number;
  lengthMm: number;
  tier: number;
}

export interface CaseOption {
  id: string;
  name: string;
  supportsAtx: boolean;
  maxGpuMm: number;
}

export interface PsuOption {
  id: string;
  name: string;
  watts: number;
  rating: string;
}

export const CPU_OPTIONS: CpuOption[] = [
  { id: 'i3-12100f', name: 'Intel Core i3-12100F (4 nhân • Văn phòng/Học tập)', socket: 'LGA1700', tdpW: 65, tier: 1 },
  { id: 'i5-14400f', name: 'Intel Core i5-14400F (10 nhân • Lập trình/Gaming)', socket: 'LGA1700', tdpW: 115, tier: 2 },
  { id: 'r5-7600', name: 'AMD Ryzen 5 7600 (6 nhân Zen4 • Đa năng)', socket: 'AM5', tdpW: 88, tier: 2 },
  { id: 'i7-14700k', name: 'Intel Core i7-14700K (20 nhân • Render/AI nặng)', socket: 'LGA1700', tdpW: 253, tier: 3 },
  { id: 'r7-7800x3d', name: 'AMD Ryzen 7 7800X3D (Chuyên Gaming cao cấp)', socket: 'AM5', tdpW: 120, tier: 3 },
];

export const BOARD_OPTIONS: BoardOption[] = [
  { id: 'b760m-d4', name: 'Mainboard B760M Pro (LGA1700 • Hỗ trợ DDR4 • mATX)', socket: 'LGA1700', ramType: 'DDR4', formFactor: 'mATX' },
  { id: 'z790-d5', name: 'Mainboard Z790 Gaming ATX (LGA1700 • Hỗ trợ DDR5 • ATX)', socket: 'LGA1700', ramType: 'DDR5', formFactor: 'ATX' },
  { id: 'b650m-d5', name: 'Mainboard B650M Mortar (AM5 • Hỗ trợ DDR5 • mATX)', socket: 'AM5', ramType: 'DDR5', formFactor: 'mATX' },
];

export const RAM_OPTIONS: RamOption[] = [
  { id: '16g-ddr4', name: '16GB (2x8GB) DDR4-3200 CL16', ramType: 'DDR4', watts: 10 },
  { id: '32g-ddr5', name: '32GB (2x16GB) DDR5-6000 XMP/EXPO', ramType: 'DDR5', watts: 14 },
];

export const GPU_OPTIONS: GpuOption[] = [
  { id: 'gtx-1650', name: 'GTX 1650 4GB (Tiết kiệm điện • Nhỏ gọn 200mm)', tdpW: 75, lengthMm: 200, tier: 1 },
  { id: 'rtx-4060', name: 'RTX 4060 8GB Dual-Fan (240mm)', tdpW: 115, lengthMm: 240, tier: 2 },
  { id: 'rtx-4070s', name: 'RTX 4070 Super 12GB 3-Fan (315mm)', tdpW: 220, lengthMm: 315, tier: 3 },
];

export const CASE_OPTIONS: CaseOption[] = [
  { id: 'mini-matx', name: 'Case Mini-Tower mATX gọn nhẹ (Chứa VGA tối đa 270mm)', supportsAtx: false, maxGpuMm: 270 },
  { id: 'mid-atx', name: 'Case Mid-Tower ATX Kính cường lực (VGA tối đa 360mm)', supportsAtx: true, maxGpuMm: 360 },
];

export const PSU_OPTIONS: PsuOption[] = [
  { id: 'psu-450', name: 'Nguồn 450W 80 Plus Standard', watts: 450, rating: '450W' },
  { id: 'psu-650', name: 'Nguồn 650W 80 Plus Bronze', watts: 650, rating: '650W' },
  { id: 'psu-850', name: 'Nguồn 850W 80 Plus Gold Full-Modular', watts: 850, rating: '850W' },
];

export interface CompatibilityReport {
  compatible: boolean;
  estimatedPeakW: number;
  recommendedPsuW: number;
  issues: string[];
  warnings: string[];
}

export function checkPcCompatibility(sel: {
  cpuId: string;
  boardId: string;
  ramId: string;
  gpuId: string;
  caseId: string;
  psuId: string;
}): CompatibilityReport {
  const cpu = CPU_OPTIONS.find((c) => c.id === sel.cpuId) || CPU_OPTIONS[1];
  const board = BOARD_OPTIONS.find((b) => b.id === sel.boardId) || BOARD_OPTIONS[1];
  const ram = RAM_OPTIONS.find((r) => r.id === sel.ramId) || RAM_OPTIONS[1];
  const gpu = GPU_OPTIONS.find((g) => g.id === sel.gpuId) || GPU_OPTIONS[1];
  const pcCase = CASE_OPTIONS.find((k) => k.id === sel.caseId) || CASE_OPTIONS[1];
  const psu = PSU_OPTIONS.find((p) => p.id === sel.psuId) || PSU_OPTIONS[1];

  const issues: string[] = [];
  const warnings: string[] = [];

  if (cpu.socket !== board.socket) {
    issues.push(`Lệch Socket! CPU ${cpu.name.split('(')[0].trim()} dùng ${cpu.socket}, không gắn vừa Mainboard ${board.socket}.`);
  }
  if (ram.ramType !== board.ramType) {
    issues.push(`Sai chuẩn RAM! Mainboard chỉ hỗ trợ ${board.ramType}, còn thanh RAM bạn chọn là ${ram.ramType} (khác rãnh khuyết vật lý!).`);
  }
  if (board.formFactor === 'ATX' && !pcCase.supportsAtx) {
    issues.push(`Mainboard khổ lớn ATX không lắp lọt vỏ Case Mini-Tower mATX!`);
  }
  if (gpu.lengthMm > pcCase.maxGpuMm) {
    issues.push(`Cấn vỏ Case! Card ${gpu.name.split('(')[0].trim()} dài ${gpu.lengthMm}mm vượt quá giới hạn ${pcCase.maxGpuMm}mm của Case.`);
  }

  // System overhead (fans, SSD, board VRM ~ 55W)
  const estimatedPeakW = cpu.tdpW + gpu.tdpW + ram.watts + 55;
  const recommendedPsuW = Math.ceil((estimatedPeakW * 1.3) / 50) * 50;

  if (psu.watts < estimatedPeakW) {
    issues.push(`Thiếu công suất nguồn nặng! Hệ thống ăn tối đa ~${estimatedPeakW}W nhưng nguồn chỉ ${psu.watts}W → dễ sập nguồn tắt máy.`);
  } else if (psu.watts < recommendedPsuW) {
    warnings.push(`Nguồn ${psu.watts}W chạy sát ngưỡng tối đa (${estimatedPeakW}W). Khuyên dùng từ ${recommendedPsuW}W trở lên để bền & mát.`);
  }

  if (Math.abs(cpu.tier - gpu.tier) >= 2) {
    warnings.push(`Lệch cấp (Bottleneck nhẹ): CPU cấp ${cpu.tier} kết hợp GPU cấp ${gpu.tier} chưa tối ưu chi phí.`);
  }

  return {
    compatible: issues.length === 0,
    estimatedPeakW,
    recommendedPsuW,
    issues,
    warnings,
  };
}

// ==================== 6 TECHNICIAN TROUBLESHOOTING CASES ====================
export interface TroubleshootCase {
  id: string;
  title: string;
  symptom: string;
  clueLed: string;
  options: { id: string; label: string; isFix: boolean; feedback: string }[];
}

export const TROUBLESHOOT_CASES: TroubleshootCase[] = [
  {
    id: 'case-no-power',
    title: 'Ca 1: Máy mới ráp xong, bấm nút Power im re (không quay quạt)',
    symptom: 'Đã cắm dây điện nguồn vào ổ tường, nhưng bấm nút Power trước mặt Case không thấy đèn hay quạt nào quay.',
    clueLed: 'Tất cả đèn LED tối thui • Không tiếng động',
    options: [
      { id: 'fix-gpu', label: 'Tháo Card màn hình RTX 4060 ra mua Card mới', isFix: false, feedback: 'Chưa cần thay VGA! Lỗi mất nguồn hoàn toàn thường nằm ở đường cấp điện chính.' },
      { id: 'fix-psu-sw', label: 'Kiểm tra công tắc I/O mặt sau nguồn PSU (gạt sang I) + kiểm tra chân PWR_SW trên F_PANEL', isFix: true, feedback: 'Chính xác! Đây là 2 nguyên nhân hàng đầu khiến máy mới lắp không nhúc nhích điện.' },
      { id: 'fix-ssd', label: 'Format lại ổ cứng SSD NVMe trên máy khác', isFix: false, feedback: 'Ổ SSD hỏng máy vẫn lên điện và vào BIOS bình thường.' },
    ],
  },
  {
    id: 'case-dram-led',
    title: 'Ca 2: Quạt quay vù vù nhưng màn hình đen, đèn cam DRAM sáng đứng',
    symptom: 'Vừa tháo máy vệ sinh bụi, lắp lại bật lên thấy quạt CPU và quạt Case quay bình thường, màn hình không tín hiệu.',
    clueLed: 'EZ Debug LED: [DRAM] sáng màu vàng/cam cố định',
    options: [
      { id: 'fix-ram-clean', label: 'Tắt nguồn, rút thanh RAM lau chân đồng sạch bụi & ấn mạnh hết cỡ hai đầu cho kêu "tách" (ưu tiên khe A2/B2)', isFix: true, feedback: 'Chuẩn kỹ thuật viên! 90% lỗi sáng đèn DRAM sau khi vệ sinh là do cắm RAM chưa kịch lẫy hoặc bụi chân tiếp xúc.' },
      { id: 'fix-cmos-burn', label: 'Thay ngay ổ cứng SSD mới', isFix: false, feedback: 'Đèn DRAM báo lỗi ở bộ nhớ RAM trước bước kiểm tra ổ cứng.' },
      { id: 'fix-hdmi-swap', label: 'Rút dây HDMI ra gắn sang tivi phòng khách', isFix: false, feedback: 'Máy kẹt ngay bước test RAM nên chưa xuất tín hiệu hình ảnh ra bất kỳ màn hình nào.' },
    ],
  },
  {
    id: 'case-vga-no-display',
    title: 'Ca 3: Đèn báo VGA sáng trắng/đỏ, màn hình báo "No Signal"',
    symptom: 'Dàn PC dùng CPU Intel i5-12400F (không có iGPU) + Card rời RTX 4060. Học sinh vừa cắm dây HDMI từ màn hình vào lỗ Mainboard phía trên.',
    clueLed: 'EZ Debug LED: [VGA] bật sáng • Fan GPU đứng im',
    options: [
      { id: 'fix-hdmi-gpu', label: 'Rút dây HDMI khỏi Mainboard cắm xuống cổng HDMI ngang trên Card đồ họa RTX + kiểm tra dây nguồn 8-Pin PCIe', isFix: true, feedback: 'Tuyệt vời! Chip dòng "F" không có GPU tích hợp; ngoài ra cắm vào Mainboard sẽ bỏ phí sức mạnh Card rời.' },
      { id: 'fix-ram-swap', label: 'Đổi thanh RAM sang khe khác', isFix: false, feedback: 'Lỗi ở tín hiệu xuất hình VGA, không phải lỗi DRAM.' },
      { id: 'fix-fan', label: 'Gắn thêm 2 quạt nóc Case', isFix: false, feedback: 'Quạt nóc làm mát chứ không sửa được tín hiệu màn hình No Signal.' },
    ],
  },
  {
    id: 'case-thermal-throttle',
    title: 'Ca 4: Máy chạy vào Windows được 3 phút rồi tự tắt phụp',
    symptom: 'Vào BIOS thấy nhiệt độ CPU vọt nhanh từ 65°C lên 100°C dù quạt CPU vẫn quay nhanh.',
    clueLed: 'BIOS Warning: CPU Over Temperature Error! (99°C)',
    options: [
      { id: 'fix-peel', label: 'Tháo tản nhiệt ra kiểm tra xem đã bóc lớp nilon trong suốt dưới đế đồng & đã tra keo tản nhiệt chưa', isFix: true, feedback: 'Chính xác! Quên bóc miếng seal nilon đáy tản nhiệt hoặc kênh ốc tản làm nhiệt không truyền sang khối đồng được.' },
      { id: 'fix-ups', label: 'Mua thêm dây HDMI mạ vàng', isFix: false, feedback: 'Cáp màn hình không ảnh hưởng nhiệt độ chip CPU.' },
      { id: 'fix-bios-boot', label: 'Đổi thứ tự Boot sang USB', isFix: false, feedback: 'Cài Windows bằng USB trên CPU 100°C vẫn sẽ tự sập nguồn để bảo vệ chip.' },
    ],
  },
  {
    id: 'case-cpu-8pin',
    title: 'Ca 5: Đèn đỏ CPU bật sáng ngay khi vừa bấm Power',
    symptom: 'Dây 24-Pin ATX bản to đã cắm chặt vào cạnh phải Mainboard, nhưng CPU không khởi động.',
    clueLed: 'EZ Debug LED: [CPU] đỏ rực',
    options: [
      { id: 'fix-eps8', label: 'Kiểm tra & cắm chặt đầu nguồn phụ 4+4 Pin (CPU EPS) ở góc trên cùng bên trái Mainboard', isFix: true, feedback: 'Chuẩn bài! Rất nhiều bạn mới lắp cắm mỗi dây to 24-Pin mà quên dây 8-Pin CPU trên góc trái!' },
      { id: 'fix-audio', label: 'Cắm lại dây HD_AUDIO', isFix: false, feedback: 'Dây HD_AUDIO chỉ dùng cho lỗ tai nghe phía trước Case.' },
      { id: 'fix-sata', label: 'Rút hết cổng USB ngoài vỏ Case', isFix: false, feedback: 'Đèn CPU đỏ là do thiếu nguồn Vcore hoặc CPU lắp lệch Socket.' },
    ],
  },
  {
    id: 'case-boot-loop',
    title: 'Ca 6: Máy bật lên vào thẳng màn hình BIOS đen trắng, không thấy Windows',
    symptom: 'Đã nhận đủ CPU, RAM 16GB, GPU, nhưng đèn BOOT sáng xanh lá và máy không vào màn hình Desktop.',
    clueLed: 'EZ Debug LED: [BOOT] sáng • Trong BIOS mục NVMe hiện Empty',
    options: [
      { id: 'fix-nvme-seat', label: 'Tắt điện, kiểm tra ổ cứng SSD M.2 NVMe xem đã đẩy sát vào khe M.2 nghiêng 30° & bắt ốc chưa (hoặc cài Windows qua USB Boot)', isFix: true, feedback: 'Chuẩn xác! Đèn BOOT sáng nghĩa là CPU/RAM/VGA đều ổn, máy chỉ đang tìm ổ đĩa chứa hệ điều hành.' },
      { id: 'fix-paste', label: 'Bôi thêm keo tản nhiệt lên ổ SSD', isFix: false, feedback: 'Không bao giờ bôi keo dẫn nhiệt ướt tràn lên chân mạch SSD.' },
      { id: 'fix-watt', label: 'Đổi nguồn 1200W', isFix: false, feedback: 'SSD chỉ tiêu thụ ~5W nên không phải lỗi thiếu công suất.' },
    ],
  },
];
