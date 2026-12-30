import type { PcLesson } from '../types/pc';

export const PC_LESSONS_PART_1: PcLesson[] = [
  // ==================== CẤP ĐỘ 1: CƠ BẢN (THCS) ====================
  {
    id: 'pc-1-1-trong-ngoai-case',
    levelId: 'basic-parts',
    order: 1,
    title: 'Khám phá Máy tính từ Ngoài vào Trong & Quy tắc An toàn (ESD)',
    durationMinutes: 14,
    xpReward: 70,
    summary: 'Nhận diện toàn bộ cổng cắm phía sau thùng máy, 8 bộ phận cốt lõi bên trong Case và 3 quy tắc vàng chống giật/tĩnh điện trước khi đụng tay vào phần cứng.',
    keyTakeaways: [
      'Cổng phía trên (cụm dọc Mainboard) dành cho USB, mạng LAN RJ45, loa/mic; cổng nằm ngang thấp hơn ở phía dưới là của Card đồ họa rời GPU.',
      'Luôn rút phích điện 220V, gạt công tắc nguồn PSU về O (OFF) và chạm tay vào khung kim loại để xả tĩnh điện (ESD) trước khi mở nắp Case.',
      'Tuyệt đối chỉ cầm vào cạnh bên của bo mạch/RAM — không chạm tay trực tiếp lên chân đồng mạ vàng hay mạch tụ điện.',
    ],
    sections: [
      {
        heading: '1. Bản đồ cổng cắm Mặt trước & Mặt sau thùng máy',
        body: 'Nhiều bạn mới dùng máy tính hay cắm nhầm dây màn hình hoặc tai nghe vì mặt sau Case có rất nhiều lỗ giống nhau. Chỉ cần nhớ quy tắc "Trên là Mainboard — Dưới ngang là Card rời GPU"!',
        bullets: [
          'Mặt trước/nóc Case: Nút Power (bật máy), nút Reset, 2 cổng USB nhanh, giắc tai nghe/mic 3.5mm.',
          'Mặt sau phía trên (cụm Mainboard I/O): Cổng PS/2 cũ, các cổng USB 2.0/3.0 (xanh dương), cổng mạng LAN RJ45 (có 2 đèn nháy vàng/xanh), giắc 3 màu âm thanh.',
          'Mặt sau phía dưới (Khe ngang Card đồ họa RTX/RX): Cổng HDMI và DisplayPort tốc độ cao — luôn cắm dây màn hình vào đây nếu máy có Card rời!',
        ],
        analogy: 'Hãy tưởng tượng Thùng Case giống một ngôi nhà: Vỏ Case là tường gạch, Nguồn PSU là trạm biến áp, Mainboard là sàn nhà gắn toàn bộ phòng ốc.',
      },
      {
        heading: '2. 3 Quy tắc An toàn trước khi mở Case thực hành',
        bullets: [
          'Ngắt điện hoàn toàn: Tắt Windows → Bật nút nguồn PSU sau máy về chữ O → Rút phích cắm khỏi ổ điện tường.',
          'Chống Tĩnh điện (ESD): Không lắp máy trên thảm lông/nệm; chạm tay vào thanh sắt vỏ Case 3 giây để xả hết tĩnh điện tích trên người.',
          'Đặt ốc vít vào khay từ hoặc chén nhỏ: Thất lạc 1 con ốc rơi vào gầm Mainboard bật điện lên có thể gây đoản mạch cháy linh kiện!',
        ],
      },
    ],
    realWorldExample: 'Rất nhiều bạn học sinh vừa mua PC mới về cắm dây màn hình lên cổng Mainboard phía trên rồi thắc mắc tại sao màn hình đen thui "No Signal" — chỉ cần dời dây cắm xuống cổng HDMI ngang của Card rời GPU bên dưới là máy lên hình rực rỡ!',
    interactiveLab: 'pc-builder-3d',
    quizzes: [
      {
        id: 'pc1-1-q1',
        question: 'Trước khi tháo nắp kính hông Case để lắp RAM hay SSD mới, thao tác an toàn đầu tiên cần làm là gì?',
        options: [
          'Để máy chạy Windows bình thường để kiểm tra xem cắm có nhận ngay không',
          'Tắt máy hoàn toàn, gạt công tắc PSU về O (OFF), rút dây nguồn khỏi ổ điện và chạm tay vào khung kim loại xả tĩnh điện',
          'Chỉ cần tắt màn hình là đủ, không cần rút dây nguồn Case',
          'Xịt nước sạch lên Mainboard cho hết bụi',
        ],
        correctIndex: 1,
        explanation: 'Ngay cả khi máy đã tắt Windows, bộ nguồn vẫn cấp điện chờ 5VSB lên Mainboard; rút phích cắm và xả tĩnh điện bảo vệ chip không bị sốc điện.',
      },
      {
        id: 'pc1-1-q2',
        question: 'Trên dàn PC có gắn Card đồ họa rời (RTX), dây HDMI nối ra màn hình nên cắm vào đâu?',
        options: [
          'Cổng HDMI dọc phía trên ở cụm Mainboard',
          'Cổng HDMI / DisplayPort nằm ngang ở Card đồ họa rời GPU phía dưới',
          'Cổng mạng LAN RJ45',
          'Lỗ cắm USB 3.0 màu xanh',
        ],
        correctIndex: 1,
        explanation: 'Khi đã gắn Card màn hình rời, tín hiệu hình ảnh xuất qua GPU phía dưới (đặc biệt với CPU Intel dòng F không có GPU tích hợp thì cổng Mainboard hoàn toàn không ra hình).',
      },
      {
        id: 'pc1-1-q3',
        question: 'Cách cầm một thanh RAM hay Card đồ họa đúng chuẩn kỹ thuật viên là gì?',
        options: [
          'Bóp chặt hai ngón tay lên mặt chân đồng mạ vàng cho chắc',
          'Cầm nhẹ ở hai cạnh viền trên/bên của bo mạch (PCB), tránh đụng mặt mạch và chân vàng',
          'Dùng kìm sắt kẹp trực tiếp vào chip đen',
          'Đặt thẳng xuống mặt thảm len chà nhẹ',
        ],
        correctIndex: 1,
        explanation: 'Mồ hôi tay và tĩnh điện có thể làm oxy hóa hoặc sốc chết chip khi chạm trực tiếp lên các chân tiếp xúc vàng.',
      },
    ],
  },
  {
    id: 'pc-1-2-ram-va-ocung',
    levelId: 'basic-parts',
    order: 2,
    title: 'Lắp Bộ nhớ RAM (DDR4/DDR5) & Ổ cứng SSD NVMe M.2 chuẩn xác',
    durationMinutes: 16,
    xpReward: 80,
    summary: 'Phân biệt RAM (bộ nhớ tạm) vs SSD (bộ nhớ lâu dài), nhận diện rãnh khuyết Notch chống cắm ngược, ưu tiên Dual-Channel A2+B2 và gắn SSD M.2.',
    keyTakeaways: [
      'RAM lưu dữ liệu đang mở (mất hết khi cúp điện); SSD lưu hệ điều hành Windows, game và tài liệu lâu dài.',
      'Rãnh khuyết (Notch) dưới chân thanh RAM DDR4 và DDR5 nằm lệch tâm khác nhau — không bao giờ cắm ngược hoặc ấn cố nếu lệch rãnh!',
      'Khi cắm 2 thanh RAM trên Mainboard 4 khe, luôn cắm cặp khe A2 + B2 (cách nhau 1 khe) để bật Dual-Channel tăng băng thông gấp đôi.',
    ],
    sections: [
      {
        heading: '1. Kỹ thuật lắp RAM: Đúng Rãnh Khuyết — Đúng Khe Đôi (A2 + B2)',
        body: 'Cắm RAM nghe dễ nhưng là lỗi phổ biến nhất khiến máy tính bật quạt mà màn hình tối đen.',
        bullets: [
          'Bước 1: Mở chốt gạt nhựa ở 1 đầu (hoặc 2 đầu) khe cắm DIMM trên Mainboard.',
          'Bước 2: Soi rãnh khuyết trên thanh RAM khớp đúng với gờ nhựa nổi bên trong khe cắm.',
          'Bước 3: Ấn đều lực bằng hai ngón cái vào 2 đầu thanh RAM cho tới khi ngàm gạt tự bật khóa kêu tiếng "Tách!" giòn tan.',
          'Mẹo Dual-Channel: Trên bo mạch 4 khe (A1, A2, B1, B2), cắm ở khe 2 và khe 4 (A2 + B2) giúp CPU đọc ghi song song 2 kênh mượt hơn hẳn!',
        ],
        analogy: 'RAM giống mặt bàn học rộng rãi: càng rộng càng mở được nhiều sách vở (Chrome, VS Code, Photoshop) cùng lúc; còn SSD giống chiếc tủ sách lưu trữ lâu dài.',
      },
      {
        heading: '2. Phân biệt Ổ cứng SSD NVMe M.2 vs SATA III & Cách gắn',
        bullets: [
          'SSD SATA 2.5": Dạng hộp mỏng hình chữ nhật, cần 2 dây (dây nguồn SATA từ PSU + dây tín hiệu SATA dẹt nối vào Mainboard), tốc độ ~550 MB/s.',
          'SSD M.2 NVMe: Nhỏ gọn như thanh kẹo cao su, cắm trực tiếp lên Mainboard ở góc nghiêng 30°, ép xuống và bắt ốc giữ (không cần dây!), tốc độ đạt 3.500 – 7.400 MB/s!',
        ],
      },
    ],
    realWorldExample: 'Nếu bạn thấy máy mở 15 tab Chrome bị giật lag nhưng Windows lưu ở ổ C không đầy, nâng cấp thêm 1 thanh RAM giống hệt thanh cũ để chạy Dual-Channel sẽ thấy máy mượt hơn trông thấy!',
    interactiveLab: 'pc-builder-3d',
    quizzes: [
      {
        id: 'pc1-2-q1',
        question: 'Khi có 2 thanh RAM 8GB trên một Mainboard có 4 khe cắm (đánh số A1, A2, B1, B2), cặp khe cắm nào chuẩn nhất để bật Dual-Channel?',
        options: ['A1 và A2 (cắm sát cạnh nhau)', 'A2 và B2 (khe số 2 và khe số 4 tính từ CPU)', 'Chỉ cắm 1 thanh vào B1, thanh kia cất tủ', 'Bẻ rãnh khuyết để cắm ngược chiều'],
        correctIndex: 1,
        explanation: 'Hầu hết Mainboard hiện đại (Intel/AMD) thiết kế đường mạch tối ưu cho kênh đôi (Dual-Channel) tại hai khe A2 và B2.',
      },
      {
        id: 'pc1-2-q2',
        question: 'Đặc điểm nào giúp thanh RAM DDR4 không thể cắm nhầm vào khe DDR5?',
        options: [
          'Màu sắc vỏ tản nhiệt khác nhau',
          'Vị trí rãnh khuyết (Notch) chia dãy chân đồng nằm ở vị trí khác nhau',
          'Thanh DDR5 dài gấp đôi DDR4',
          'DDR4 cắm bằng cổng USB',
        ],
        correctIndex: 1,
        explanation: 'Cả hai đều có 288 pin nhưng vị trí rãnh khuyết (Key notch) được dời lệch nhau để bảo vệ chống cắm nhầm điện áp.',
      },
      {
        id: 'pc1-2-q3',
        question: 'Loại ổ cứng nào gắn trực tiếp vào khe trên Mainboard góc nghiêng 30° rồi bắt vít cố định mà không cần kéo bất kỳ sợi dây nguồn hay dây SATA nào?',
        options: ['Ổ cứng cơ HDD 3.5 inch', 'Ổ cứng SSD M.2 NVMe', 'Ổ đĩa quang DVD', 'SSD SATA 2.5 inch'],
        correctIndex: 1,
        explanation: 'SSD M.2 NVMe lấy cả nguồn điện lẫn dữ liệu PCIe trực tiếp qua chân khe M.2 trên bo mạch chủ.',
      },
    ],
  },
  {
    id: 'pc-1-3-8-linh-kien-co-ban',
    levelId: 'basic-parts',
    order: 3,
    title: 'Bức tranh toàn cảnh: 8 Linh kiện kết hợp chạy ra màn hình Windows thế nào?',
    durationMinutes: 15,
    xpReward: 85,
    summary: 'Hiểu luồng phối hợp giữa PSU → Mainboard → CPU → RAM → SSD → GPU → Tản nhiệt → Vỏ Case trong 5 giây đầu khi bạn nhấn nút Power.',
    keyTakeaways: [
      'Khi bấm Power, tín hiệu đi qua dây PWR_SW đánh thức Mainboard & PSU cấp điện DC ổn định (+12V, +5V, +3.3V).',
      'CPU chạy mã BIOS/UEFI kiểm tra phần cứng (POST), nạp Windows từ SSD lên RAM và đẩy khung hình qua Card GPU ra màn hình.',
      'Nếu thiếu hoặc lỏng chỉ 1 trong 4 bộ phận lõi (CPU, RAM, VGA, Nguồn), máy sẽ dừng lại và phát tín hiệu báo lỗi.',
    ],
    sections: [
      {
        heading: '1. Nhiệm vụ của từng người hùng trong Thùng Case',
        bullets: [
          'Mainboard (Bo mạch chủ): Hệ thống đường cao tốc kết nối mọi linh kiện giao tiếp với nhau.',
          'CPU (Vi xử lý): Bộ não thực hiện hàng tỷ phép tính mỗi giây.',
          'Tản nhiệt (Cooler) & Keo: Hút nhiệt lượng tỏa ra từ lưng CPU ra môi trường tránh chip bị cháy.',
          'RAM & SSD: RAM làm việc tức thời tốc độ siêu nhanh; SSD lưu trữ bền vững Windows & phần mềm.',
          'PSU (Nguồn) & GPU (Card đồ họa): PSU đổi điện AC 220V tường sang DC sạch sẽ; GPU chuyên xử lý hình ảnh 3D, Game, AI.',
        ],
      },
      {
        heading: '2. Hành trình 5 giây bật nút Power (Quy trình POST)',
        body: 'Ngay khoảnh khắc ngón tay bạn nhấn nút nguồn trước mặt Case, dây PWR_SW nối mạch ngắn chớp nhoáng báo Mainboard kích hoạt Nguồn PSU. Nguồn gửi tín hiệu "Power Good" → CPU tỉnh dậy đọc chip BIOS → Kiểm tra lần lượt CPU, RAM, Card màn hình GPU, Ổ SSD → Xuất hình ảnh logo ra màn hình!',
      },
    ],
    realWorldExample: 'Bạn hãy thử mở Xưởng Lắp Ráp PC 3D ngay bên dưới, kéo từng bộ phận đúng thứ tự từ Mainboard → CPU → Tản nhiệt → RAM → SSD → PSU → GPU rồi nhấn nút Nguồn xem máy Boot lên BIOS thật!',
    interactiveLab: 'pc-builder-3d',
    quizzes: [
      {
        id: 'pc1-3-q1',
        question: 'Linh kiện nào đóng vai trò "biến điện xoay chiều 220V AC ổ tường thành điện một chiều (+12V, +5V, +3.3V)" nuôi toàn bộ máy tính?',
        options: ['Card màn hình GPU', 'Bộ nguồn PSU (Power Supply Unit)', 'Thanh RAM', 'Ổ SSD NVMe'],
        correctIndex: 1,
        explanation: 'PSU chuyển đổi và ổn áp điện lưới 220V thành các đường điện DC an toàn cho CPU, Mainboard, SSD và VGA.',
      },
      {
        id: 'pc1-3-q2',
        question: 'Nếu lắp thiếu ổ cứng SSD chứa Windows (nhưng đã có đủ Mainboard, CPU, RAM, GPU, PSU), khi bật máy lên điều gì xảy ra?',
        options: [
          'Máy hoàn toàn không quay quạt nào',
          'Máy vẫn lên điện, quạt quay và vào được màn hình cài đặt BIOS/UEFI nhưng báo không tìm thấy hệ điều hành để Boot',
          'Nổ nguồn PSU ngay lập tức',
          'Màn hình tự cài game thay thế Windows',
        ],
        correctIndex: 1,
        explanation: 'Quy trình POST chỉ cần Nguồn + Main + CPU + RAM + VGA để xuất hình vào BIOS; sau đó bước BOOT mới tìm hệ điều hành trên SSD.',
      },
      {
        id: 'pc1-3-q3',
        question: 'Vì sao khi ráp máy xong vẫn cần vỏ Case kim loại thay vì đặt Mainboard trần lên bàn gỗ?',
        options: [
          'Chỉ để gắn đèn cho đẹp mắt',
          'Bảo vệ mạch khỏi bụi/va chạm, giữ cố định linh kiện (PSU/GPU) và tạo luồng gió hút–xả mát mẻ',
          'Giúp tăng tốc độ mạng Internet',
          'Vỏ Case không có tác dụng gì',
        ],
        correctIndex: 1,
        explanation: 'Vỏ Case tạo đường hầm gió (Airflow) đưa khí mát vào trước và thổi khí nóng ra sau/trên, đồng thời bảo vệ bo mạch.',
      },
    ],
  },

  // ==================== CẤP ĐỘ 2: MAINBOARD, CPU & TẢN NHIỆT ====================
  {
    id: 'pc-2-1-cpu-socket-lga-am',
    levelId: 'cpu-board',
    order: 4,
    title: 'Giải phẫu Socket CPU (Intel LGA vs AMD AM5) & Kỹ thuật lắp an toàn',
    durationMinutes: 17,
    xpReward: 95,
    summary: 'Học cách phân biệt Socket Intel LGA (chân kim nằm trên Mainboard cực kỳ mỏng manh) với AMD AM4/AM5, căn tam giác vàng Pin 1 và gạt thanh sắt khóa ZIF.',
    keyTakeaways: [
      'Socket Intel LGA (như LGA1700) và AMD AM5 đặt hàng nghìn chân kim đồng siêu mảnh trên Mainboard — chỉ cần rơi nhẹ vật gì vào làm cong 1 chân là hỏng Socket!',
      'Luôn căn góc có hình tam giác màu vàng ở góc CPU khớp đúng với dấu tam giác in trên góc khung Socket.',
      'Thả CPU rơi tự do nhẹ nhàng vào đúng khấc (Zero Insertion Force), tuyệt đối không dùng tay ấn mạnh; gạt thanh khóa sẽ tự đẩy nắp bảo vệ nhựa đen bung ra.',
    ],
    sections: [
      {
        heading: '1. So sánh chân cắm LGA (Land Grid Array) vs PGA',
        bullets: [
          'LGA (Intel LGA1200/1700/1851 & AMD AM5): Mặt dưới chip CPU phẳng lì gồm các điểm tiếp xúc vàng; hàng nghìn chân kim nằm ngửa trên Mainboard. Khi tháo CPU ra, nhớ đậy lại ngay nắp nhựa bảo vệ Socket!',
          'PGA (AMD AM4 truyền thống): Hàng trăm chân kim nhỏ nằm ở mặt dưới con chip CPU, còn Mainboard là lỗ cắm.',
        ],
        analogy: 'Socket LGA giống hàng nghìn chiếc lò xo tí hon nằm ngửa: bạn chỉ đặt nhẹ con chip phẳng lên đúng khấc rồi gạt cần khóa đè xuống, không bao giờ dùng sức đẩy.',
      },
      {
        heading: '2. 4 Bước vàng gắn CPU không cong 1 chân kim',
        bullets: [
          '1. Nhấn nhẹ và kéo thanh sắt khóa Socket sang ngang để mở nắp lồng kim loại.',
          '2. Tìm tam giác vàng ở góc dưới bên trái con chip CPU và đối chiếu dấu tam giác khắc trên góc khung Socket.',
          '3. Cầm 2 cạnh bên con chip, hạ thẳng từ trên xuống thật nhẹ nhàng vào khe — lắc nhẹ kiểm tra chip đã nằm im phăng phắc trong ngàm chưa.',
          '4. Hạ nắp lồng sắt xuống gài lại thanh khóa (cần dùng một chút lực vừa phải là bình thường); nắp nhựa đen sẽ tự bật văng ra.',
        ],
      },
    ],
    realWorldExample: 'Một lỗi đắt giá nhất của học sinh mới thực hành là lấy ngón tay lau thử mặt Socket Mainboard LGA 1700 xem có bụi không — khiến hàng chục chân kim đồng bị bẹp dúm, phải mang đi thay cả ổ Socket!',
    interactiveLab: 'pc-builder-3d',
    quizzes: [
      {
        id: 'pc2-1-q1',
        question: 'Dấu hiệu trực quan nào giúp bạn đặt con chip CPU vào đúng chiều trên Socket Mainboard?',
        options: [
          'Chữ in trên lưng CPU phải hướng lên trần nhà',
          'Hình tam giác màu vàng ở 1 góc con CPU khớp thẳng với ký hiệu tam giác trên góc Socket',
          'Cứ thử xoay 4 chiều, chiều nào ấn mạnh xuống được là đúng',
          'Canh theo màu dây nguồn 24-Pin',
        ],
        correctIndex: 1,
        explanation: 'Mọi CPU hiện đại đều có dấu tam giác định vị Pin 1 + hai khuyết bán nguyệt hai bên thành Socket chống xoay sai chiều.',
      },
      {
        id: 'pc2-1-q2',
        question: 'Trên Socket Intel LGA1700 hoặc AMD AM5, bộ phận nào cực kỳ dễ bị cong hỏng nếu sơ ý chạm tay hay làm rơi vật nặng lên?',
        options: [
          'Hàng nghìn chân kim đồng siêu mảnh nằm trên mặt Socket của Mainboard',
          'Mặt tản nhiệt lưng kim loại IHS của CPU',
          'Ốc bắt nguồn PSU',
          'Khay kính hông Case',
        ],
        correctIndex: 0,
        explanation: 'Chân Socket LGA cực kỳ mảnh; vì vậy hãng luôn gắn một nắp nhựa bảo vệ Socket trên Mainboard mới cho đến khi nắp tự bật ra lúc khóa CPU.',
      },
      {
        id: 'pc2-1-q3',
        question: 'Khi đặt CPU vào đúng ngàm Socket rồi mà nắp nhựa đen bảo vệ vẫn nằm trên lồng sắt, bạn nên làm gì?',
        options: [
          'Không đặt CPU vào mà để lên trên nắp nhựa',
          'Gạt thanh khóa xuống, nắp nhựa bảo vệ sẽ tự động bật bung ra theo thiết kế',
          'Dùng kéo cắt bỏ khung sắt',
          'Bôi keo tản nhiệt lên nắp nhựa',
        ],
        correctIndex: 1,
        explanation: 'Cơ chế kẹp của Intel thiết kế sẵn để nắp nhựa đen tự tách khi cần khóa được gài chặt, bảo vệ chân socket tới giây cuối cùng.',
      },
    ],
  },
  {
    id: 'pc-2-2-keo-tan-nhiet-va-quat',
    levelId: 'cpu-board',
    order: 5,
    title: 'Keo Tản nhiệt, Tháp Tản nhiệt Khí vs Tản nước AIO & Sai lầm Seal Nilon',
    durationMinutes: 15,
    xpReward: 90,
    summary: 'Hiểu lý do bắt buộc phải có lớp keo tản nhiệt siêu mỏng, cách bôi hình hạt đậu/chữ X, bóc tấm nilon đáy tản nhiệt và cắm dây quạt CPU_FAN.',
    keyTakeaways: [
      'Bề mặt lưng CPU và đế đồng tản nhiệt nhìn phẳng nhưng thực tế có vô số khe hở không khí li ti (không khí dẫn nhiệt cực kém) → Keo tản nhiệt lấp kín các khe siêu nhỏ đó.',
      'QUY TẮC SỐNG CÒN: Luôn bóc lớp tem nilon trong suốt (thường in chữ "Warning: Remove before installation") dưới mặt đáy tản nhiệt trước khi úp lên CPU!',
      'Dây quạt tản nhiệt CPU (4-Pin PWM) phải cắm vào chân CPU_FAN ngay phía trên CPU (nếu cắm nhầm sang SYS_FAN máy sẽ báo "CPU Fan Error!").',
    ],
    sections: [
      {
        heading: '1. Bôi keo tản nhiệt: Đủ hạt đậu — Không tràn bờ',
        body: 'Nhiều bạn nghĩ bôi cả tuýp keo cho thật mát — điều đó sai! Keo dẫn nhiệt kém hơn đồng/nhôm rất nhiều, nhiệm vụ duy nhất của keo là lấp các lỗ rỗ vi mô giữa 2 bề mặt kim loại.',
        bullets: [
          'Lượng chuẩn: 1 hạt đậu tròn giữa lưng CPU (chip nhỏ) hoặc chữ X mảnh / 5 chấm xí ngầu (chip lớn như LGA1700). Khi ép tản xuống lực nén sẽ dàn đều 1 lớp mỏng tang.',
          'Siết ốc hình chữ X chéo góc: Siết đều tay từng nửa vòng luân phiên các góc chéo nhau để bề mặt đồng tiếp xúc phẳng khít hoàn toàn.',
        ],
      },
      {
        heading: '2. Hướng thổi quạt Tản nhiệt Khí & Tản nước AIO',
        bullets: [
          'Quạt tháp khí (Air Cooler): Gắn quạt phía mặt trước thổi gió xuyên qua các lá nhôm hướng về phía quạt xả đằng sau Case.',
          'Tản nước AIO (All-In-One): Bơm gắn lên CPU cắm dây vào cổng AIO_PUMP (hoặc CPU_FAN), két nước Radiator bắt lên nóc hoặc mặt trước Case.',
        ],
      },
    ],
    realWorldExample: 'Một kỹ thuật viên thực tập quên bóc miếng nilon mỏng dính ở đáy đồng tản nhiệt tháp khí: máy vẫn bật chạy bình thường, nhưng cứ mở game 30 giây là CPU vọt 100°C và sập nguồn ngay!',
    interactiveLab: 'pc-builder-3d',
    quizzes: [
      {
        id: 'pc2-2-q1',
        question: 'Tại sao nếu quên bóc miếng nilon trong suốt ở đáy tản nhiệt, máy tính vẫn bật lên được nhưng sẽ nóng 100°C rồi sập nguồn?',
        options: [
          'Vì nilon làm quạt ngừng quay',
          'Vì lớp nilon cách nhiệt chặn đứng quá trình truyền nhiệt từ lưng CPU sang đế đồng tản nhiệt',
          'Vì nilon làm giảm công suất nguồn PSU',
          'Vì nilon xóa mất Windows trên SSD',
        ],
        correctIndex: 1,
        explanation: 'Nhựa nilon là vật liệu cách nhiệt cực mạnh, ngăn cản hoàn toàn nhiệt năng thoát từ chip sang khối tản nhiệt.',
      },
      {
        id: 'pc2-2-q2',
        question: 'Quạt tản nhiệt gắn trên tháp tản CPU nên cắm dây nguồn 4-Pin PWM vào header nào trên Mainboard?',
        options: ['CPU_FAN (thường nằm ngay sát cạnh trên Socket CPU)', 'HD_AUDIO', 'JFP1 / F_PANEL', 'Cổng USB 2.0'],
        correctIndex: 0,
        explanation: 'Header CPU_FAN có cảm biến tốc độ RPM theo dõi trực tiếp nhiệt độ CPU; để trống chân này nhiều Mainboard sẽ chặn Boot với lỗi "CPU Fan Speed Error".',
      },
      {
        id: 'pc2-2-q3',
        question: 'Vì sao không nên nặn cả tuýp keo tản nhiệt dày cộp lên CPU?',
        options: [
          'Keo chỉ cần 1 lớp cực mỏng lấp khe hở vi mô; bôi quá dày sẽ làm giảm khả năng dẫn nhiệt trực tiếp và tràn keo ra bo mạch',
          'Vì keo quá dày làm quạt quay ngược chiều',
          'Vì keo sẽ làm biến mất chân RAM',
          'Không sao, bôi càng dày càng mát',
        ],
        correctIndex: 0,
        explanation: 'Kim loại đồng/nhôm dẫn nhiệt tốt hơn keo gấp hàng chục lần; keo quá dày lại trở thành lớp cản nhiệt.',
      },
    ],
  },
  {
    id: 'pc-2-3-dau-day-fpanel',
    levelId: 'cpu-board',
    order: 6,
    title: 'Đấu nối cụm dây Mặt trước Case (F_PANEL), USB 3.0 & Quạt PWM',
    durationMinutes: 16,
    xpReward: 95,
    summary: 'Giải mã "bài toán khó nhất với người mới": cắm đúng cụm chân kim nhỏ F_PANEL (PWR_SW, RESET_SW, POWER LED, HDD LED), USB 3.0 19-Pin & HD_AUDIO.',
    keyTakeaways: [
      'Cụm F_PANEL (Front Panel) ở góc dưới cùng bên phải Mainboard là nơi nhận tín hiệu từ nút bấm Power và Reset trên vỏ Case.',
      'PWR_SW và RESET_SW là công tắc bấm đóng mạch tức thời nên KHÔNG phân biệt cực âm/dương (+ / -); còn POWER_LED và HDD_LED là đèn LED nên phải cắm đúng cực (+ bên trái, - bên phải).',
      'Đầu cắm USB 3.0 (19-Pin xanh dương) có chân kim rất dễ cong — hãy nhìn đúng ngàm khuyết trước khi ấn thẳng.',
    ],
    sections: [
      {
        heading: '1. Sơ đồ chuẩn cụm chân F_PANEL (9–10 Pin dưới góc phải Mainboard)',
        body: 'Sách hướng dẫn Mainboard nào cũng in sơ đồ 2 hàng chân nhỏ xíu ở góc dưới bên phải:',
        bullets: [
          'Hàng trên (Chân 1–4): [PLED+] [PLED-] [PWR_SW] [PWR_SW]',
          'Hàng dưới (Chân 1–4): [HDD_LED+] [HDD_LED-] [RESET_SW] [RESET_SW]',
          'Mẹo kiểm tra nhanh nếu Case bật nút Power không chạy: Rút dây PWR_SW ra, lấy đầu tua-vít chạm nhẹ đồng thời 2 chân PWR_SW trên Mainboard — nếu quạt quay vù vù thì máy ổn, chỉ là nút bấm Case bị hỏng hoặc cắm nhầm chân!',
        ],
      },
      {
        heading: '2. Các sợi dây dữ liệu khác từ Vỏ Case vào Mainboard',
        bullets: [
          'HD_AUDIO (9-pin khuyết 1 chân ở gần vị trí số 8): Nằm ở góc dưới bên trái Mainboard.',
          'USB 3.0 (Khối 19-pin bản to màu xanh/đen): Nằm ở cạnh phải Mainboard (ngay dưới dây 24-Pin).',
          'Quạt Case PWM (CHA_FAN / SYS_FAN): Cắm vào các header 4-pin dọc viền Mainboard.',
        ],
      },
    ],
    realWorldExample: 'Mỗi thợ ráp PC đều từng gặp ít nhất 1 lần bấm nút nguồn không chạy chỉ vì cắm nhầm cụm dây `PWR_SW` lệch sang hàng `RESET_SW` hoặc cột pin khuyết bên cạnh!',
    codeSnippets: [
      {
        language: 'spec',
        label: 'Sơ đồ chân F_PANEL',
        filename: 'front_panel_pinout.txt',
        code: `CỤM CHÂN JFP1 / F_PANEL (Góc dưới bên phải Mainboard)
=====================================================
Hàng TRÊN:  [1: PLED+]  [2: PLED-]  [3: PWR_SW]  [4: PWR_SW]  [5: Không chân]
Hàng DƯỚI:  [6: HDD+]   [7: HDD-]   [8: RST_SW]  [9: RST_SW]  [10: Trống/NC]

Ghi chú cắm dây:
- PWR_SW / RESET_SW : Cắm chiều nào cũng được (Công tắc không phân cực)
- PLED+ / HDD_LED+  : Mặt có dấu (+) hoặc mũi tên quay về bên TRÁI`,
        lineNotes: [
          { lines: '3-4', explanation: 'Chân số 3 & 4 hàng trên luôn là nút bật nguồn chính PWR_SW trên 99% Mainboard hiện đại.' },
          { lines: '7', explanation: 'Nút Power là công tắc nối mạch tạm thời nên xoay ngược chữ vẫn hoạt động.' },
          { lines: '8', explanation: 'Đèn LED báo nguồn & ổ cứng bắt buộc đúng cực + và - thì đèn mới sáng.' },
        ],
      },
    ],
    interactiveLab: 'pc-builder-3d',
    quizzes: [
      {
        id: 'pc2-3-q1',
        question: 'Dây nhỏ nào cắm từ vỏ Case vào Mainboard giúp nút bấm bật máy tính hoạt động?',
        options: ['HD_AUDIO', 'PWR_SW (Power Switch)', 'USB 2.0', 'SATA3'],
        correctIndex: 1,
        explanation: 'PWR_SW truyền tín hiệu nhấn nút Power trước mặt Case xuống chip điều khiển nguồn trên Mainboard.',
      },
      {
        id: 'pc2-3-q2',
        question: 'Khi cắm dây PWR_SW và RESET_SW có cần phân biệt cực Dương (+) và Âm (-) không?',
        options: [
          'Bắt buộc cắm đúng (+)/(-), ngược chiều là cháy Mainboard ngay',
          'Không cần phân biệt chiều cực (+/-), vì bản chất chỉ là nút nhấn đóng mạch tạm thời',
          'Chỉ PWR_SW cần đúng cực, RESET thì không',
          'Phải nối thẳng vào ổ điện tường',
        ],
        correctIndex: 1,
        explanation: 'Công tắc cơ chỉ làm nhiệm vụ nối chập 2 chân mạch trong 1 khoảnh khắc, không mang điện áp chiều cố định như đèn LED.',
      },
      {
        id: 'pc2-3-q3',
        question: 'Làm sao thử nhanh để biết Mainboard có sống hay do nút bấm Power trên vỏ Case bị liệt?',
        options: [
          'Cầm tua-vít chạm nhẹ nối 2 chân kim PWR_SW trong cụm F_PANEL khi nguồn PSU đã bật I',
          'Rút bỏ thanh RAM ra ngoài',
          'Bôi keo tản nhiệt lên chân PWR_SW',
          'Lắc mạnh thùng máy',
        ],
        correctIndex: 0,
        explanation: 'Dùng đầu tua-vít kích trực tiếp 2 chân PWR_SW mô phỏng thao tác bấm nút nguồn để cô lập hỏng hóc từ vỏ Case.',
      },
    ],
  },

  // ==================== CẤP ĐỘ 3: NGUỒN PSU, GPU & AIRFLOW ====================
  {
    id: 'pc-3-1-psu-phan-biet-day',
    levelId: 'psu-gpu',
    order: 7,
    title: 'Nguồn PSU, Chuẩn 80 Plus & Phân biệt 8-Pin CPU vs 8-Pin VGA (Chống cháy nổ!)',
    durationMinutes: 18,
    xpReward: 105,
    summary: 'Hiểu đúng ý nghĩa 80 Plus, phân biệt PSU Non-Modular vs Full-Modular và tuyệt đối không cắm nhầm đầu dây 4+4 Pin CPU sang 6+2 Pin PCIe Card màn hình.',
    keyTakeaways: [
      '80 Plus (White, Bronze, Gold, Platinum) thể hiện hiệu suất chuyển đổi điện (ví dụ 80 Plus Gold đạt ~90% ít tỏa nhiệt, tiết kiệm tiền điện), KHÔNG phải số Watt!',
      'Đầu 8-Pin CPU (tách làm 4+4 Pin, ghi chữ CPU/EPS) có điện áp chân đối ngược hoàn toàn với đầu 8-Pin VGA (tách làm 6+2 Pin, ghi chữ PCIe)!',
      'Luôn kiểm tra công tắc I/O mặt sau nguồn PSU đã gạt sang chữ I trước khi bấm Power mặt trước.',
    ],
    sections: [
      {
        heading: '1. Bộ 4 dây nguồn cốt lõi mọi kỹ thuật viên phải thuộc nằm lòng',
        bullets: [
          '24-Pin ATX (bản to nhất): Cấp nguồn chính cho toàn bộ Mainboard, gắn chặt cạnh bên phải bo mạch.',
          '8-Pin CPU EPS (tách đôi 4+4 Pin): Cắm góc trên cùng bên trái Mainboard nuôi riêng chip CPU.',
          '8-Pin PCIe VGA (tách 6+2 Pin hoặc 12VHPWR 16-pin): Cấp điện cho Card đồ họa rời GPU.',
          'SATA Power (đầu chữ L dẹt): Cấp điện cho ổ SSD/HDD 2.5"–3.5" và hub điều khiển quạt RGB.',
        ],
        analogy: 'Đầu 4+4 Pin CPU và 6+2 Pin VGA nhìn thoạt qua đều có 8 lỗ giống nhau nhưng cực +12V và Mass (GND) bị ĐẢO NGƯỢC! Dùng lực ép cắm nhầm sang nhau khi bật nguồn sẽ gây đoản mạch sập bảo vệ ngay!',
      },
      {
        heading: '2. Phân loại dây nguồn & Công suất thực (Single Rail +12V)',
        body: 'Khi chọn nguồn, luôn đọc bảng thông số đường +12V (ví dụ nguồn 650W tốt phải gánh được 600W–648W riêng trên đường +12V vì CPU và VGA đều ăn điện 12V). Dây rời Full-Modular giúp Case gọn thoáng chỉ cắm đúng sợi cần dùng.',
      },
    ],
    realWorldExample: 'Mỗi bộ nguồn chuẩn luôn tách sẵn phần đầu: 4+4 (2 cục 4 giống nhau) dành cho CPU, còn 6+2 (1 cục 6 + 1 nhánh 2 nhỏ) luôn dành cho Card màn hình GPU.',
    interactiveLab: 'pc-builder-3d',
    quizzes: [
      {
        id: 'pc3-1-q1',
        question: 'Cách nhanh nhất phân biệt sợi dây nguồn cấp cho CPU và sợi cấp cho Card đồ họa GPU là gì?',
        options: [
          'Dây CPU tách làm 4+4 Pin (ghi CPU/EPS); dây Card đồ họa tách làm 6+2 Pin (ghi PCIe)',
          'Dây CPU màu đỏ còn dây GPU màu xanh lá',
          'Hai dây giống hệt nhau nên cắm đổi qua lại cho nhau đều được',
          'Card đồ họa lấy điện từ dây USB',
        ],
        correctIndex: 0,
        explanation: 'Chuẩn ATX quy ước đầu CPU tách 4+4 và đầu PCIe VGA tách 6+2 với vị trí chốt vát khác nhau để tránh cắm nhầm gây chập 12V.',
      },
      {
        id: 'pc3-1-q2',
        question: 'Chứng nhận "80 Plus Gold" trên vỏ hộp nguồn PSU mang ý nghĩa gì?',
        options: [
          'Công suất nguồn mạnh gấp 80 lần bình thường',
          'Hiệu suất chuyển đổi điện AC→DC đạt trên 87–90% ít hao phí thành nhiệt nóng',
          'Nguồn nặng 80 gram mạ vàng',
          'Chỉ dùng được trong 80 ngày',
        ],
        correctIndex: 1,
        explanation: 'Chuẩn 80 Plus đánh giá hiệu suất tiết kiệm điện và chất lượng linh kiện chuyển đổi điện áp bên trong PSU.',
      },
      {
        id: 'pc3-1-q3',
        question: 'Dây nguồn chính bản to nhất (24 lỗ) trên nguồn PSU dùng để cắm vào đâu?',
        options: ['Đuôi Card đồ họa RTX', 'Cạnh bên phải Mainboard (khe 24-Pin ATX)', 'Ổ cứng M.2 NVMe', 'Quạt tản nhiệt phía sau Case'],
        correctIndex: 1,
        explanation: 'Cổng 24-Pin ATX nằm dọc cạnh phải Mainboard cung cấp các đường điện +12V, +5V, +3.3V cho toàn bộ bo mạch chủ.',
      },
    ],
  },
  {
    id: 'pc-3-2-lap-gpu-pcie',
    levelId: 'psu-gpu',
    order: 8,
    title: 'Lắp Card Đồ họa (GPU), Khe PCIe x16 & Chống xệ Card nặng',
    durationMinutes: 16,
    xpReward: 100,
    summary: 'Kỹ thuật tháo khe thép chặn mặt sau Case, mở lẫy chốt khe PCIe x16 bọc thép, ấn GPU chắc chắn, bắt ốc giữ và cấp nguồn phụ PCIe.',
    keyTakeaways: [
      'Luôn cắm Card đồ họa vào khe PCIe x16 ĐẦU TIÊN (gần CPU nhất, thường có viền bọc kim loại) để đạt đủ 16 làn băng thông trực tiếp từ CPU.',
      'Tháo đúng 2 thanh sắt che khe mở rộng phía sau vỏ Case tương ứng chiều dày của GPU; tuyệt đối kiểm tra lẫy chốt ở đuôi khe PCIe đã mở trước khi ấn hoặc rút Card.',
      'Card dài 3 Fan rất nặng: cần bắt đủ ốc chặn mặt sau và đặt thêm thanh chống xệ VGA.',
    ],
    sections: [
      {
        heading: '1. 5 Bước gắn Card màn hình RTX an toàn không gãy chân khe PCIe',
        bullets: [
          'Bước 1: Tháo 2 thanh sắt bảo vệ khe trên lưng sau Case (đo ướm thẳng hàng với khe PCIe x16 trên cùng).',
          'Bước 2: Bấm nhẹ lẫy nhựa khóa ở cuối khe PCIe x16 cho bật mở.',
          'Bước 3: Bóc nắp cao su bảo vệ chân đồng trên Card đồ họa, đưa thẳng hàng ấn dứt khoát tới khi lẫy chốt đuôi bật "Tách!" ôm chặt đuôi Card.',
          'Bước 4: Vặn 2 ốc vít cố định ngàm thép GPU vào khung Case để chống rung.',
          'Bước 5: Cắm dây nguồn phụ 6+2 Pin PCIe (hoặc 12VHPWR) khít sát kịch ngàm.',
        ],
      },
      {
        heading: '2. Khi tháo Card đồ họa ra vệ sinh — Lưu ý sống còn!',
        body: 'Không bao giờ dùng sức giật ngược Card lên khi chưa đẩy mở chốt gạt nhựa ở cuối khe PCIe! Rất nhiều trường hợp quên mở chốt mà giật mạnh đã nhổ bật luôn cả khe PCIe khỏi Mainboard.',
      },
    ],
    realWorldExample: 'Với các bạn học sinh hay tháo GPU đi nâng cấp, nhớ lấy đầu tẩy bút chì (hoặc ngón tay nhẹ) nhấn chốt khóa ở đuôi khe trước khi rút Card lên nhẹ nhàng.',
    interactiveLab: 'pc-builder-3d',
    quizzes: [
      {
        id: 'pc3-2-q1',
        question: 'Nếu Mainboard có 2 khe dài PCIe x16, nên cắm Card đồ họa vào khe nào để đạt tốc độ cao nhất?',
        options: [
          'Khe trên cùng nằm gần CPU nhất (thường có khung bọc thép gia cường)',
          'Khe dưới đáy gần nguồn PSU nhất',
          'Cắm ở khe nào cũng chạy nhanh như nhau',
          'Cắm vào khe M.2 NVMe',
        ],
        correctIndex: 0,
        explanation: 'Khe PCIe x16 đầu tiên đi thẳng 16 làn dữ liệu về CPU cho độ trễ thấp và băng thông tối đa; các khe phụ dưới thường chỉ chạy qua chipset ở tốc độ x4.',
      },
      {
        id: 'pc3-2-q2',
        question: 'Khi muốn tháo Card đồ họa khỏi Mainboard, thao tác bắt buộc trước khi kéo Card ra là gì?',
        options: [
          'Cầm hai tay giật mạnh thẳng lên',
          'Tháo ốc chặn vỏ Case, rút dây nguồn PCIe và gạt mở chốt khóa ở cuối khe PCIe',
          'Cắt dây 24-Pin',
          'Chỉnh trong BIOS rồi tự rơi ra',
        ],
        correctIndex: 1,
        explanation: 'Nếu không mở lẫy chốt ở đuôi khe PCIe trước khi rút, lực kéo sẽ làm nứt chân hàn hoặc bứt rời cả khe khỏi bo mạch.',
      },
      {
        id: 'pc3-2-q3',
        question: 'Việc cắm dây màn hình HDMI/DisplayPort vào đâu quyết định Card rời GPU có phát huy sức mạnh khi chơi game không?',
        options: [
          'Cắm trực tiếp vào cổng xuất hình của chính Card đồ họa GPU',
          'Cắm vào cổng VGA xanh dương trên Mainboard',
          'Cắm dây mạng LAN thay cho HDMI',
          'Không cần cắm dây màn hình',
        ],
        correctIndex: 0,
        explanation: 'Màn hình cần lấy tín hiệu trực tiếp từ các cổng HDMI/DP trên đuôi Card đồ họa rời GPU.',
      },
    ],
  },
  {
    id: 'pc-3-3-airflow-cable-management',
    levelId: 'psu-gpu',
    order: 9,
    title: 'Bố trí Luồng gió tản nhiệt (Airflow) & Đi dây Cable Management',
    durationMinutes: 14,
    xpReward: 95,
    summary: 'Thiết kế áp suất dương/trung tính bên trong Case giúp máy mát hơn 10°C, ít bám bụi và giữ không gian nội thất sạch đẹp như máy showroom.',
    keyTakeaways: [
      'Quy tắc khí nóng bốc lên cao: Quạt Hút gió mát (Intake) đặt ở mặt Trước & Đáy; Quạt Thổi khí nóng ra (Exhaust) đặt ở mặt Sau & Nóc.',
      'Áp suất dương nhẹ (lượng gió Hút vào nhiều hơn Thổi ra chút ít, có màng lọc bụi) giúp không khí chỉ đi qua lưới lọc → ít đóng bụi trong linh kiện.',
      'Luồn tất cả dây nguồn to ra khoang sau lưng Mainboard qua các lỗ cao su, buộc gọn bằng dây rút Velcro tránh cọ vào cánh quạt quay.',
    ],
    sections: [
      {
        heading: '1. Nhìn khung quạt để biết chiều gió Hút vào hay Thổi ra',
        body: 'Nhiều bạn lắp tất cả quạt quay ngược làmCase biến thành "lò bát quái" ủ khí nóng bên trong! Quy tắc dễ nhớ trên 99% quạt máy tính:',
        bullets: [
          'Mặt trước đẹp thoáng (chỉ thấy cánh quạt quay) → Là mặt HÚT gió đi vào.',
          'Mặt sau có khung nhựa chữ X đỡ motor (nhìn thấy dây điện quạt) → Là mặt THỔI gió đi ra.',
          'Khẩu quyết: "Mặt đẹp Hút vào — Khung gân Thổi ra!" (trừ dòng quạt đảo chiều Reverse Blade đời mới).',
        ],
      },
      {
        heading: '2. Thứ tự đi dây Cable Management gọn gàng',
        bullets: [
          'Đi dây cứng góc trên (8-Pin CPU) TRƯỚC KHI bắt quạt nóc hoặc siết tản khí to vì góc đó cực kỳ hẹp.',
          'Gom cụm dây mặt trước Case + dây nguồn GPU kẹp bằng dây dán Velcro dọc máng sau khay Mainboard.',
        ],
      },
    ],
    realWorldExample: 'Chỉ cần lật lại đúng chiều 2 quạt mặt trước hút khí mát xuyên qua lưới lọc bụi + 1 quạt sau thổi ra, nhiệt độ GPU khi render giảm tới 8–12°C so với lắp ngược chiều quạt!',
    interactiveLab: 'pc-builder-3d',
    quizzes: [
      {
        id: 'pc3-3-q1',
        question: 'Trong một thùng máy ATX tiêu chuẩn, vị trí nào nên lắp quạt thổi khí NÓNG từ bên trong Case ra ngoài (Exhaust)?',
        options: [
          'Mặt phía SAU lưng Case và trên NÓC Case',
          'Chính giữa khay SSD dưới đáy',
          'Bịt kín toàn bộ lỗ thông gió bằng băng keo',
          'Dán chặt xuống mặt đất',
        ],
        correctIndex: 0,
        explanation: 'Vì khí nóng nhẹ hơn nên luôn bay lên trên và dồn về phía sau theo hướng thổi của tản nhiệt CPU.',
      },
      {
        id: 'pc3-3-q2',
        question: 'Theo quy tắc quạt thông thường, mặt nào của chiếc quạt tản nhiệt thổi luồng gió đi ra?',
        options: [
          'Mặt phẳng đẹp không có khung đỡ',
          'Mặt có khung nhựa nan đỡ motor & nhãn thông số phía sau',
          'Luồng gió thổi ra theo cả hai hướng ngang nhau',
          'Phải tháo cánh mới biết',
        ],
        correctIndex: 1,
        explanation: 'Không khí đi vào từ mặt thoáng cánh quạt và bị đẩy ra ở phía mặt khung gân đỡ motor.',
      },
      {
        id: 'pc3-3-q3',
        question: 'Vì sao nên cắm dây 8-Pin CPU vào góc trên trái Mainboard trước khi lắp tản nhiệt khổng lồ hoặc két nước nóc?',
        options: [
          'Để dây dễ bẻ gãy',
          'Vì khe hở góc trên trái khi lắp thêm quạt nóc và tháp tản sẽ cực kỳ hẹp, rất khó thò ngón tay vào bấm ngàm',
          'Vì 8-Pin CPU giúp đỡ cần bôi keo tản nhiệt',
          'Để Mainboard nhẹ hơn',
        ],
        correctIndex: 1,
        explanation: 'Kinh nghiệm xương máu của kỹ thuật viên: luồn trước dây 8-pin CPU giúp tiết kiệm nửa tiếng tháo lắp lại vì vướng tay!',
      },
    ],
  },
];
