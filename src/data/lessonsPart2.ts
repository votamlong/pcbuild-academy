import type { PcLesson } from '../types/pc';

export const PC_LESSONS_PART_2: PcLesson[] = [
  // ==================== CẤP ĐỘ 4: BUILD CẤU HÌNH & TƯƠNG THÍCH ====================
  {
    id: 'pc-4-1-tuong-thich-socket-ram-case',
    levelId: 'build-match',
    order: 10,
    title: 'Kiểm tra Tương thích 5 điểm: Socket CPU – RAM – Case – GPU – PSU',
    durationMinutes: 18,
    xpReward: 115,
    summary: 'Tránh sai lầm "tiền mất tật mang" khi tự đặt mua linh kiện rời về lắp: khớp Socket, chuẩn RAM DDR4/DDR5, chiều dài GPU và khổ Mainboard ATX/mATX.',
    keyTakeaways: [
      'Điểm 1: Socket CPU phải khớp 100% với Mainboard (VD Intel Gen 12–14 dùng LGA1700; AMD Ryzen 7000 dùng AM5).',
      'Điểm 2: Mainboard quy định chuẩn RAM (B760M DDR4 chỉ nhận RAM DDR4; Z790 DDR5 chỉ nhận DDR5).',
      'Điểm 3 & 4: Vỏ Case nhỏ Mini-Tower mATX không đút vừa Mainboard khổ to ATX và thường cấn Card 3 Fan dài trên 300mm!',
    ],
    sections: [
      {
        heading: '1. Bảng 5 câu hỏi kiểm tra trước khi bấm nút "Đặt mua linh kiện"',
        bullets: [
          '1. Socket khớp chưa? Đừng mua Chip Ryzen AM5 ghép với Mainboard LGA1700!',
          '2. Chuẩn RAM khớp chưa? Cùng 1 dòng chipset Intel B760 nhưng hãng bán cả bản D4 (DDR4) lẫn bản D5 (DDR5).',
          '3. Mainboard lọt vỏ Case không? ATX > mATX > ITX; Case Mini-ITX/mATX chỉ gắn được bo mạch vừa cỡ trở xuống.',
          '4. Chiều dài Card đồ họa (mm) & Chiều cao Tản khí (mm) có cấn mặt trước hay chạm kính hông Case không?',
          '5. Công suất PSU có đủ gánh lúc CPU + GPU chạy 100% đồng thời không?',
        ],
      },
      {
        heading: '2. Khái niệm Nghẽn cổ chai (Bottleneck) trong phối cấu hình',
        body: 'Nếu lắp chip cực yếu Core i3 đời cũ với Card RTX 4080, Card phải ngồi chờ CPU xử lý game → lãng phí tiền VGA. Ngược lại, dùng Core i7/i9 chạy đồ họa mà dùng GT 710 lại yếu phần dựng hình 3D. Hãy dùng Công cụ Kiểm tra Tương thích bên dưới để tự phối cấu hình tối ưu!',
      },
    ],
    realWorldExample: 'Rất nhiều bạn tự săn sale mua Mainboard B760M DDR4 giá tốt nhưng lại đặt kèm kit RAM DDR5 thời thượng — về nhà mở hộp không thể nào ấn thanh RAM vào khe được vì lệch rãnh khuyết.',
    interactiveLab: 'psu-compat',
    quizzes: [
      {
        id: 'pc4-1-q1',
        question: 'Bạn chọn CPU AMD Ryzen 5 7600 (Socket AM5). Bo mạch chủ nào sau đây gắn vừa đúng chuẩn?',
        options: ['Mainboard Intel Z790 (LGA1700)', 'Mainboard AMD B650M (AM5)', 'Mainboard Intel H610 (LGA1700)', 'Mainboard LGA1151'],
        correctIndex: 1,
        explanation: 'Chipset dòng B650/X670 sử dụng ổ cắm Socket AM5 tương thích chuẩn với AMD Ryzen 7000/9000 Series.',
      },
      {
        id: 'pc4-1-q2',
        question: 'Vỏ Case Mini-Tower ghi thông số "Hỗ trợ Mainboard mATX / ITX, VGA dài tối đa 270mm". Linh kiện nào sau đây KHÔNG lắp lọt?',
        options: [
          'Mainboard B760M mATX và RTX 4060 dài 240mm',
          'Mainboard Z790 kích thước ATX chuẩn lớn hoặc Card 3-Fan dài 315mm',
          'Ổ cứng SSD M.2 NVMe',
          'Thanh RAM DDR5',
        ],
        correctIndex: 1,
        explanation: 'Mainboard ATX dài hơn khay mATX và Card 315mm vượt quá chiều dài bên trong 270mm của vỏ Case.',
      },
      {
        id: 'pc4-1-q3',
        question: 'Hiện tượng "Nghẽn cổ chai (Bottleneck)" xảy ra khi nào?',
        options: [
          'Quạt tản nhiệt quay quá êm',
          'Một linh kiện quá yếu (VD CPU quá chậm hoặc RAM quá ít) kìm hãm khiến linh kiện mạnh khác không phát huy hết công suất',
          'Cáp mạng cắm đúng chuẩn Gigabit',
          'Lắp ổ SSD tốc độ nhanh',
        ],
        correctIndex: 1,
        explanation: 'Cấu hình cân đối giữa CPU, RAM, GPU giúp tối ưu từng đồng chi phí bỏ ra mà không linh kiện nào bị chờ đợi.',
      },
    ],
  },
  {
    id: 'pc-4-2-tinh-cong-suat-psu',
    levelId: 'build-match',
    order: 11,
    title: 'Tính Toán Công Suất Điện (Wattage) & Chọn Nguồn PSU Dư tải Bền Bỉ',
    durationMinutes: 16,
    xpReward: 115,
    summary: 'Học công thức tính tổng công suất thực (TDP CPU + TDP GPU + Hệ thống + 30% Headroom) để chọn nguồn 450W / 650W / 850W chính xác.',
    keyTakeaways: [
      'Công thức kỹ thuật viên: PSU Khuyên dùng ≈ (TDP Tối đa CPU + TDP Tối đa GPU + 60W Quạt/SSD/Main) × 1.3 (dự phòng 30%).',
      'Nguồn chạy ở mức tải 50%–70% đạt hiệu suất cao nhất, quạt nguồn êm ái và kéo dài tuổi thọ tụ điện gấp đôi so với nguồn chạy sát 98%.',
      'Tuyệt đối không dùng "Nguồn No-Name 500W giá 200k" (công suất thật chỉ ~200W) kéo Card rời có nguồn phụ!',
    ],
    sections: [
      {
        heading: '1. Ví dụ tính nguồn thật cho dàn máy i5 + RTX 4070 Super',
        bullets: [
          'CPU Intel i5-14400F chạy tối đa (Turbo): ~115W',
          'Card đồ họa RTX 4070 Super đỉnh điểm: ~220W',
          'Mainboard + 2 thanh RAM DDR5 + SSD NVMe + 4 Quạt RGB: ~65W',
          'Tổng công suất thực (Peak Load) = 115 + 220 + 65 = 400W.',
          'Nhân hệ số an toàn 1.3 (+30% chống sụt áp khi VGA nháy đỉnh) = 520W → Chọn PSU chuẩn **650W 80 Plus Bronze/Gold** là chuẩn đẹp!',
        ],
      },
      {
        heading: '2. Các lớp bảo vệ quan trọng trong nguồn PSU xịn',
        body: 'Nguồn uy tín luôn tích hợp mạch bảo vệ OVP (Quá áp), OCP (Quá dòng), OPP (Quá tải), SCP (Ngắn mạch khi chẳng may chạm dây) — tự ngắt điện trong tích tắc để cứu Mainboard & Card đắt tiền.',
      },
    ],
    realWorldExample: 'Thay vì mạo hiểm dùng nguồn cũ 450W kéo bộ i7-14700K (253W) + RTX 4070 Super (220W), công cụ PSU Calculator cảnh báo ngay tổng tải ~540W cần tối thiểu 750W–850W!',
    interactiveLab: 'psu-compat',
    quizzes: [
      {
        id: 'pc4-2-q1',
        question: 'Tổng công suất đỉnh của một dàn PC là 420W. Bạn nên chọn bộ nguồn PSU mức công suất nào để máy mát, bền và dư tải nâng cấp?',
        options: ['350W Non-name', '400W sát nút', '600W – 650W (chuẩn 80 Plus Bronze/Gold có ~30% dự phòng)', '2000W cho phòng máy công nghiệp'],
        correctIndex: 2,
        explanation: '420W × 1.3 ≈ 546W; nguồn 600W–650W giúp hệ thống chạy quanh mức 65% công suất — điểm ngọt hiệu suất và độ bền của tụ điện.',
      },
      {
        id: 'pc4-2-q2',
        question: 'Mạch bảo vệ nào trên nguồn PSU xịn tự ngắt điện ngay lập tức khi phát hiện hai dây +12V và Mass (GND) bị chập nhau?',
        options: ['RGB Sync', 'SCP (Short Circuit Protection — Bảo vệ ngắn mạch)', 'XMP Profile', 'Turbo Boost'],
        correctIndex: 1,
        explanation: 'SCP phát hiện đoản mạch và cắt nguồn trong vài mili-giây tránh gây cháy nổ dây dẫn.',
      },
      {
        id: 'pc4-2-q3',
        question: 'Điều gì hay xảy ra nếu bộ nguồn PSU yếu hơn mức điện tiêu thụ của CPU + GPU lúc chơi game nặng?',
        options: [
          'FPS tăng lên gấp đôi',
          'Máy đang vào game nặng bị tắt phụp đột ngột (hoặc khởi động lại liên tục) do sụt áp / kích hoạt quá tải',
          'Ổ cứng tự nâng dung lượng',
          'Wi-Fi bắt xa hơn',
        ],
        correctIndex: 1,
        explanation: 'Khi vào game GPU và CPU đồng loạt hút dòng cao; nguồn yếu bị sụt điện áp hoặc ngắt OPP làm sập máy tức thì.',
      },
    ],
  },
  {
    id: 'pc-4-3-cau-hinh-theo-nhu-cau',
    levelId: 'build-match',
    order: 12,
    title: 'Thiết kế PC theo từng Nhu cầu: Văn phòng, Đồ họa AI & Gaming 2K',
    durationMinutes: 15,
    xpReward: 110,
    summary: 'Phân bổ ngân sách thông minh cho 3 bài toán mua PC thực tế nhất cho học sinh, sinh viên IT/Đồ họa và game thủ.',
    keyTakeaways: [
      'PC Học tập / Văn phòng: Ưu tiên CPU có nhân đồ họa tích hợp (iGPU — không đuôi "F"), 16GB RAM Dual-Channel & SSD NVMe nhanh, KHÔNG cần tốn tiền mua Card rời đắt đỏ.',
      'PC Lập trình AI / Đồ họa 3D: Cần GPU NVIDIA nhiều VRAM (12GB+ hỗ trợ CUDA), 32GB–64GB RAM và CPU nhiều nhân.',
      'PC Gaming: Card đồ họa (GPU) chiếm 40–50% ngân sách, đi kèm CPU xung cao & tản nhiệt tốt.',
    ],
    sections: [
      {
        heading: '1. Tránh hiểu nhầm chip "F" của Intel khi build máy không Card rời!',
        body: 'Các mã CPU Intel có chữ **F** ở cuối (VD: `i3-12100F`, `i5-14400F`) ĐÃ BỊ CẮT BỎ nhân đồ họa tích hợp (iGPU) để giá rẻ hơn. Nếu mua chip "F" mà không gắn thêm Card màn hình rời, bạn cắm dây màn hình vào Mainboard sẽ KHÔNG BAO GIỜ LÊN HÌNH!',
      },
      {
        heading: '2. Bảng tỷ trọng phân bổ linh kiện theo mục đích',
        bullets: [
          'Học sinh Tin học / Lập trình Web / Office: Core i3-12100 (có iGPU) + 16GB RAM + SSD 500GB + Nguồn 450W–500W.',
          'Sinh viên AI / Video Edit / Blender: Core i5/i7 nhiều nhân + 32GB DDR5 + RTX 4070 Super (12GB VRAM) + Nguồn 750W.',
          'Gaming 2K 144Hz: Ryzen 5 7600 / Core i5-14400F + 32GB DDR5 + RTX 4060/4070 + Màn hình tần số quét cao.',
        ],
      },
    ],
    realWorldExample: 'Một phụ huynh mua cho con học Word/Excel chip i5-13400F nhưng không mua VGA rời vì tưởng máy nào cũng tự lên hình → Kết quả về nhà mở máy đèn VGA sáng trắng tinh không xuất hình!',
    interactiveLab: 'psu-compat',
    quizzes: [
      {
        id: 'pc4-3-q1',
        question: 'Học sinh chỉ dùng máy tính học Tin học văn phòng, lướt web, lập trình Python/C++ và KHÔNG mua Card đồ họa rời. Nếu chọn Intel i5-14400F có được không?',
        options: [
          'Được, máy lên hình bình thường qua cổng Mainboard',
          'Không được! Chip hậu tố "F" không có GPU tích hợp nên bắt buộc phải có Card rời mới xuất hình; nên đổi sang bản không có "F" (i5-14400 / i3-12100)',
          'Được nếu mua thêm ổ SSD NVMe',
          'Được nếu dùng màn hình 144Hz',
        ],
        correctIndex: 1,
        explanation: 'CPU Intel ký hiệu "F" (Disable iGPU) không có chip đồ họa bên trong; không gắn VGA rời máy sẽ báo lỗi VGA không có hình.',
      },
      {
        id: 'pc4-3-q2',
        question: 'Với sinh viên chạy mô hình AI / Deep Learning hoặc dựng phim 3D nặng, linh kiện nào ảnh hưởng trực tiếp tới tốc độ train & render CUDA nhiều nhất?',
        options: [
          'Vỏ Case có 6 quạt LED RGB',
          'Card đồ họa rời GPU có nhiều nhân CUDA & dung lượng VRAM lớn (12GB+)',
          'Ổ đĩa DVD đọc ghi',
          'Chuột gaming không dây',
        ],
        correctIndex: 1,
        explanation: 'Tác vụ tính toán ma trận song song AI và dựng hình 3D phụ thuộc mạnh vào kiến trúc GPU và bộ nhớ VRAM.',
      },
      {
        id: 'pc4-3-q3',
        question: 'Dung lượng RAM và loại ổ cứng khuyến nghị tối thiểu để dùng Windows 11 + Chrome + VS Code mượt mà hiện nay là gì?',
        options: ['4GB RAM + Ổ HDD cơ', '16GB RAM (Dual-Channel) + Ổ SSD NVMe', '2GB RAM + Thẻ nhớ SD', 'Không cần RAM nếu có ổ SSD'],
        correctIndex: 1,
        explanation: '16GB RAM kết hợp ổ SSD NVMe giúp khởi động Windows trong dưới 10 giây và chạy đa nhiệm mượt mà.',
      },
    ],
  },

  // ==================== CẤP ĐỘ 5: BIOS/UEFI & BẮT BỆNH KỸ THUẬT VIÊN ====================
  {
    id: 'pc-5-1-bios-xmp-boot',
    levelId: 'bios-debug',
    order: 13,
    title: 'Làm chủ BIOS / UEFI: Kích hoạt XMP/EXPO RAM & Thiết lập Boot Windows',
    durationMinutes: 17,
    xpReward: 120,
    summary: 'Cách vào BIOS (Delete / F2), kiểm tra nhiệt độ CPU & sức khỏe phần cứng lần đầu, bật XMP/EXPO mở khóa tốc độ RAM thật và tạo USB cài Windows.',
    keyTakeaways: [
      'Khi mới lắp RAM DDR5-6000 hoặc DDR4-3200 vào, Mainboard mặc định chạy an toàn ở xung chậm (4800 hoặc 2133 MHz) — phải vào BIOS bật XMP/EXPO mới đạt đúng tốc độ đã mua!',
      'Kiểm tra ngay màn hình BIOS Monitor: CPU Idle chuẩn nằm ở 32°C–45°C; nếu thấy vọt 80°C+ ngay trong BIOS hãy tắt máy kiểm tra tản nhiệt ngay lập tức!',
      'Đặt chế độ Boot chuẩn UEFI (tắt CSM) để Windows nhận định dạng phân vùng GPT nhanh và bảo mật Secure Boot / TPM 2.0 cho Windows 11.',
    ],
    sections: [
      {
        heading: '1. 4 Mục Bắt buộc kiểm tra ngay lần đầu vào BIOS',
        bullets: [
          'System Summary: Đếm lại đúng tên CPU, tổng dung lượng RAM (32GB hay mới nhận 16GB?) và tên ổ SSD NVMe.',
          'XMP / DOCP / EXPO Profile: Đổi từ Disabled sang Profile 1 để RAM chạy hết băng thông quảng cáo.',
          'Hardware Monitor / Smart Fan: Xem nhiệt độ CPU ở chế độ nghỉ (~38°C) và đường cong Fan Curve.',
          'Boot Priority: Chọn USB Flash chứa bộ cài Windows UEFI lên vị trí #1 để cài hệ điều hành.',
        ],
      },
      {
        heading: '2. Lỗi quên Clear CMOS khi ép xung RAM quá đà',
        body: 'Nếu bạn lỡ chỉnh thông số RAM trong BIOS quá cao làm máy bật không lên hình, hãy rút phích điện và tháo cục pin cúc áo CR2032 tròn bóng trên Mainboard khoảng 30 giây (hoặc chập chân JBAT1) để xóa sạch cài đặt lỗi về mặc định nhà sản xuất!',
      },
    ],
    realWorldExample: 'Rất nhiều bạn mua cặp RAM "Bus 3200MHz" hay "6000MHz" dùng cả năm trời mở Task Manager vẫn thấy ghi 2133/4800MHz chỉ vì chưa gạt công tắc XMP/EXPO trong BIOS.',
    codeSnippets: [
      {
        language: 'bios',
        label: 'BIOS Checklist (UEFI)',
        filename: 'bios_first_boot.cfg',
        code: `[UEFI BIOS CHECKLIST - SAU KHI LẮP MÁY XONG]
1. Phím tắt vào BIOS lúc khởi động: Nhấn liên tục [Del] hoặc [F2]
2. Ai Tweaker / OC -> X.M.P / EXPO : [Profile 1 - DDR5-6000 CL30]
3. Hardware Monitor -> CPU Temp      : [38°C] (An toàn < 50°C lúc nghỉ)
4. Boot -> Boot Mode Select          : [UEFI Only] (TPM 2.0 + Secure Boot ON)
5. Save & Exit                       : Nhấn [F10] -> Enter`,
        lineNotes: [
          { lines: '2', explanation: 'Gõ phím Delete hoặc F2 ngay khi logo hãng Mainboard vừa nhá lên.' },
          { lines: '3', explanation: 'Kích hoạt XMP/EXPO đưa xung RAM về đúng thông số nhà sản xuất ghi trên vỏ hộp.' },
          { lines: '4', explanation: 'Luôn liếc nhìn nhiệt độ CPU 10 giây; nếu leo vùn vụt >85°C là lắp tản bị hở/quên bóc seal!' },
        ],
      },
      {
        language: 'powershell',
        label: 'Kiểm tra trên Windows',
        filename: 'check_hardware.ps1',
        code: `# Kiểm tra tốc độ RAM thực tế (xem đã bật XMP chưa)
Get-CimInstance Win32_PhysicalMemory | Select-Object DeviceLocator, Capacity, ConfiguredClockSpeed

# Kiểm tra nhiệt độ & trạng thái ổ SSD
Get-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus, Size`,
        lineNotes: [
          { lines: '2', explanation: 'Cột ConfiguredClockSpeed hiển thị xung RAM đang chạy thật trong Windows.' },
          { lines: '5', explanation: 'Kiểm tra ổ SSD đã nhận chuẩn MediaType SSD và HealthStatus Healthy chưa.' },
        ],
      },
    ],
    interactiveLab: 'troubleshoot',
    quizzes: [
      {
        id: 'pc5-1-q1',
        question: 'Bạn lắp 2 thanh RAM DDR4-3200MHz nhưng vào Windows Task Manager thấy báo tốc độ 2133MHz. Cần làm gì để RAM chạy đúng 3200MHz?',
        options: [
          'Mua thêm ổ cứng HDD 1TB',
          'Khởi động lại nhấn Del/F2 vào BIOS và bật chế độ XMP (hoặc DOCP/EXPO) lên Profile 1, nhấn F10 lưu lại',
          'Tháo bớt 1 thanh RAM ra',
          'Cắm thêm quạt RGB vào vỏ Case',
        ],
        correctIndex: 1,
        explanation: 'XMP/EXPO nạp hồ sơ điện áp và xung nhịp tối ưu đã được hãng RAM kiểm chứng sẵn thay cho mức JEDEC mặc định.',
      },
      {
        id: 'pc5-1-q2',
        question: 'Khi vừa mới bật máy vào màn hình BIOS ngồi không làm gì mà thấy báo nhiệt độ CPU vọt lên 92°C, cần phản ứng thế nào?',
        options: [
          'Cứ cài Windows bình thường, cài xong máy tự mát',
          'Tắt điện ngay lập tức kiểm tra: quạt CPU có cắm dây CPU_FAN chưa, ốc tản có lỏng hay quên bóc miếng nilon đáy tản không',
          'Đặt thêm màn hình thứ 2',
          'Tăng tốc độ chuột trong Windows',
        ],
        correctIndex: 1,
        explanation: 'Ở trạng thái rảnh trong BIOS, CPU chỉ nên quanh 35–48°C; mức >85°C chắc chắn tản nhiệt không tiếp xúc hoặc bơm/quạt không chạy.',
      },
      {
        id: 'pc5-1-q3',
        question: 'Pin tròn CR2032 nằm trên Mainboard có công dụng gì đặc biệt khi máy gặp lỗi ép xung không vào được BIOS?',
        options: [
          'Chạy thay pin laptop khi cúp điện',
          'Nuôi bộ nhớ CMOS lưu cấu hình BIOS; tháo pin 30 giây sẽ Reset sạch BIOS về mặc định an toàn',
          'Tăng dung lượng Card màn hình',
          'Lưu tài liệu Word/Excel',
        ],
        correctIndex: 1,
        explanation: 'Clear CMOS bằng cách tháo pin CR2032 (khi đã rút điện PSU) giúp xóa bỏ cấu hình xung lỗi kẹt boot.',
      },
    ],
  },
  {
    id: 'pc-5-2-doc-den-ez-debug-led',
    levelId: 'bios-debug',
    order: 14,
    title: 'Bắt bệnh Chuyên sâu qua Đèn EZ Debug LED (CPU / DRAM / VGA / BOOT)',
    durationMinutes: 18,
    xpReward: 125,
    summary: 'Đọc vị chính xác chiếc máy tính bị kẹt ở bước nào trong chuỗi kiểm tra POST bằng 4 bóng LED nhỏ bên cạnh khe nguồn 24-Pin.',
    keyTakeaways: [
      'Trong quá trình bật máy, Mainboard lần lượt chớp sáng 4 đèn kiểm tra theo thứ tự: CPU → DRAM → VGA → BOOT rồi tắt hẳn khi vào Windows.',
      'Đèn dừng sáng ở tên nào lâu bất thường kèm màn hình đen thì lỗi nằm CHÍNH XÁC tại bộ phận đó!',
      'Đèn CPU đỏ: kiểm tra dây 8-Pin CPU & Socket; Đèn DRAM vàng: vệ sinh & ấn kịch RAM A2/B2; Đèn VGA trắng: dây 8-Pin PCIe & cổng HDMI trên GPU; Đèn BOOT xanh: kiểm tra ổ SSD NVMe.',
    ],
    sections: [
      {
        heading: '1. Bản đồ chẩn đoán 4 đèn EZ Debug LED',
        bullets: [
          '🔴 Đèn CPU sáng đỏ: Chưa cắm đầu 8-Pin CPU (4+4), lắp lệch CPU, cong chân Socket hoặc BIOS chưa cập nhật hỗ trợ CPU đời mới.',
          '🟡 Đèn DRAM sáng cam/vàng: Thanh RAM cắm lỏng chưa kêu "tách" 2 đầu, chân đồng bám bụi hoặc lỗi 1 thanh RAM.',
          '⚪ Đèn VGA sáng trắng: Quên cắm nguồn phụ 6+2 Pin GPU, cắm lỏng khe PCIe x16 hoặc màn hình chưa bật / chưa cắm dây vào GPU.',
          '🟢 Đèn BOOT sáng xanh: Ổ SSD M.2 chưa nhận hoặc chưa cài hệ điều hành Windows.',
        ],
      },
      {
        heading: '2. Phương pháp "Loại trừ tối giản" (Minimum Boot) của thợ chuyên nghiệp',
        body: 'Khi gặp ca lỗi khó đoán, kỹ thuật viên rút sạch các thứ phụ (rút toàn bộ SSD, USB ngoài, quạt phụ, chỉ giữ lại 1 thanh RAM ở khe A2 + CPU + Tản + Nguồn) để thử bật kiểm tra xem máy qua được bước DRAM hay không.',
      },
    ],
    realWorldExample: 'Thực hành ngay ở Xưởng Bắt Bệnh bên dưới với 6 ca pan thực tế để luyện phản xạ nhìn đèn EZ Debug LED sửa máy trong 30 giây!',
    interactiveLab: 'troubleshoot',
    quizzes: [
      {
        id: 'pc5-2-q1',
        question: 'Quạt Case & quạt CPU quay mạnh nhưng màn hình tối đen, nhìn lên góc phải Mainboard thấy đèn EZ Debug [DRAM] sáng vàng đứng im. Bạn kiểm tra phần nào trước?',
        options: [
          'Rút điện, tháo thanh RAM lau sạch chân vàng và ấn chặt kịch ngàm hai đầu khe A2/B2',
          'Thay nguồn PSU 1000W mới',
          'Cài lại Windows bằng USB',
          'Đổi chuột gaming mới',
        ],
        correctIndex: 0,
        explanation: 'Đèn DRAM sáng cố định báo hiệu quá trình kiểm tra bộ nhớ RAM thất bại (phổ biến nhất là cắm hơi hở một đầu ngàm).',
      },
      {
        id: 'pc5-2-q2',
        question: 'Thứ tự kiểm tra 4 đèn EZ Debug LED khi máy tính thực hiện POST là trình tự nào?',
        options: ['BOOT → VGA → DRAM → CPU', 'CPU → DRAM → VGA → BOOT', 'GPU → Nguồn → Chuột → Bàn phím', 'SSD → RAM → CPU'],
        correctIndex: 1,
        explanation: 'Mainboard luôn đánh thức và kiểm tra CPU đầu tiên, kế đến RAM (DRAM), rồi xuất hình (VGA) và cuối cùng tìm hệ điều hành trên ổ đĩa (BOOT).',
      },
      {
        id: 'pc5-2-q3',
        question: 'Màn hình hiện thẳng vào BIOS không thấy Windows đâu và đèn [BOOT] trên Mainboard sáng. Ý nghĩa là gì?',
        options: [
          'CPU và RAM đã chết hoàn toàn',
          'Phần cứng CPU/RAM/VGA đã hoạt động bình thường; máy chỉ đang chưa thấy ổ SSD chứa phân vùng Windows Boot',
          'Nguồn điện nhà bạn bị yếu',
          'Card đồ họa đang bị quá nhiệt',
        ],
        correctIndex: 1,
        explanation: 'Vào được BIOS đồng nghĩa CPU, RAM và đường xuất hình đều ổn — chỉ cần kiểm tra lại ổ SSD NVMe/SATA hoặc cài lại Windows UEFI.',
      },
    ],
  },
  {
    id: 'pc-5-3-stress-test-bao-duong',
    levelId: 'bios-debug',
    order: 15,
    title: 'Kiểm thử Ổn định (Stress Test), Bảo dưỡng Vệ sinh & Nâng cấp PC',
    durationMinutes: 15,
    xpReward: 130,
    summary: 'Quy trình nghiệm thu một dàn PC sau khi lắp ráp hoàn tất: đo nhiệt độ Full-Load, kiểm tra tốc độ SSD, lịch vệ sinh bụi và thay keo tản nhiệt định kỳ.',
    keyTakeaways: [
      'Sau khi cài Windows và Driver Card đồ họa (NVIDIA/AMD), cần theo dõi nhiệt độ CPU/GPU 10–15 phút khi chạy tác vụ nặng để chắc chắn không tụt xung (Thermal Throttling).',
      'Nhiệt độ an toàn khi chạy nặng (Full Load): CPU dưới 85°C, GPU dưới 78°C; nếu cao hơn hãy kiểm tra lại Airflow và keo tản nhiệt.',
      'Bảo dưỡng định kỳ mỗi 6–12 tháng: thổi sạch bụi lưới lọc & cánh quạt (giữ chặt cánh quạt đừng để quay tít khi thổi khí nén!), tra lại keo tản nhiệt sau 18–24 tháng.',
    ],
    sections: [
      {
        heading: '1. Bộ 4 bước Nghiệm thu dàn PC mới lắp xong',
        bullets: [
          'Kiểm tra Driver & Device Manager: Không có dấu chấm than vàng (!) báo thiếu driver chipset/LAN/VGA.',
          'Kiểm tra xung nhịp & dung lượng RAM: Task Manager → Performance → Memory hiển thị đúng 2 slots used & Speed XMP.',
          'Đo nhiệt độ Full-load (HWInfo64 / Cinebench / FurMark nhẹ): Quan sát đỉnh nhiệt độ xem quạt có tăng tốc êm và nhiệt độ giữ ổn định không.',
          'Nghe tiếng động cơ bất thường: Kiểm tra không có sợi dây nguồn nào chạm cạch cạch vào cánh quạt Case/GPU.',
        ],
      },
      {
        heading: '2. Lưu ý vàng khi Vệ sinh bụi Case cho học sinh',
        body: 'Khi dùng máy thổi bụi hoặc chổi quét vào quạt CPU/GPU, hãy dùng ngón tay **giữ chặt cánh quạt đứng yên**! Nếu để luồng gió mạnh thổi cánh quạt quay ngược tốc độ cao, motor quạt biến thành máy phát điện đẩy dòng điện ngược vào chân quạt Mainboard gây hỏng cổng FAN!',
      },
    ],
    realWorldExample: 'Một thói quen nhỏ của kỹ thuật viên giỏi: trước khi đậy nắp kính Case và bàn giao máy, luôn chạy thử 1 bài stress test ngắn kèm nhìn qua khe kính xem mọi cánh quạt đều quay êm và không vướng dây.',
    interactiveLab: 'troubleshoot',
    quizzes: [
      {
        id: 'pc5-3-q1',
        question: 'Khi dùng máy xịt khí thổi bụi vệ sinh quạt tản nhiệt bên trong Case, tại sao kỹ thuật viên luôn lấy tay giữ chặt cánh quạt không cho quay?',
        options: [
          'Sợ bụi bay sang phòng khác',
          'Tránh việc cánh quạt quay tít như tuabin phát ra dòng điện ngược làm hỏng trục bạc đạn hoặc header trên Mainboard',
          'Để quạt quay nhanh hơn sau này',
          'Vì sợ gãy vỏ thép Case',
        ],
        correctIndex: 1,
        explanation: 'Motor quạt điện một chiều khi bị thổi quay mạnh ở trạng thái ngắt nguồn có thể tạo dòng cảm ứng ngược và hỏng vòng bi trục quạt.',
      },
      {
        id: 'pc5-3-q2',
        question: 'Mức nhiệt độ tối đa lý tưởng khi CPU đang chạy tải nặng (Full-Load) liên tục trên dàn PC giải nhiệt tốt là bao nhiêu?',
        options: ['Dưới 80°C – 85°C', 'Trên 105°C', 'Đúng 0°C', '99°C liên tục'],
        correctIndex: 0,
        explanation: 'Hầu hết CPU đặt ngưỡng tự giảm xung bảo vệ (Thermal Throttle) ở 95°C–100°C; giữ dưới 85°C khi full load giúp máy đạt xung cao ổn định.',
      },
      {
        id: 'pc5-3-q3',
        question: 'Sau khi lắp mới và cài Windows xong, điều gì cần làm để Card màn hình RTX phát huy hết tốc độ và chơi game không bị giật?',
        options: [
          'Không cần cài gì thêm, Windows tự chạy 100% hiệu năng',
          'Tải và cài đặt Driver chính hãng mới nhất (NVIDIA GeForce / AMD Adrenalin) & Chipset Mainboard',
          'Xóa thư mục System32',
          'Tháo pin CMOS ra ngoài',
        ],
        correctIndex: 1,
        explanation: 'Windows mặc định chỉ dùng Microsoft Basic Display Driver; phải cài đủ Driver GPU hãng mới mở khóa tăng tốc phần cứng 3D & CUDA.',
      },
    ],
  },
];
