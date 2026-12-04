import { Phone, MessageCircle } from 'lucide-react';
import { AGENT_INFO } from '@/lib/constants';

export function ContactStrip() {
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-primary-dark px-5 py-4 text-white shadow-md shadow-primary-dark/10">
      <div className="space-y-1">
        <p className="text-base font-extrabold">
          Cần tư vấn? Gọi/Zalo Bình Vinh: {AGENT_INFO.phoneDisplay}
        </p>
        <p className="text-sm text-blue-100/90">
          Hotline/Zalo: {AGENT_INFO.phoneDisplay} • Đ/c: {AGENT_INFO.address} •
          Tư vấn miễn phí — trả lời nhanh trong giờ làm việc.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <a
          href={AGENT_INFO.phoneTel}
          className="lv-btn-primary px-4 py-2.5 text-sm"
        >
          <Phone className="h-4 w-4" />
          Gọi {AGENT_INFO.phoneDisplay}
        </a>
        <a
          href={AGENT_INFO.zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="lv-btn-ghost border-[#3b8bff] bg-[#0068ff] hover:bg-[#0057d6]"
        >
          <MessageCircle className="h-4 w-4" />
          Zalo {AGENT_INFO.phoneDisplay}
        </a>
      </div>
    </div>
  );
}
