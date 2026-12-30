import type { AssemblyPartId, AssemblyState, WireActionId } from '../../data/pcCatalog';

export type InspectTargetId = AssemblyPartId | WireActionId;

interface PhysicalDiagramSvgProps {
  target: InspectTargetId;
  state: AssemblyState;
}

function KeyholeCell({
  x,
  y,
  shape,
  fill,
  label,
}: {
  x: number;
  y: number;
  shape: 'square' | 'chamfer' | 'empty';
  fill: string;
  label?: string;
}) {
  return (
    <g>
      {shape === 'square' ? (
        <rect x={x} y={y} width={22} height={22} rx={2} fill={fill} stroke="#94a3b8" strokeWidth={1.5} />
      ) : shape === 'chamfer' ? (
        <polygon
          points={`${x + 5},${y} ${x + 17},${y} ${x + 22},${y + 6} ${x + 22},${y + 22} ${x},${y + 22} ${x},${y + 6}`}
          fill={fill}
          stroke="#94a3b8"
          strokeWidth={1.5}
        />
      ) : (
        <rect
          x={x}
          y={y}
          width={22}
          height={22}
          rx={2}
          fill="#0f172a"
          stroke="#475569"
          strokeDasharray="3 2"
          strokeWidth={1.2}
        />
      )}
      {label && (
        <text x={x + 11} y={y + 14} textAnchor="middle" fill="#090d16" fontSize="8" fontWeight="bold" fontFamily="monospace">
          {label}
        </text>
      )}
    </g>
  );
}

