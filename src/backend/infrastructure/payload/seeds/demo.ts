// Illustrative records for explicit database seeding only.
export const categories = [
  { id: "all", name: "Tất cả sản phẩm", icon: "grid" },
  { id: "doors", name: "Cửa nhôm kính", icon: "door" },
  { id: "windows", name: "Cửa sổ", icon: "window" },
  { id: "glass", name: "Vách & cửa kính", icon: "layers" },
  { id: "railings", name: "Lan can kính", icon: "railing" },
  { id: "roofs", name: "Mái kính", icon: "roof" },
];
export const initialProducts = [
  {
    id: "1",
    code: "TP-001",
    name: "Cửa đi nhôm kính mở lùa 4 cánh trắng sứ",
    category: "doors",
    image: "/images/real/cua-nhom-mo-lua-4-canh-trang.webp",
    images: [
      "/images/real/cua-nhom-mo-lua-4-canh-trang.webp",
      "/images/real/cua-nhom-mo-lua-ban-cong-trang.webp",
    ],
    tag: "Thi công thực tế",
    subtitle: "Mở rộng lối ra ban công, tiết kiệm diện tích cánh",
    opening: "Mở lùa",
    color: "Trắng sứ",
    summary:
      "Hệ cửa đi mở lùa 4 cánh khung nhôm sơn tĩnh điện màu trắng sứ kết hợp kính cường lực trong suốt và tay nắm kéo đôi, phù hợp ban công chung cư và nhà phố.",
    status: "published",
    featured: true,
  },
  {
    id: "2",
    code: "TP-002",
    name: "Cửa đi nhôm Xingfa 4 cánh mở quay",
    category: "doors",
    image: "/images/real/cua-di-nhom-xingfa-4-canh.webp",
    images: [
      "/images/real/cua-di-nhom-xingfa-4-canh.webp",
      "/images/real/cua-nhom-4-canh-chia-do.webp",
    ],
    tag: "Thi công thực tế",
    subtitle: "Vững chắc cho mặt tiền và lối vào chính",
    opening: "Mở quay",
    color: "Xám ghi",
    summary:
      "Cửa đi 4 cánh mở quay hệ nhôm xám ghi kết hợp kính cường lực và phụ kiện đồng bộ, kín khít, cách âm tốt và dễ đóng mở cho mặt tiền nhà phố.",
    status: "published",
    featured: true,
  },
  {
    id: "3",
    code: "TP-003",
    name: "Vách kính cường lực văn phòng & cửa bản lề sàn",
    category: "glass",
    image: "/images/real/vach-kinh-van-phong.webp",
    images: [
      "/images/real/vach-kinh-van-phong.webp",
      "/images/real/cua-kinh-ban-le-san-2-canh.webp",
      "/images/real/mat-tien-kinh-showroom.webp",
    ],
    tag: "Thi công thực tế",
    subtitle: "Không gian làm việc và showroom sáng thoáng",
    opening: "Vách cố định",
    color: "Trong suốt",
    summary:
      "Hệ vách kính cường lực kết hợp cửa thủy lực bản lề sàn không khung, tận dụng tối đa ánh sáng tự nhiên và cách âm hiệu quả cho văn phòng, cửa hàng và spa.",
    status: "published",
    featured: true,
  },
  {
    id: "4",
    code: "TP-004",
    name: "Lan can kính & cửa lùa ban công căn hộ",
    category: "railings",
    image: "/images/real/cua-kinh-lua-ban-cong.webp",
    images: [
      "/images/real/cua-kinh-lua-ban-cong.webp",
      "/images/real/mat-tien-nha-pho-mai-kinh.webp",
    ],
    tag: "Thi công thực tế",
    subtitle: "Giữ trọn tầm nhìn thoáng đãng trên cao",
    opening: "Cố định",
    color: "Trong suốt",
    summary:
      "Giải pháp lan can kính cường lực kết hợp vách lùa che mưa gió cho ban công căn hộ và nhà phố, vừa an toàn vừa không che khuất tầm nhìn.",
    status: "published",
    featured: true,
  },
  {
    id: "5",
    code: "TP-005",
    name: "Cửa sổ nhôm Xingfa mở hất chữ A",
    category: "windows",
    image: "/images/real/cua-so-nhom-xingfa-mo-hat.webp",
    images: ["/images/real/cua-so-nhom-xingfa-mo-hat.webp"],
    tag: "Thi công thực tế",
    subtitle: "Thông gió an toàn, chống hắt mưa hiệu quả",
    opening: "Mở hất",
    color: "Xám ghi",
    summary:
      "Cửa sổ mở hất chữ A dùng thanh định vị góc mở, giúp lấy gió tự nhiên ngay cả khi trời mưa nhỏ, phù hợp tầng lầu nhà phố và phòng ngủ.",
    status: "published",
    featured: false,
  },
  {
    id: "6",
    code: "TP-006",
    name: "Vách kính khung nhôm đen & cabin kính nội thất",
    category: "glass",
    image: "/images/real/vach-kinh-khung-nhom-den.webp",
    images: ["/images/real/vach-kinh-khung-nhom-den.webp"],
    tag: "Thi công thực tế",
    subtitle: "Phân khu nội thất và phòng tắm gọn gàng",
    opening: "Mở quay",
    color: "Đen nhám",
    summary:
      "Kết hợp vách kính cường lực khung nhôm đen nhám và cửa kính mở quay đồng bộ phụ kiện đen mờ, tạo điểm nhấn hiện đại cho không gian sống.",
    status: "published",
    featured: false,
  },
  {
    id: "7",
    code: "TP-007",
    name: "Mái hiên kính & hệ cửa mặt tiền nhà phố",
    category: "roofs",
    image: "/images/real/mat-tien-nha-pho-mai-kinh.webp",
    images: [
      "/images/real/mat-tien-nha-pho-mai-kinh.webp",
      "/images/real/mat-tien-nha-pho-cua-nhom.webp",
    ],
    tag: "Thi công thực tế",
    subtitle: "Che mưa nắng và đón sáng cho khoảng hiên trước",
    opening: "Cố định",
    color: "Xám ghi",
    summary:
      "Thi công trọn bộ mái hiên khung thép kính cường lực cùng hệ cửa nhôm kính mặt tiền đồng bộ màu sắc, gia công theo kích thước khảo sát thực tế.",
    status: "published",
    featured: false,
  },
  {
    id: "8",
    code: "TP-008",
    name: "Cửa đi nhôm kính 4 cánh chia đố an toàn",
    category: "doors",
    image: "/images/real/cua-nhom-4-canh-chia-do.webp",
    images: ["/images/real/cua-nhom-4-canh-chia-do.webp"],
    tag: "Thi công thực tế",
    subtitle: "Tăng độ chắc chắn với khung đố bảo vệ bên trong",
    opening: "Mở quay",
    color: "Xám ghi",
    summary:
      "Cửa đi nhôm kính 4 cánh tích hợp nan đố ngang màu trắng tăng cường an toàn chống trộm mà vẫn giữ ánh sáng tự nhiên cho tầng trệt.",
    status: "published",
    featured: false,
  },
  {
    id: "9",
    code: "TP-009",
    name: "Cửa lưới chống muỗi dạng xếp",
    category: "doors",
    image: "/images/real/cua-luoi-chong-muoi-xep.webp",
    images: ["/images/real/cua-luoi-chong-muoi-xep.webp"],
    tag: "Thi công thực tế",
    subtitle: "Xếp gọn nhẹ nhàng, thông thoáng không lo côn trùng",
    opening: "Xếp trượt",
    color: "Đen nhám",
    summary:
      "Cửa lưới chống muỗi xếp nếp lắp đồng bộ trên khung cửa đi và cửa sổ, kéo xếp êm nhẹ, dễ vệ sinh và bền đẹp theo thời gian.",
    status: "published",
    featured: false,
  },
  {
    id: "10",
    code: "TP-010",
    name: "Cửa kính cường lực mở lùa ray treo ban công",
    category: "glass",
    image: "/images/real/cua-kinh-lua-ban-cong.webp",
    images: [
      "/images/real/cua-kinh-lua-ban-cong.webp",
      "/images/real/cua-kinh-ban-le-san-2-canh.webp",
    ],
    tag: "Thi công thực tế",
    subtitle: "Trượt êm không ray dưới, mở rộng không gian ban công",
    opening: "Mở lùa",
    color: "Trong suốt",
    summary:
      "Hệ cửa kính cường lực lùa ray treo inox cao cấp giúp ngăn gió bụi, giữ máy lạnh và mở rộng diện tích sử dụng cho lô gia căn hộ.",
    status: "published",
    featured: false,
  },
  {
    id: "11",
    code: "TP-011",
    name: "Gương kính ghép quả trám trang trí nội thất",
    category: "glass",
    image: "/images/real/guong-kinh-ghep-noi-that.webp",
    images: ["/images/real/guong-kinh-ghep-noi-that.webp"],
    tag: "Thi công thực tế",
    subtitle: "Tạo chiều sâu và điểm nhấn sang trọng cho phòng khách",
    opening: "Vách cố định",
    color: "Gương sáng",
    summary:
      "Gương Bỉ mài vát cạnh ghép hình quả trám thi công sắc nét theo mảng tường phòng khách, bàn ăn hoặc sảnh đón, giúp không gian rộng và sáng hơn.",
    status: "published",
    featured: false,
  },
];
export const projects = [
  {
    id: "khong-gian-mo",
    title: "Cửa kính lùa mở rộng tầm nhìn ban công căn hộ",
    type: "Nội thất",
    image: "/images/real/cua-kinh-lua-ban-cong.webp",
    category: "interior",
    description:
      "Công trình hoàn thiện hệ cửa kính lùa ray treo kết hợp vách ngăn kính và gương ghép nội thất, giúp căn hộ đón sáng và tận dụng trọn vẹn khoảng ban công.",
    products: ["1", "10", "11"],
  },
  {
    id: "nha-pho",
    title: "Hệ cửa nhôm kính & mái hiên mặt tiền nhà phố",
    type: "Nhà phố",
    image: "/images/real/mat-tien-nha-pho-mai-kinh.webp",
    category: "house",
    description:
      "Thi công đồng bộ cửa đi 4 cánh nhôm Xingfa, cửa sổ mở hất, vách kính nội thất và mái hiên mặt tiền cho nhà phố nhiều tầng.",
    products: ["2", "5", "7", "8"],
  },
  {
    id: "nha-vuon",
    title: "Vách kính cường lực mặt tiền showroom & văn phòng",
    type: "Mặt tiền",
    image: "/images/real/mat-tien-kinh-showroom.webp",
    category: "villa",
    description:
      "Lắp đặt mặt dựng kính cường lực khổ lớn và cửa thủy lực bản lề sàn cho showroom, spa và không gian văn phòng hiện đại.",
    products: ["3", "6", "10"],
  },
];
export const articles = [
  {
    slug: "chon-kieu-mo-cua",
    title: "Mở quay hay mở lùa: đâu là lựa chọn cho ngôi nhà?",
    category: "Kinh nghiệm chọn cửa",
    image: "/images/real/cua-nhom-mo-lua-4-canh-trang.webp",
    time: "4 phút đọc",
    intro:
      "Bắt đầu từ diện tích sử dụng, hướng gió và thói quen sinh hoạt để chọn kiểu cửa nhôm kính phù hợp nhất cho từng vị trí.",
    sections: [
      {
        title: "Nhìn vào khoảng trống quanh cửa",
        text: "Cửa mở quay cần khoảng trống để cánh hoạt động, thích hợp làm cửa chính 2 cánh hoặc 4 cánh cần độ kín khít cao. Cửa mở lùa di chuyển trên ray nên rất phù hợp cho ban công, sân sau hoặc lối đi có diện tích hẹp.",
      },
      {
        title: "Chọn theo từng vị trí trong nhà",
        text: "Mặt tiền tầng trệt thường ưu tiên cửa mở quay 4 cánh hoặc cửa chia đố tăng độ chắc chắn. Cửa ra ban công lầu và cửa sổ khu vực nhiều gió nên dùng cửa mở lùa hoặc cửa sổ mở hất chữ A để chống hắt mưa.",
      },
      {
        title: "Khảo sát thực tế trước khi chốt cấu hình",
        text: "Đo kích thước thực tế, kiểm tra hướng nắng gió và kết cấu tường giúp thợ đề xuất đúng độ dày nhôm, loại kính cường lực và bộ phụ kiện phù hợp ngân sách.",
      },
    ],
  },
  {
    slug: "chuan-bi-truoc-khi-bao-gia",
    title: "Cần chuẩn bị gì để nhận một báo giá nhôm kính chính xác?",
    category: "Tư vấn thi công",
    image: "/images/real/thi-cong-vach-kinh-mat-tien.webp",
    time: "3 phút đọc",
    intro:
      "Một vài thông tin rõ ràng ngay từ đầu sẽ giúp việc khảo sát, bóc tách khối lượng và lên báo giá nhanh chóng, sát thực tế.",
    sections: [
      {
        title: "Chụp ảnh hiện trạng và xác định vị trí",
        text: "Chụp ảnh tổng thể từng ô cửa, mặt tiền showroom hoặc khu vực làm vách kính. Cho biết công trình đang xây mới hay cải tạo để đơn vị thi công tính phương án khung bao và vận chuyển.",
      },
      {
        title: "Kích thước sơ bộ và kiểu mở mong muốn",
        text: "Ghi lại chiều rộng, chiều cao ước lượng theo mét cùng kiểu mở dự kiến (mở quay, mở lùa, mở hất, vách cố định) và màu nhôm yêu thích (xám ghi, trắng sứ, đen nhám).",
      },
      {
        title: "Đối chiếu rõ cấu hình trong bảng báo giá",
        text: "Kiểm tra đầy đủ hệ nhôm, độ dày thanh nhôm, loại kính (8 ly, 10 ly cường lực), thương hiệu phụ kiện, nhân công lắp đặt và chính sách bảo hành trước khi chốt.",
      },
    ],
  },
  {
    slug: "cham-soc-cua-nhom-kinh",
    title: "Giữ cửa nhôm kính sạch đẹp trong sinh hoạt hằng ngày",
    category: "Chăm sóc & sử dụng",
    image: "/images/real/cua-di-nhom-xingfa-4-canh.webp",
    time: "3 phút đọc",
    intro:
      "Vệ sinh và kiểm tra định kỳ giúp bề mặt sơn nhôm, kính cường lực và phụ kiện đóng mở luôn êm nhẹ như mới.",
    sections: [
      {
        title: "Vệ sinh đúng cách bằng khăn mềm",
        text: "Dùng khăn mềm và nước lau kính thông thường để làm sạch bề mặt kính và khung nhôm sơn tĩnh điện. Tránh dùng bùi nhùi sắt hoặc hóa chất tẩy rửa mạnh dễ làm mờ lớp sơn.",
      },
      {
        title: "Giữ ray trượt và rãnh thoát nước thông thoáng",
        text: "Với cửa đi mở lùa 4 cánh và cửa lưới chống muỗi, định kỳ quét sạch bụi bẩn trong ray dưới để bánh xe trượt êm, không bị kẹt hoặc mòn ray.",
      },
      {
        title: "Kiểm tra bản lề và khóa định kỳ",
        text: "Nếu cửa có dấu hiệu xệ cánh, khóa nặng tay hoặc bản lề sàn đóng quá nhanh, hãy liên hệ thợ kỹ thuật cân chỉnh sớm để tăng tuổi thọ cho toàn bộ bộ cửa.",
      },
    ],
  },
  {
    slug: "chon-vach-kinh-van-phong-va-nha-o",
    title: "Chọn vách kính cường lực cho văn phòng, mặt tiền và nội thất",
    category: "Giải pháp kính",
    image: "/images/real/vach-kinh-van-phong.webp",
    time: "4 phút đọc",
    intro:
      "Vách kính cường lực giúp phân chia không gian hiệu quả, cách âm tốt mà vẫn giữ sự thông thoáng và hiện đại cho công trình.",
    sections: [
      {
        title: "Vách kính văn phòng và showroom kinh doanh",
        text: "Ưu tiên kính cường lực dày 10mm đến 12mm kết hợp cửa bản lề sàn không khung và kẹp inox chắc chắn, tạo mặt tiền sáng thoáng và tầm nhìn chuyên nghiệp.",
      },
      {
        title: "Vách kính khung nhôm đen và gương ghép nội thất",
        text: "Trong nhà ở, vách kính khung nhôm đen nhám dùng cho phòng tắm hoặc phòng làm việc kết hợp gương ghép quả trám giúp tăng chiều sâu ánh sáng và dễ vệ sinh.",
      },
      {
        title: "Lưu ý an toàn khi thi công kính khổ lớn",
        text: "Các tấm kính khổ lớn cần được đo đạc chuẩn xác trước khi tôi cường lực, sử dụng keo silicon trung tính và phụ kiện chính hãng để đảm bảo độ bền lâu dài.",
      },
    ],
  },
];
export const initialSettings = {
  name: "Thanh Phong",
  tagline: "Nhôm kính cho không gian sống",
  phone: "",
  zalo: "",
  email: "",
  address: "",
  hours: "Liên hệ để hẹn lịch tư vấn",
};
