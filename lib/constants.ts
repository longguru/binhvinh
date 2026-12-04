export const AGENT_INFO = {
    defaultBrand: "ĐẠI LÝ BÌNH VINH",
    phoneDisplay: "0983 723 885",
    phoneTel: "tel:0983723885",
    zaloUrl: "https://zalo.me/0983723885",
    address: "Vĩnh Lộc - Vân Đình - Hà Nội",
    kaotoursName: "KAOTOURS - Đặt vé máy bay online",
    kaotoursUrl: "https://kaotours.com/",
  };
  
  export const CITIES = [
    "Hà Nội",
    "TP. Hồ Chí Minh",
    "Đà Nẵng",
    "Nha Trang",
    "Phú Quốc",
    "Huế",
    "Cần Thơ",
    "Đà Lạt",
    "Hải Phòng",
    "Bangkok",
    "Singapore",
    "Seoul",
    "Tokyo",
  ];
  
  export const MIC_PACKAGES = [
    {
      icon: "🩺",
      name: "MIC Care — Sức khỏe",
      desc: "Đồng • Bạc • Vàng • Bạch kim • Kim cương. Chi trả viện phí, phẫu thuật, điều trị nội trú.",
      price: "Từ 1.200.000đ/năm",
      tag: "Quyền lợi tới 1,3 tỷ đồng",
    },
    {
      icon: "🛡️",
      name: "MIC 360 — Toàn diện",
      desc: "Một gói cho viện phí, tai nạn, bệnh hiểm nghèo và rủi ro thiên tai.",
      price: "Từ 100.000đ/năm",
      tag: "Chỉ từ 100K/năm",
    },
    {
      icon: "🛵",
      name: "TNDS xe máy",
      desc: "Bảo hiểm bắt buộc trách nhiệm dân sự cho xe máy, xử lý nhanh khi có sự cố.",
      price: "66.000đ/năm",
      tag: "Bắt buộc theo quy định",
    },
    {
      icon: "⚡",
      name: "Tai nạn 24/24",
      desc: "Bảo vệ tai nạn cá nhân mọi lúc, mọi nơi — đi làm, đi học, đi chơi.",
      price: "Từ 84.000đ/năm",
      tag: "Bảo vệ 24/24",
    },
    {
      icon: "🚗",
      name: "Vật chất ô tô",
      desc: "Va chạm, thủy kích, mất cắp bộ phận, cứu hộ — chọn gara chính hãng.",
      price: "Báo giá theo xe",
      tag: "Theo giá trị xe",
    },
    {
      icon: "✈️",
      name: "Du lịch",
      desc: "Trong nước & quốc tế: chậm chuyến, thất lạc hành lý, chi phí y tế.",
      price: "Từ 35.000đ/chuyến",
      tag: "Đi là yên tâm",
    },
    {
      icon: "🏠",
      name: "Nhà cửa",
      desc: "Cháy nổ, thiên tai, trộm cắp cho nhà ở và tài sản bên trong.",
      price: "Từ 180.000đ/năm",
      tag: "Giữ tổ ấm an toàn",
    },
  ];
  
  export const FAQS = [
    {
      q: "BHXH tự nguyện đóng bao lâu thì có lương hưu?",
      a: "Đủ 15 năm đóng BHXH và đủ tuổi nghỉ hưu theo quy định thì được hưởng lương hưu hằng tháng. Đóng càng lâu, mức hưởng càng cao — tối đa 75% thu nhập bình quân làm căn cứ đóng.",
    },
    {
      q: "BHYT mua bao lâu thì có hiệu lực?",
      a: "Với người tham gia lần đầu hoặc gián đoạn trên 3 tháng, thẻ thường có hiệu lực sau 30 ngày kể từ ngày đóng đủ tiền. Người tham gia liên tục được nối hiệu lực ngay khi đóng đúng hạn.",
    },
    {
      q: "MIC bồi thường như thế nào?",
      a: "Bạn giữ lại hóa đơn, chứng từ y tế và thông báo cho đại lý trong thời gian quy định của từng gói. Đại lý hỗ trợ kê khai hồ sơ, theo dõi tiến độ và đối chiếu quyền lợi để bạn nhận bồi thường nhanh nhất.",
    },
    {
      q: "Vé máy bay có hoàn / hủy được không?",
      a: "Tùy hãng và hạng vé: vé khuyến mãi thường không hoàn, vé phổ thông linh hoạt và thương gia thường được đổi / hoàn có phí. Trước khi xuất vé, đại lý sẽ báo rõ điều kiện của đúng vé bạn chọn.",
    },
  ];
  
  export const fmt = (n: number) =>
    new Intl.NumberFormat("vi-VN").format(Math.round(n));
  
  export const money = (n: number) => `${fmt(n)}đ`;
  
  export const uid = () =>
    `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  
  export function normalizePhone(raw: string) {
    let digits = String(raw || "").replace(/\D/g, "");
    if (digits.startsWith("84") && digits.length === 11) {
      digits = "0" + digits.slice(2);
    }
    return digits;
  }
  
  export function isValidVNPhone(raw: string) {
    const digits = normalizePhone(raw);
    return /^0\d{8,9}$/.test(digits);
  }
  
  export function maskPhone(raw: string) {
    const d = normalizePhone(raw);
    if (d.length >= 7) return `${d.slice(0, 3)}***${d.slice(-4)}`;
    return d ? `${d.slice(0, 3)}***` : "—";
  }
  
  export function formatDateShort(v: string) {
    if (!v) return "—";
    const parts = v.split("-");
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return v;
  }
  
  export function formatSentAt(v: unknown) {
    if (!v) return "";
    try {
      const d = new Date(String(v));
      return d.toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return String(v);
    }
  }
  
  export async function callApi(action: string, args: Record<string, unknown>) {
    const res = await fetch("/api/actions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, args }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.error) {
      throw new Error(json.error || `Lỗi kết nối (${res.status})`);
    }
    return json;
  }