export function PhysicalDiagramSvg({ target, state }: PhysicalDiagramSvgProps) {
  // 1. MAINBOARD FULL PHYSICAL SOCKET MAP
  if (target === 'mainboard') {
    return (
      <div className="rounded-2xl bg-slate-950 border border-slate-700 p-4 space-y-2">
        <div className="text-xs font-bold text-cyan-300">
          Mặt Vật lý Mainboard — Vị trí thật toàn bộ Lỗ cắm &amp; Khe linh kiện:
        </div>
        <svg viewBox="0 0 540 310" className="w-full h-auto rounded-xl bg-[#07101f] border border-slate-800">
          {/* PCB Outline */}
          <rect x="20" y="15" width="500" height="280" rx="10" fill="#0b1628" stroke="#334155" strokeWidth="2" />
          {/* 8-Pin CPU EPS (Top-Left) */}
          <rect x="42" y="28" width="54" height="26" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <text x="104" y="45" fill="#38bdf8" fontSize="10" fontWeight="bold">
            ① Lỗ 8-Pin CPU (4+4)
          </text>
          {/* Rear I/O Shield */}
          <rect x="26" y="70" width="38" height="125" rx="3" fill="#334155" stroke="#64748b" />
          <text x="45" y="135" textAnchor="middle" fill="#e2e8f0" fontSize="9" transform="rotate(-90 45 135)">
            Cổng I/O Sau
          </text>
          {/* CPU LGA Socket */}
          <rect x="135" y="66" width="95" height="92" rx="6" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
          <rect x="148" y="79" width="69" height="66" rx="3" fill="#cbd5e1" opacity="0.2" />
          <polygon points="145,150 157,150 145,138" fill="#facc15" />
          <text x="182" y="110" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">
            Socket CPU
          </text>
          <text x="182" y="124" textAnchor="middle" fill="#facc15" fontSize="9">
            Pin 1 ▲ Vàng
          </text>
          {/* CPU_FAN 4-Pin Header */}
          <rect x="242" y="55" width="44" height="16" rx="2" fill="#e2e8f0" stroke="#22c55e" strokeWidth="1.5" />
          <text x="242" y="47" fill="#22c55e" fontSize="9.5" fontWeight="bold">
            ② Chân CPU_FAN (4 kim)
          </text>
          {/* 4 RAM Slots A1 A2 B1 B2 */}
          {[300, 321, 342, 363].map((rx, idx) => (
            <g key={rx}>
              <rect
                x={rx}
                y="62"
                width="13"
                height="120"
                rx="2"
                fill={idx === 1 || idx === 3 ? '#0284c7' : '#334155'}
                stroke="#94a3b8"
              />
              <rect x={rx - 1} y="120" width="15" height="4" fill="#090d16" />
              <text x={rx + 6} y="56" textAnchor="middle" fill={idx === 1 || idx === 3 ? '#38bdf8' : '#94a3b8'} fontSize="9" fontWeight="bold">
                {['A1', 'A2', 'B1', 'B2'][idx]}
              </text>
            </g>
          ))}
          <text x="338" y="198" textAnchor="middle" fill="#38bdf8" fontSize="9.5" fontWeight="bold">
            ③ Khe RAM (Ưu tiên A2+B2)
          </text>
          {/* 24-Pin ATX Connector */}
          <rect x="478" y="92" width="24" height="86" rx="3" fill="#090d16" stroke="#f59e0b" strokeWidth="2" />
          <text x="470" y="129" textAnchor="end" fill="#f59e0b" fontSize="9.5" fontWeight="bold">
            ④ Lỗ 24-Pin
          </text>
          <text x="470" y="143" textAnchor="end" fill="#f59e0b" fontSize="9.5" fontWeight="bold">
            ATX Main →
          </text>
          {/* M.2 NVMe Slot */}
          <text x="197" y="177" textAnchor="middle" fill="#22d3ee" fontSize="9.5" fontWeight="bold">
            ⑤ Khe SSD M.2 NVMe + Ốc
          </text>
          <rect x="135" y="183" width="125" height="20" rx="3" fill="#0f172a" stroke="#06b6d4" strokeWidth="1.5" />
          <circle cx="249" cy="193" r="4" fill="#cbd5e1" />
          {/* PCIe x16 Slot */}
          <rect x="135" y="220" width="185" height="18" rx="3" fill="#cbd5e1" stroke="#38bdf8" strokeWidth="2" />
          <rect x="320" y="220" width="16" height="18" rx="2" fill="#38bdf8" />
          <text x="235" y="253" textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontWeight="bold">
            ⑥ Khe PCIe x16 Bọc thép (Cắm Card RTX)
          </text>
          {/* CMOS Battery */}
          <circle cx="76" cy="240" r="18" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
          <text x="76" y="243" textAnchor="middle" fill="#0f172a" fontSize="8" fontWeight="bold">
            CR2032
          </text>
          <text x="76" y="271" textAnchor="middle" fill="#94a3b8" fontSize="8.5">
            Pin CMOS
          </text>
          {/* F_PANEL & EZ Debug LEDs */}
          <rect x="385" y="262" width="85" height="20" rx="3" fill="#090d16" stroke="#f59e0b" strokeWidth="1.8" />
          <text x="427" y="256" textAnchor="middle" fill="#fbbf24" fontSize="9.5" fontWeight="bold">
            ⑦ Chân F_PANEL (PWR_SW)
          </text>
          <text x="478" y="218" textAnchor="end" fill="#e2e8f0" fontSize="9">
            EZ Debug LEDs (CPU/DRAM/VGA/BOOT)
          </text>
        </svg>
      </div>
    );
  }

  // 2. CPU PIN-1 & SOCKET LGA CLOSE-UP
  if (target === 'cpu') {
    return (
      <div className="rounded-2xl bg-slate-950 border border-slate-700 p-4 space-y-2">
        <div className="text-xs font-bold text-amber-300">
          Soi Vật lý CPU Intel LGA1700 &amp; Cách khớp mũi tên vàng Pin 1 chống cong chân kim:
        </div>
        <svg viewBox="0 0 520 200" className="w-full h-auto rounded-xl bg-[#07101f] border border-slate-800">
          {/* Left: CPU Top View with Gold Triangle & Paste */}
          <rect x="35" y="28" width="150" height="145" rx="6" fill="#15803d" stroke="#22c55e" strokeWidth="2" />
          <rect x="52" y="42" width="116" height="116" rx="8" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
          <polygon points="39,169 59,169 39,149" fill="#facc15" />
          <circle cx="110" cy="100" r={state.thermalPasteApplied ? 18 : 6} fill={state.thermalPasteApplied ? '#94a3b8' : '#475569'} stroke="#e2e8f0" strokeDasharray={state.thermalPasteApplied ? undefined : '3 2'} />
          <text x="110" y="75" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="bold">
            Intel Core IHS
          </text>
          <text x="110" y="135" textAnchor="middle" fill="#0f172a" fontSize="9.5" fontWeight="bold">
            {state.thermalPasteApplied ? 'Đã tra chấm keo tản nhiệt' : 'Chưa tra keo (hạt đậu)'}
          </text>
          <text x="110" y="190" textAnchor="middle" fill="#facc15" fontSize="10" fontWeight="bold">
            ▲ Mũi tên Vàng Pin 1 (Góc dưới trái)
          </text>

          {/* Arrow */}
          <text x="245" y="102" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="bold">
            → Khớp nhẹ →
          </text>

          {/* Right: Mainboard Socket LGA Pins */}
          <rect x="315" y="24" width="165" height="154" rx="8" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
          <rect x="332" y="40" width="131" height="122" rx="4" fill="#0f172a" stroke="#eab308" />
          {/* Tiny pin matrix */}
          {Array.from({ length: 8 }).map((_, r) =>
            Array.from({ length: 8 }).map((__, c) => (
              <circle key={`${r}-${c}`} cx={344 + c * 15} cy={52 + r * 14} r="2.2" fill="#f59e0b" opacity="0.7" />
            )),
          )}
          <polygon points="320,173 340,173 320,153" fill="#facc15" />
          <text x="398" y="192" textAnchor="middle" fill="#fbbf24" fontSize="9.5" fontWeight="bold">
            1700 chân kim siêu mảnh (Không chạm tay!)
          </text>
        </svg>
      </div>
    );
  }

  // 3. RAM 288-PIN NOTCH & DUAL-CHANNEL A2+B2 DIAGRAM
  if (target === 'ram') {
    return (
      <div className="rounded-2xl bg-slate-950 border border-slate-700 p-4 space-y-2">
        <div className="text-xs font-bold text-sky-300">
          Soi Vật lý Chân RAM (Rãnh khuyết Notch) &amp; Vì sao phải cắm cách khe A2 + B2:
        </div>
        <svg viewBox="0 0 520 190" className="w-full h-auto rounded-xl bg-[#07101f] border border-slate-800">
          {/* Stick Body */}
          <rect x="30" y="26" width="460" height="58" rx="6" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          <rect x="30" y="20" width="460" height="10" rx="4" fill={state.ramDualChannel ? '#22c55e' : '#f59e0b'} />
          <text x="260" y="56" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="bold">
            32GB DDR5-6000 RGB (288 chân đồng)
          </text>
          {/* Gold contacts left and right of notch */}
          <rect x="42" y="84" width="230" height="12" fill="#facc15" />
          <rect x="286" y="84" width="192" height="12" fill="#facc15" />
          <text x="279" y="113" textAnchor="middle" fill="#f43f5e" fontSize="10" fontWeight="bold">
            ▲ Rãnh khuyết Notch (Khớp đúng gờ trên khe Mainboard!)
          </text>

          {/* 4 Slots below */}
          {[
            { name: 'A1', active: !state.ramDualChannel },
            { name: 'A2', active: true },
            { name: 'B1', active: false },
            { name: 'B2', active: state.ramDualChannel },
          ].map((slot, idx) => (
            <g key={slot.name}>
              <rect
                x={85 + idx * 95}
                y="130"
                width="65"
                height="26"
                rx="4"
                fill={slot.active ? (state.ramDualChannel ? '#16a34a' : '#d97706') : '#1e293b'}
                stroke={slot.active ? '#ffffff' : '#475569'}
                strokeWidth="1.5"
              />
              <text x={117 + idx * 95} y="147" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                {slot.name} {slot.active ? '✓' : ''}
              </text>
            </g>
          ))}
          <text x="260" y="177" textAnchor="middle" fill="#cbd5e1" fontSize="10">
            {state.ramDualChannel
              ? 'Đang cắm A2 + B2: Bật Dual-Channel (Kênh đôi x2 tốc độ!)'
              : 'Đang cắm A1 + A2: Chỉ chạy Single-Channel — hãy bấm chuyển sang A2 + B2!'}
          </text>
        </svg>
      </div>
    );
  }

  // 4. 8-PIN CPU vs 6+2 PIN PCIE GPU (OR cables / wireCpu8Pin / wireGpuPcie / wire24Pin / wireCpuFan / wireFrontPanel / wireHdmi)
  if (target === 'cables' || target === 'wireCpu8Pin' || target === 'wireGpuPcie') {
    return (
      <div className="rounded-2xl bg-slate-950 border border-slate-700 p-4 space-y-2">
        <div className="text-xs font-bold text-amber-300">
          Soi Lỗ giắc cắm 8-Pin CPU (4+4) vs 8-Pin GPU (6+2 PCIe) — Tuyệt đối không cắm nhầm!
        </div>
        <svg viewBox="0 0 540 210" className="w-full h-auto rounded-xl bg-[#07101f] border border-slate-800">
          {/* Left Box: 8-Pin CPU EPS (4+4) */}
          <rect x="20" y="20" width="235" height="170" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <text x="137" y="42" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="bold">
            Cáp CPU EPS (4+4 Pin)
          </text>
          <text x="137" y="57" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
            Cắm góc trên trái Mainboard
          </text>
          {/* Row 1: +12V Yellow */}
          <KeyholeCell x={75} y={74} shape="chamfer" fill="#facc15" label="+12V" />
          <KeyholeCell x={105} y={74} shape="square" fill="#facc15" label="+12V" />
          <KeyholeCell x={140} y={74} shape="chamfer" fill="#facc15" label="+12V" />
          <KeyholeCell x={170} y={74} shape="chamfer" fill="#facc15" label="+12V" />
          {/* Row 2: GND Black/Slate */}
          <KeyholeCell x={75} y={104} shape="square" fill="#64748b" label="GND" />
          <KeyholeCell x={105} y={104} shape="chamfer" fill="#64748b" label="GND" />
          <KeyholeCell x={140} y={104} shape="chamfer" fill="#64748b" label="GND" />
          <KeyholeCell x={170} y={104} shape="chamfer" fill="#64748b" label="GND" />
          <text x="137" y="152" textAnchor="middle" fill="#facc15" fontSize="10" fontWeight="bold">
            Hàng TRÊN = +12V • Tách đôi 4 + 4
          </text>
          <text x="137" y="170" textAnchor="middle" fill="#cbd5e1" fontSize="9">
            Lỗ vuông (■) và lỗ vát góc (⬟) chống ngược
          </text>

          {/* Right Box: 8-Pin PCIe GPU (6+2) */}
          <rect x="285" y="20" width="235" height="170" rx="10" fill="#0f172a" stroke="#a855f7" strokeWidth="2" />
          <text x="402" y="42" textAnchor="middle" fill="#c084fc" fontSize="12" fontWeight="bold">
            Cáp VGA PCIe (6+2 Pin)
          </text>
          <text x="402" y="57" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
            Cắm vào Card Đồ họa RTX
          </text>
          {/* Row 1: GND Inverted! */}
          <KeyholeCell x={335} y={74} shape="chamfer" fill="#64748b" label="GND" />
          <KeyholeCell x={365} y={74} shape="chamfer" fill="#64748b" label="GND" />
          <KeyholeCell x={395} y={74} shape="square" fill="#64748b" label="GND" />
          <KeyholeCell x={432} y={74} shape="chamfer" fill="#64748b" label="+2" />
          {/* Row 2: +12V Bottom! */}
          <KeyholeCell x={335} y={104} shape="square" fill="#facc15" label="+12" />
          <KeyholeCell x={365} y={104} shape="square" fill="#facc15" label="+12" />
          <KeyholeCell x={395} y={104} shape="chamfer" fill="#facc15" label="+12" />
          <KeyholeCell x={432} y={104} shape="chamfer" fill="#64748b" label="GND" />
          <text x="402" y="152" textAnchor="middle" fill="#ef4444" fontSize="10" fontWeight="bold">
            Hàng DƯỚI = +12V (NGƯỢC CỰC CPU!)
          </text>
          <text x="402" y="170" textAnchor="middle" fill="#cbd5e1" fontSize="9">
            Tách làm cụm 6 chân + nhánh phụ 2 chân
          </text>
        </svg>
      </div>
    );
  }

  // 5. 24-PIN ATX CONNECTOR VIEW
  if (target === 'wire24Pin') {
    return (
      <div className="rounded-2xl bg-slate-950 border border-slate-700 p-4 space-y-2">
        <div className="text-xs font-bold text-amber-300">
          Soi 24 Lỗ Giắc Nguồn Chính 24-Pin ATX (2 hàng × 12 lỗ • Cắm cạnh phải Mainboard):
        </div>
        <svg viewBox="0 0 540 165" className="w-full h-auto rounded-xl bg-[#07101f] border border-slate-800">
          <rect x="40" y="25" width="460" height="90" rx="8" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
          <rect x="240" y="16" width="60" height="10" rx="3" fill="#94a3b8" />
          <text x="270" y="13" textAnchor="middle" fill="#94a3b8" fontSize="8.5">
            Ngàm gài nhựa (Quay ra mép ngoài Mainboard)
          </text>
          {Array.from({ length: 12 }).map((_, c) => (
            <g key={c}>
              <KeyholeCell
                x={62 + c * 35}
                y={40}
                shape={c % 2 === 0 ? 'square' : 'chamfer'}
                fill={c === 3 ? '#22c55e' : c > 8 ? '#facc15' : '#fb923c'}
                label={c === 3 ? 'PSON' : c > 8 ? '12V' : '3/5V'}
              />
              <KeyholeCell
                x={62 + c * 35}
                y={74}
                shape={c % 3 === 0 ? 'chamfer' : 'square'}
                fill={c % 2 === 0 ? '#64748b' : '#ef4444'}
                label={c % 2 === 0 ? 'GND' : '+5V'}
              />
            </g>
          ))}
          <text x="270" y="142" textAnchor="middle" fill="#38bdf8" fontSize="10" fontWeight="bold">
            Cắm dọc khe 24-Pin ATX bên phải Mainboard — Ấn thẳng đều tới khi ngàm khóa bật "Tách!"
          </text>
        </svg>
      </div>
    );
  }

  // 6. COOLER / 4-PIN PWM FAN HEADER
  if (target === 'cooler' || target === 'wireCpuFan') {
    return (
      <div className="rounded-2xl bg-slate-950 border border-slate-700 p-4 space-y-2">
        <div className="text-xs font-bold text-cyan-300">
          Soi Lỗ Giắc 4-Pin PWM (CPU_FAN) &amp; Đế Tản nhiệt (Lưu ý Seal Nilon):
        </div>
        <svg viewBox="0 0 520 175" className="w-full h-auto rounded-xl bg-[#07101f] border border-slate-800">
          {/* Left: Cooler Base Cross Section */}
          <rect x="25" y="25" width="215" height="125" rx="8" fill="#0f172a" stroke="#38bdf8" />
          <rect x="65" y="112" width="135" height="18" fill="#cbd5e1" />
          <text x="132" y="124" textAnchor="middle" fill="#0f172a" fontSize="9" fontWeight="bold">
            Lưng CPU (IHS)
          </text>
          <rect x="65" y="102" width="135" height="8" fill={state.coolerPeelRemoved ? '#94a3b8' : '#facc15'} />
          <text x="132" y="96" textAnchor="middle" fill={state.coolerPeelRemoved ? '#22c55e' : '#ef4444'} fontSize="9" fontWeight="bold">
            {state.coolerPeelRemoved ? '✓ Đã bóc seal + Lớp keo mỏng' : '⚠ CHƯA BÓC SEAL NILON VÀNG!'}
          </text>
          <rect x="55" y="38" width="155" height="50" fill="#94a3b8" stroke="#64748b" />
          <text x="132" y="66" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="bold">
            Khối 14 Lá nhôm + 4 Ống đồng
          </text>

          {/* Right: 4-Pin PWM Socket */}
          <rect x="275" y="25" width="220" height="125" rx="8" fill="#0f172a" stroke="#22c55e" />
          <text x="385" y="47" textAnchor="middle" fill="#22c55e" fontSize="11" fontWeight="bold">
            Giắc Quạt 4-Pin (CPU_FAN)
          </text>
          <rect x="315" y="65" width="140" height="10" fill="#e2e8f0" />
          {['GND', '+12V', 'RPM', 'PWM'].map((pinName, i) => (
            <g key={pinName}>
              <rect x={324 + i * 32} y="78" width="24" height="28" rx="3" fill="#1e293b" stroke="#22c55e" />
              <circle cx={336 + i * 32} cy="92" r="4" fill="#facc15" />
              <text x={336 + i * 32} y="122" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="bold">
                {pinName}
              </text>
            </g>
          ))}
          <text x="385" y="140" textAnchor="middle" fill="#94a3b8" fontSize="8.5">
            Rãnh trượt nhựa khớp đúng gờ định vị chống cắm ngược
          </text>
        </svg>
      </div>
    );
  }

  // 7. F_PANEL 9-PIN MAP
  if (target === 'wireFrontPanel') {
    return (
      <div className="rounded-2xl bg-slate-950 border border-slate-700 p-4 space-y-2">
        <div className="text-xs font-bold text-amber-300">
          Soi Lỗ Cụm Chân 9-Kim F_PANEL (Góc dưới phải Mainboard) — Cắm Nút Power &amp; Đèn LED:
        </div>
        <svg viewBox="0 0 520 165" className="w-full h-auto rounded-xl bg-[#07101f] border border-slate-800">
          <rect x="55" y="25" width="410" height="110" rx="8" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
          {/* Top Row Pins 1-5 */}
          <KeyholeCell x={90} y={42} shape="square" fill="#38bdf8" label="PL+" />
          <KeyholeCell x={140} y={42} shape="square" fill="#0284c7" label="PL-" />
          <KeyholeCell x={210} y={42} shape="square" fill="#f97316" label="PWR" />
          <KeyholeCell x={260} y={42} shape="square" fill="#ea580c" label="PWR" />
          <KeyholeCell x={335} y={42} shape="empty" fill="#090d16" label="NO" />
          {/* Bottom Row Pins 6-10 */}
          <KeyholeCell x={90} y={84} shape="square" fill="#ef4444" label="HD+" />
          <KeyholeCell x={140} y={84} shape="square" fill="#b91c1c" label="HD-" />
          <KeyholeCell x={210} y={84} shape="square" fill="#22c55e" label="RST" />
          <KeyholeCell x={260} y={84} shape="square" fill="#16a34a" label="RST" />
          <KeyholeCell x={335} y={84} shape="empty" fill="#090d16" label="NC" />
          <text x="412" y="60" textAnchor="middle" fill="#fbbf24" fontSize="9.5" fontWeight="bold">
            PWR_SW / RST_SW:
          </text>
          <text x="412" y="76" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
            Không phân cực +/-
          </text>
          <text x="412" y="102" textAnchor="middle" fill="#38bdf8" fontSize="9.5" fontWeight="bold">
            Đèn LED (+ / -):
          </text>
          <text x="412" y="116" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
            (+) quay bên TRÁI
          </text>
        </svg>
      </div>
    );
  }

  // 8. GPU / HDMI CONNECTOR & REAR PORT COMPARISON
  if (target === 'gpu' || target === 'wireHdmi') {
    return (
      <div className="rounded-2xl bg-slate-950 border border-slate-700 p-4 space-y-2">
        <div className="text-xs font-bold text-emerald-300">
          Soi Lỗ Giắc HDMI &amp; Vị trí Cắm đúng mặt sau Case (Card RTX vs Mainboard):
        </div>
        <svg viewBox="0 0 520 175" className="w-full h-auto rounded-xl bg-[#07101f] border border-slate-800">
          {/* HDMI Plug Cross Section */}
          <rect x="20" y="25" width="215" height="125" rx="8" fill="#0f172a" stroke="#22c55e" />
          <text x="127" y="47" textAnchor="middle" fill="#22c55e" fontSize="11" fontWeight="bold">
            Đầu Cắm HDMI 19 Chân
          </text>
          <polygon points="67,72 187,72 187,98 171,112 83,112 67,98" fill="#334155" stroke="#e2e8f0" strokeWidth="2.5" />
          <rect x="87" y="88" width="80" height="6" rx="2" fill="#facc15" />
          <text x="127" y="134" textAnchor="middle" fill="#cbd5e1" fontSize="9">
            Hình thang vát 2 góc → Cắm 1 chiều duy nhất
          </text>

          {/* Right: Rear Case Bracket Comparison */}
          <rect x="250" y="25" width="250" height="125" rx="8" fill="#0f172a" stroke="#38bdf8" />
          <rect x="266" y="40" width="50" height="32" rx="4" fill="#1e293b" stroke={!state.hdmiInGpu && state.hdmiPlugged ? '#ef4444' : '#64748b'} strokeWidth="2" />
          <text x="291" y="60" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold">
            HDMI
          </text>
          <text x="326" y="53" fill="#f87171" fontSize="9.5" fontWeight="bold">
            ✖ Lỗ HDMI Mainboard
          </text>
          <text x="326" y="67" fill="#fca5a5" fontSize="8.5">
            (BỎ QUA khi đã gắn Card RTX!)
          </text>
          <rect x="266" y="95" width="50" height="34" rx="4" fill="#064e3b" stroke="#22c55e" strokeWidth="2.5" />
          <text x="291" y="116" textAnchor="middle" fill="#4ade80" fontSize="8" fontWeight="bold">
            RTX
          </text>
          <text x="326" y="109" fill="#4ade80" fontSize="10" fontWeight="bold">
            ✓ Lỗ HDMI Card RTX
          </text>
          <text x="326" y="123" fill="#86efac" fontSize="8.5">
            (CẮM VÀO ĐÂY — Xuất hình chuẩn)
          </text>
        </svg>
      </div>
    );
  }

  // 9. NVME / PSU HARDWARE CLOSE-UP
  if (target === 'nvme') {
    return (
      <div className="rounded-2xl bg-slate-950 border border-slate-700 p-4 space-y-2">
        <div className="text-xs font-bold text-cyan-300">
          Kỹ thuật Vật lý Gắn Ổ cứng M.2 NVMe (Nghiêng 30° → Ép xuống → Bắt ốc):
        </div>
        <svg viewBox="0 0 520 140" className="w-full h-auto rounded-xl bg-[#07101f] border border-slate-800">
          <line x1="40" y1="108" x2="480" y2="108" stroke="#475569" strokeWidth="4" />
          <rect x="65" y="88" width="24" height="24" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <g transform="rotate(-20 88 98)">
            <rect x="85" y="86" width="150" height="16" rx="2" fill="#0284c7" stroke="#e2e8f0" />
            <text x="160" y="97" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="bold">
              1. Đẩy nghiêng 30°
            </text>
          </g>
          <rect x="315" y="92" width="140" height="16" rx="2" fill="#16a34a" stroke="#e2e8f0" />
          <circle cx="452" cy="94" r="6" fill="#e2e8f0" />
          <text x="385" y="82" textAnchor="middle" fill="#4ade80" fontSize="9.5" fontWeight="bold">
            2. Ép ngang xuống &amp; Siết ốc giữ
          </text>
        </svg>
      </div>
    );
  }

  // PSU Rear Switch & Modular Ports
  return (
    <div className="rounded-2xl bg-slate-950 border border-slate-700 p-4 space-y-2">
      <div className="text-xs font-bold text-amber-300">
        Mặt Sau Nguồn PSU (Ổ điện 220V + Công tắc I/O) &amp; Các Cổng Ra Modular:
      </div>
      <svg viewBox="0 0 520 155" className="w-full h-auto rounded-xl bg-[#07101f] border border-slate-800">
        <rect x="30" y="25" width="215" height="105" rx="8" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
        <rect x="52" y="55" width="54" height="44" rx="4" fill="#1e293b" stroke="#94a3b8" />
        <text x="79" y="82" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontWeight="bold">
          220V AC
        </text>
        <rect
          x="145"
          y="55"
          width="58"
          height="44"
          rx="5"
          fill={state.psuSwitchOn ? '#16a34a' : '#dc2626'}
          stroke="#ffffff"
          strokeWidth="2"
        />
        <text x="174" y="82" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="bold">
          {state.psuSwitchOn ? 'I (ON)' : 'O (OFF)'}
        </text>
        <text x="137" y="42" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="bold">
          Mặt sau PSU (Phải bật chữ I!)
        </text>

        <rect x="275" y="25" width="215" height="105" rx="8" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
        <text x="382" y="44" textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="bold">
          Ngõ ra dây (Modular Ports)
        </text>
        <rect x="292" y="58" width="76" height="24" rx="3" fill="#1e293b" stroke="#f59e0b" />
        <text x="330" y="74" textAnchor="middle" fill="#fde68a" fontSize="8.5">
          24-Pin ATX
        </text>
        <rect x="380" y="58" width="90" height="24" rx="3" fill="#1e293b" stroke="#38bdf8" />
        <text x="425" y="74" textAnchor="middle" fill="#7dd3fc" fontSize="8.5">
          4+4 CPU EPS
        </text>
        <rect x="292" y="92" width="90" height="24" rx="3" fill="#1e293b" stroke="#a855f7" />
        <text x="337" y="108" textAnchor="middle" fill="#d8b4fe" fontSize="8.5">
          6+2 PCIe VGA
        </text>
        <rect x="394" y="92" width="76" height="24" rx="3" fill="#1e293b" stroke="#22c55e" />
        <text x="432" y="108" textAnchor="middle" fill="#86efac" fontSize="8.5">
          SATA Power
        </text>
      </svg>
    </div>
  );
}
