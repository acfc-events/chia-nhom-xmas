// =====================================================================
//  CẤU HÌNH – chỉ cần sửa file này
// =====================================================================
window.APP_CONFIG = {
  // 1) Dán firebaseConfig lấy từ Firebase Console vào đây
  //    (Project settings → Your apps → Web app → SDK setup and configuration → Config)
  //    Để trống apiKey thì web tự chạy CHẾ ĐỘ DEMO (không cần Firebase).
  firebase: {
    apiKey: "AIzaSyBsElyJk2c-ezK8cuQZ5kjAPiEvbHRxJrA",
    authDomain: "chia-nhom-xmas.firebaseapp.com",
    projectId: "chia-nhom-xmas",
    storageBucket: "chia-nhom-xmas.firebasestorage.app",
    messagingSenderId: "959471772662",
    appId: "1:959471772662:web:1ae5bbb20cf291440e5dd7"
  },

  // 2) Email Google của người điều khiển (MC / admin). Phải giống email trong firestore.rules
  adminEmails: ["tranthin.work@gmail.com", "communication.acfc@gmail.com"],

  // 3) Mã sự kiện – đổi tên nếu muốn dùng lại cho sự kiện khác (dữ liệu tách riêng)
  eventId: "xmas2026",

  // 4) Tiêu đề hiển thị
  title: "Chia Nhóm Giáng Sinh",
  subtitle: "ACFC & VFBS · Xmas 2026",

  // 5) Danh sách phòng ban cho người chơi chọn.
  //    Để trống [] thì người chơi tự gõ phòng ban.
  departments: [],

  // 6) Nhóm mặc định (sửa trực tiếp trên màn hình LED trong nút ⚙ cũng được)
  defaultGroups: [
    { name: "Tuần Lộc",   colorName: "Đỏ",         color: "#E0243A" },
    { name: "Cây Thông",  colorName: "Xanh lá",    color: "#1FA34A" },
    { name: "Bông Tuyết", colorName: "Xanh dương", color: "#2F7FE8" },
    { name: "Ngôi Sao",   colorName: "Vàng",       color: "#F5C211" },
    { name: "Kẹo Gậy",    colorName: "Cam",        color: "#F57C1F" },
    { name: "Chuông Bạc", colorName: "Tím",        color: "#8E44C9" },
    { name: "Hộp Quà",    colorName: "Hồng",       color: "#EE5BA6" },
    { name: "Người Tuyết",colorName: "Xanh ngọc",  color: "#14B8A6" }
  ],

  // 7) Thời lượng hiệu ứng Plinko (mili giây)
  animationMs: 10000
};
