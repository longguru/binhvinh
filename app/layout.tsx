import type { Metadata } from 'next';
import { Be_Vietnam_Pro } from 'next/font/google';
import './globals.css';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['vietnamese'],
  weight: ['400', '500', '600', '700', '800', '900'],
});

export const metadata: Metadata = {
  title: 'Đại lý Bình Vinh — BHXH Tự Nguyện, BHYT, Bảo hiểm MIC & Vé máy bay',
  description:
    'Điểm hỗ trợ tham gia BHXH tự nguyện, BHYT hộ gia đình, bảo hiểm Quân đội MIC, đặt vé máy bay KAOTOURS, đặt phòng khách sạn & tour du lịch tại Vĩnh Lộc - Vân Đình - Hà Nội.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body className={beVietnamPro.className}>{children}</body>
    </html>
  );
}
