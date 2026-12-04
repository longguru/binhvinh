'use client';

import React, { useEffect, useState } from 'react';
import {
  Calculator,
  Plane,
  Phone,
  ChevronDown,
  Pencil,
  MessageCircle,
  ShieldCheck,
  MapPin,
  Clock,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  AGENT_INFO,
  FAQS,
  MIC_PACKAGES,
  callApi,
  fmt,
  isValidVNPhone,
  money,
  uid,
} from '@/lib/constants';
import { ContactStrip } from './ContactStrip';
import { FlightCheckForm, FlightReq } from './FlightCheckForm';

function SectionHead({
  kicker,
  title,
  desc,
}: {
  kicker: string;
  title: string;
  desc?: string;
}) {
  return (
    <div className="max-w-3xl">
      <span className="lv-chip bg-accent">✦ {kicker}</span>
      <h2 className="mt-3 text-2xl font-black leading-tight text-ink sm:text-3xl">
        {title}
      </h2>
      {desc && (
        <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
          {desc}
        </p>
      )}
    </div>
  );
}

export function LandingPageClient() {
  const [brand, setBrand] = useState(AGENT_INFO.defaultBrand);
  const [brandId, setBrandId] = useState<string | null>(null);
  const [brandSaved, setBrandSaved] = useState('');
  const [editingBrand, setEditingBrand] = useState(false);

  const [totalLeads, setTotalLeads] = useState<number | null>(null);
  const [apiNote, setApiNote] = useState('');

  // BHXH Calculator
  const [income, setIncome] = useState(3);
  const [support, setSupport] = useState('other');
  const [years, setYears] = useState(20);
  const [gender, setGender] = useState('nu');
  const [bhxhName, setBhxhName] = useState('');
  const [bhxhPhone, setBhxhPhone] = useState('');
  const [bhxhMsg, setBhxhMsg] = useState('');
  const [bhxhBusy, setBhxhBusy] = useState(false);

  // BHYT Calculator
  const [members, setMembers] = useState(3);
  const [period, setPeriod] = useState(12);

  // Modal báo giá
  const [quoteProduct, setQuoteProduct] = useState<string | null>(null);
  const [qName, setQName] = useState('');
  const [qPhone, setQPhone] = useState('');
  const [qMsg, setQMsg] = useState('');
  const [qBusy, setQBusy] = useState(false);

  // Vé máy bay & Callback
  const [flightRequests, setFlightRequests] = useState<FlightReq[]>([]);
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cMsg, setCMsg] = useState('');
  const [cBusy, setCBusy] = useState(false);

  const [openFaq, setOpenFaq] = useState(0);
  const [bannerView, setBannerView] = useState<'wide' | 'circle'>('wide');

  const reloadRecords = async () => {
    try {
      let total = 0;
      for (const collection of [
        'consultations',
        'quote_requests',
        'flight_bookings',
        'callbacks',
      ]) {
        const r = await callApi('records.list', { collection, limit: 100 });
        const records = r.data?.records || [];
        total += records.length;
        if (collection === 'flight_bookings') {
          const list = records
            .slice()
            .sort((a: FlightReq, b: FlightReq) =>
              String(b.created_at || '').localeCompare(
                String(a.created_at || '')
              )
            );
          setFlightRequests(list);
        }
      }
      setTotalLeads(total);

      const s = await callApi('records.list', {
        collection: 'site_settings',
        limit: 1,
      });
      const first = s.data?.records?.[0];
      if (first) {
        setBrandId(first.id);
        setBrand(first.value?.brand || AGENT_INFO.defaultBrand);
      }
      setApiNote('');
    } catch {
      setApiNote('Chế độ xem ngoại tuyến: form sẽ thử lưu lại khi có kết nối.');
    }
  };

  useEffect(() => {
    reloadRecords();
  }, []);

  const saveBrand = async () => {
    const value = brand.trim();
    if (!value) {
      setBrandSaved('Nhập tên đại lý để hiển thị trên trang.');
      return;
    }
    try {
      if (brandId) {
        await callApi('records.replace', {
          collection: 'site_settings',
          id: brandId,
          value: { brand: value },
        });
      } else {
        const r = await callApi('records.create', {
          collection: 'site_settings',
          value: { brand: value },
          idempotency_key: `brand-${uid()}`,
        });
        setBrandId(r.data?.id || null);
      }
      setBrandSaved('Đã lưu tên đại lý.');
      setEditingBrand(false);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Chưa lưu được tên đại lý.';
      setBrandSaved(msg);
    }
  };

  async function saveLead(
    collection: string,
    value: Record<string, unknown>,
    setMsg: (s: string) => void,
    setBusy: (b: boolean) => void
  ) {
    setBusy(true);
    setMsg('');
    try {
      await callApi('records.create', {
        collection,
        value,
        idempotency_key: `${collection}-${uid()}`,
      });
      setMsg('Đã gửi. Đại lý sẽ liên hệ lại để xác nhận và báo giá chính xác.');
      await reloadRecords();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Vui lòng thử lại.';
      setMsg(`Chưa gửi được: ${msg}`);
    }
    setBusy(false);
  }

  // Công thức tính BHXH tự nguyện 2026
  const bhxhBase = income * 1000000 * 0.22;
  const supportConfig =
    support === 'poor'
      ? {
          total: 0.5,
          state: 0.3,
          city: 0.2,
          stateAmt: bhxhBase * 0.3,
          cityAmt: bhxhBase * 0.2,
        }
      : support === 'near'
      ? {
          total: 0.4,
          state: 0.25,
          city: 0.15,
          stateAmt: bhxhBase * 0.25,
          cityAmt: bhxhBase * 0.15,
        }
      : {
          total: 0.4,
          state: 0.2,
          city: 0.2,
          stateAmt: 66000,
          cityAmt: 66000,
        };
  const supportAmt = supportConfig.stateAmt + supportConfig.cityAmt;
  const bhxhPay = Math.max(0, bhxhBase - supportAmt);
  const pensionRate = Math.min(
    0.75,
    (gender === 'nu' ? 0.45 : 0.4) + Math.max(0, years - 15) * 0.02
  );
  const pensionEst = income * 1000000 * pensionRate;

  // Công thức tính BHYT hộ gia đình từ 1/7/2026
  const bhytRates = [113850, 79695, 68310, 56925, 45540];
  const bhytMonthly = Array.from(
    { length: members },
    (_, i) => bhytRates[Math.min(i, 4)]
  ).reduce((a, b) => a + b, 0);
  const bhytTotal = bhytMonthly * period;

  const displayBrand = brand.trim() || AGENT_INFO.defaultBrand;

  const navLinks = [
    { href: '#trang-chu', label: 'Trang chủ' },
    { href: '#bhxh', label: 'BHXH Tự Nguyện' },
    { href: '#bhyt', label: 'BHYT' },
    { href: '#mic', label: 'Bảo hiểm MIC' },
    { href: '#ve-may-bay', label: 'Check giá vé' },
    { href: '#dich-vu-du-lich', label: 'Đặt phòng & Tour' },
    { href: '#tinh-phi', label: 'Tính phí' },
    { href: '#lien-he', label: 'Liên hệ' },
  ];

  return (
    <div className="min-h-screen bg-surface text-ink">
      {/* STICKY HEADER */}
      <header className="sticky top-0 z-40 bg-primary-dark text-white shadow-md shadow-primary-dark/15">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <a
            href="#trang-chu"
            className="flex min-w-0 items-center gap-3 text-white no-underline"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-xl text-ink shadow-sm">
              🛡️
            </div>
            <div className="min-w-0">
              <div className="break-words text-base font-black leading-tight tracking-tight">
                {displayBrand}
              </div>
              <div className="truncate text-[11px] font-semibold tracking-wider text-blue-200">
                BHXH - BHYT - BẢO HIỂM MIC - VÉ MÁY BAY
              </div>
            </div>
          </a>

          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden items-center gap-1 text-xs font-semibold text-blue-200 xl:inline-flex">
              <MapPin className="h-3.5 w-3.5 text-accent" />
              Đ/c: {AGENT_INFO.address}
            </span>

            <a
              href={AGENT_INFO.phoneTel}
              className="lv-btn-primary px-3.5 py-2 text-xs sm:text-sm"
            >
              <Phone className="h-3.5 w-3.5" />
              Gọi: {AGENT_INFO.phoneDisplay}
            </a>

            <a
              href={AGENT_INFO.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0068ff] px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-[#0057d6] sm:text-sm"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Zalo: {AGENT_INFO.phoneDisplay}
            </a>

            <button
              type="button"
              onClick={() => setEditingBrand((v) => !v)}
              className="lv-btn-ghost px-3 py-2 text-xs"
            >
              <Pencil className="h-3.5 w-3.5" />
              {editingBrand ? 'Đóng' : 'Đổi tên đại lý'}
            </button>
          </div>
        </div>

        {editingBrand && (
          <div className="border-t border-white/15 bg-[#123a7a]">
            <div className="mx-auto flex max-w-6xl flex-wrap items-end gap-3 px-4 py-3">
              <div className="min-w-[240px] flex-1">
                <label className="lv-label text-blue-100">
                  Tên đại lý — chủ web tự điền
                </label>
                <input
                  className="lv-field"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Ví dụ: Đại lý Bình Vinh"
                />
              </div>
              <button
                type="button"
                className="lv-btn-primary py-2.5"
                onClick={saveBrand}
              >
                Lưu tên đại lý
              </button>
              {brandSaved && (
                <span className="text-sm font-medium text-accent">
                  {brandSaved}
                </span>
              )}
            </div>
          </div>
        )}

        <nav
          aria-label="Điều hướng chính"
          className="overflow-x-auto border-t border-white/15 bg-primary-dark/95"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-5 whitespace-nowrap px-4 py-2.5 text-sm font-semibold text-blue-100">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="transition hover:text-accent"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      </header>

      {/* KAOTOURS PROMO STRIP */}
      <div id="kaotours" className="bg-accent text-ink">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          <a
            href={AGENT_INFO.kaotoursUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="break-words text-sm font-black underline decoration-2 underline-offset-4 hover:opacity-80 sm:text-base"
          >
            {AGENT_INFO.kaotoursName}
          </a>
          <a
            href="#ve-may-bay"
            className="rounded-full bg-ink px-4 py-1.5 text-xs font-extrabold text-white transition hover:bg-primary-dark sm:text-sm"
          >
            Đặt vé máy bay →
          </a>
        </div>
      </div>

      <main>
        {/* BANNER SWITCHER */}
        <section
          aria-label="Banner Đại lý Bình Vinh"
          className="bg-primary-dark px-4 py-5"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mb-3.5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setBannerView('wide')}
                aria-pressed={bannerView === 'wide'}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                  bannerView === 'wide'
                    ? 'bg-accent text-ink ring-2 ring-accent'
                    : 'border border-white/40 bg-transparent text-white hover:bg-white/10'
                }`}
              >
                Banner ngang
              </button>
              <button
                type="button"
                onClick={() => setBannerView('circle')}
                aria-pressed={bannerView === 'circle'}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                  bannerView === 'circle'
                    ? 'bg-accent text-ink ring-2 ring-accent'
                    : 'border border-white/40 bg-transparent text-white hover:bg-white/10'
                }`}
              >
                Banner tròn
              </button>
            </div>

            {bannerView === 'wide' ? (
              <img
                src="/images/banner-wide.png"
                alt="Banner ngang Đại lý Bình Vinh"
                className="mx-auto max-h-[46vh] w-full rounded-2xl bg-primary-dark object-contain shadow-lg"
              />
            ) : (
              <div className="flex justify-center">
                <img
                  src="/images/banner-circle.png"
                  alt="Ảnh đại diện tròn Đại lý Bình Vinh"
                  className="aspect-square w-[min(460px,84vw)] rounded-full border-4 border-white/90 bg-white object-cover shadow-xl"
                />
              </div>
            )}

            <p className="mt-3 text-center text-xs text-blue-100 sm:text-sm">
              Bảo hiểm xã hội Việt Nam - Vì cuộc sống tốt đẹp hơn • Điểm hỗ trợ
              người dân tham gia BHXH tự nguyện và BHYT hộ gia đình
            </p>
          </div>
        </section>

        {/* HERO SECTION */}
        <section
          id="trang-chu"
          className="bg-gradient-to-br from-primary-dark via-primary to-[#1660c4] text-white"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <span className="lv-chip bg-accent">
                ⭐ Đại lý Bình Vinh — tư vấn tận tâm
              </span>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <img
                  src="/images/banner-circle.png"
                  alt="Đại lý Bình Vinh"
                  className="h-36 w-36 shrink-0 rounded-full border-4 border-white bg-white object-cover shadow-xl sm:h-44 sm:w-44"
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-base font-black leading-snug sm:text-lg">
                    Bảo hiểm xã hội Việt Nam
                    <br />
                    Vì cuộc sống tốt đẹp hơn
                  </p>
                  <p className="max-w-sm text-sm text-blue-100">
                    Điểm hỗ trợ người dân tham gia BHXH tự nguyện và BHYT hộ gia
                    đình.
                  </p>
                </div>
              </div>

              <h1 className="text-3xl font-black leading-tight sm:text-4xl">
                Đại lý Bình Vinh — Bảo hiểm &amp; Vé máy bay —{' '}
                <span className="text-accent">An Tâm Cho Mọi Nhà</span>
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base">
                BHXH tự nguyện, BHYT hộ gia đình, Vé máy bay trong nước &amp;
                quốc tế, Đặt phòng khách sạn, Tour du lịch trong &amp; ngoài
                nước, Dịch vụ du lịch khác. Đóng BHXH tự nguyện để có lương hưu,
                mua BHYT cho cả nhà, chọn gói MIC phù hợp — và đặt vé máy bay
                nhanh, rõ giá, rõ điều kiện.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <a href="#tinh-phi" className="lv-btn-primary">
                  <Calculator className="h-4 w-4" />
                  Tính phí nhanh
                </a>
                <a href="#ve-may-bay" className="lv-btn-ghost">
                  <Plane className="h-4 w-4" />
                  Đặt vé máy bay
                </a>
              </div>

              <div className="space-y-1.5 pt-2 text-sm">
                <p className="text-base font-bold">
                  Hotline/Zalo:{' '}
                  <a
                    href={AGENT_INFO.phoneTel}
                    className="text-accent underline decoration-accent/60 underline-offset-4"
                  >
                    {AGENT_INFO.phoneDisplay}
                  </a>{' '}
                  - Tư vấn miễn phí
                </p>
                <p className="text-blue-100">Đ/c: {AGENT_INFO.address}</p>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <a
                  href={AGENT_INFO.phoneTel}
                  className="lv-btn-primary py-2 text-xs sm:text-sm"
                >
                  <Phone className="h-4 w-4" />
                  Gọi {AGENT_INFO.phoneDisplay}
                </a>
                <a
                  href={AGENT_INFO.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lv-btn-ghost py-2 text-xs sm:text-sm"
                >
                  <MessageCircle className="h-4 w-4" />
                  Zalo {AGENT_INFO.phoneDisplay}
                </a>
              </div>

              <p className="text-xs text-blue-200/80">
                Mức phí tham khảo theo quy định 2026, liên hệ để được báo giá
                chính xác.
              </p>
            </div>

            {/* HIGHLIGHTS CARD */}
            <article className="rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm lg:col-span-5">
              <div className="flex items-center gap-2 text-base font-extrabold text-white">
                <ShieldCheck className="h-5 w-5 text-accent" />
                Vì sao chọn Đại lý Bình Vinh?
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/10 p-3.5">
                  <div className="text-2xl">👵</div>
                  <div className="mt-1 text-sm font-extrabold">
                    Lương hưu từ 15 năm
                  </div>
                  <p className="mt-1 text-xs text-blue-100">
                    Đóng sớm, hưu sớm an tâm.
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 p-3.5">
                  <div className="text-2xl">🏥</div>
                  <div className="mt-1 text-sm font-extrabold">BHYT cả nhà</div>
                  <p className="mt-1 text-xs text-blue-100">
                    Người sau càng rẻ hơn.
                  </p>
                </div>
              </div>

              <ul className="mt-4 space-y-2.5 text-sm text-blue-100">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>Tư vấn rõ phí, rõ quyền lợi trước khi quyết định.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>Hỗ trợ hồ sơ, theo dõi tiến độ cho khách hàng.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>Đặt vé nhanh, tư vấn giờ bay — giá vé — hành lý.</span>
                </li>
              </ul>
            </article>
          </div>

          {/* KPI STATS */}
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-3 px-4 pb-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { n: '15 năm', l: 'có lương hưu', s: 'Đủ thời gian đóng BHXH' },
              {
                n: '330K/tháng',
                l: 'BHXH tối thiểu',
                s: 'Thu nhập chọn 1,5 triệu',
              },
              {
                n: '113.850đ/tháng',
                l: 'BHYT người đầu tiên',
                s: 'Từ 1/7/2026 • Hộ gia đình',
              },
              { n: '100K/năm', l: 'MIC 360', s: 'Gói toàn diện từ 100K/năm' },
            ].map((x) => (
              <div
                key={x.l}
                className="rounded-2xl bg-white p-4 text-ink shadow-md shadow-primary-dark/10"
              >
                <div className="text-2xl font-black text-primary">{x.n}</div>
                <div className="mt-0.5 text-sm font-extrabold">{x.l}</div>
                <div className="text-xs text-muted">{x.s}</div>
              </div>
            ))}
          </div>
        </section>

        {/* BHXH TỰ NGUYỆN */}
        <section id="bhxh" className="mx-auto max-w-6xl px-4 py-12 sm:py-14">
          <SectionHead
            kicker="BHXH TỰ NGUYỆN"
            title="Đóng hôm nay, có lương hưu ngày mai"
            desc="Dành cho người lao động tự do, tiểu thương, nông dân, người không thuộc diện đóng BHXH bắt buộc — và bất kỳ ai muốn tự chủ tuổi già."
          />

          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="lv-card p-5">
              <h3 className="text-lg font-extrabold text-ink">
                👩‍🌾 Ai nên tham gia?
              </h3>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">
                <li>Người lao động tự do, buôn bán, làm nghề tự do</li>
                <li>Người đã dừng đóng BHXH bắt buộc, muốn đóng tiếp</li>
                <li>Người muốn có lương hưu thay vì chỉ dựa vào con cháu</li>
                <li>Người muốn được cấp thẻ BHYT miễn phí khi hưởng hưu</li>
              </ul>

              <div className="mt-4 space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm">
                <div className="font-extrabold text-ink">Công thức</div>
                <p>
                  Mức đóng = <b>22% × thu nhập lựa chọn</b> − Nhà nước hỗ trợ
                </p>
                <p className="text-xs text-muted">
                  Hỗ trợ: hộ nghèo 50% (Nhà nước 30% + TP 20%) • hộ cận nghèo
                  40% (Nhà nước 25% + TP 15%) • đối tượng khác 40% (Nhà nước 20%
                  + TP 20%).
                </p>
                <p className="text-xs text-muted">
                  Đối tượng khác: hỗ trợ = 40% × mức đóng tối thiểu (330.000đ) =
                  132.000đ/tháng.
                </p>
              </div>
            </div>

            <div className="lv-card p-5">
              <h3 className="text-lg font-extrabold text-ink">
                📊 Bảng mức đóng ví dụ{' '}
                <span className="text-xs font-normal text-muted">
                  (chưa trừ hỗ trợ)
                </span>
              </h3>

              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[260px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-line text-muted">
                      <th className="py-2 pr-2">Thu nhập chọn</th>
                      <th className="py-2 px-2">22% / tháng</th>
                      <th className="py-2 pl-2">/ năm</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {[
                      [1.5, 330000],
                      [3, 660000],
                      [5, 1100000],
                    ].map(([inc, m]) => (
                      <tr key={inc}>
                        <td className="py-2.5 pr-2">{fmt(inc)} triệu</td>
                        <td className="py-2.5 px-2 font-bold text-primary">
                          {money(Number(m))}
                        </td>
                        <td className="py-2.5 pl-2">{money(Number(m) * 12)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="mt-5 text-lg font-extrabold text-ink">
                🎁 Quyền lợi
              </h3>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-muted">
                <li>
                  <b>Lương hưu:</b> đủ 15 năm — nữ 45% sau 15 năm, nam 40% sau
                  15 năm, thêm 2% mỗi năm tiếp theo
                </li>
                <li>Trợ cấp thai sản • Trợ cấp tử tuất</li>
                <li>BHYT miễn phí khi hưởng lương hưu</li>
                <li>Lương hưu được điều chỉnh theo quy định</li>
              </ul>
            </div>

            {/* BHXH CALCULATOR */}
            <div className="lv-card border-primary-dark bg-primary-dark p-5 text-white">
              <h3 className="text-lg font-extrabold">
                🧮 Máy tính BHXH tự nguyện
              </h3>

              <div className="mt-3">
                <label className="lv-label text-blue-100">
                  Thu nhập lựa chọn:{' '}
                  <b className="text-accent">{fmt(income)} triệu/tháng</b>
                </label>
                <input
                  type="range"
                  min={1.5}
                  max={20}
                  step={0.1}
                  value={income}
                  onChange={(e) => setIncome(Number(e.target.value))}
                  className="w-full cursor-pointer accent-accent"
                />
                <div className="flex justify-between text-xs text-blue-200">
                  <span>1,5tr</span>
                  <span>20tr</span>
                </div>
              </div>

              <div className="mt-3">
                <label className="lv-label text-blue-100">
                  Đối tượng hỗ trợ
                </label>
                <select
                  className="lv-field"
                  value={support}
                  onChange={(e) => setSupport(e.target.value)}
                >
                  <option value="poor">
                    Hộ nghèo — hỗ trợ 50% (Nhà nước 30% + TP 20%)
                  </option>
                  <option value="near">
                    Hộ cận nghèo — hỗ trợ 40% (Nhà nước 25% + TP 15%)
                  </option>
                  <option value="other">
                    Đối tượng khác — hỗ trợ 40% (Nhà nước 20% + TP 20%)
                  </option>
                </select>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div>
                  <label className="lv-label text-blue-100">Số năm đóng</label>
                  <select
                    className="lv-field"
                    value={years}
                    onChange={(e) => setYears(Number(e.target.value))}
                  >
                    {[15, 20, 25, 30, 35].map((y) => (
                      <option key={y} value={y}>
                        {y} năm
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="lv-label text-blue-100">Giới tính</label>
                  <select
                    className="lv-field"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option value="nu">Nữ</option>
                    <option value="nam">Nam</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-white p-4 text-ink">
                <div className="flex items-center justify-between text-sm">
                  <span>Mức đóng gốc (22%)</span>
                  <strong>{money(bhxhBase)}</strong>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-sm">
                  <span>Nhà nước hỗ trợ</span>
                  <strong className="text-good">− {money(supportAmt)}</strong>
                </div>
                <p className="mt-2 text-xs text-muted">
                  Trong đó: Nhà nước hỗ trợ{' '}
                  {Math.round(supportConfig.state * 100)}% (
                  {money(supportConfig.stateAmt)}) + TP hỗ trợ{' '}
                  {Math.round(supportConfig.city * 100)}% (
                  {money(supportConfig.cityAmt)}) = {money(supportAmt)}
                  {support === 'other' ? ' • 40% × 330.000đ' : ''}.
                </p>

                <div className="mt-3 flex items-center justify-between border-t border-dashed border-line pt-3">
                  <span className="text-sm font-bold">Phải đóng / tháng</span>
                  <strong className="text-lg font-black text-primary">
                    {money(bhxhPay)}
                  </strong>
                </div>

                <div className="mt-1.5 flex items-center justify-between text-sm">
                  <span>Ước tính lương hưu</span>
                  <strong>~ {money(pensionEst)}/tháng</strong>
                </div>

                <p className="mt-2 text-xs text-muted">
                  Ước tính sơ bộ theo tỷ lệ {Math.round(pensionRate * 100)}% ×
                  thu nhập chọn, sau {years} năm. Mức thực tế theo quy định khi
                  xét duyệt.
                </p>
              </div>
            </div>
          </div>

          {/* BHXH CONSULTATION FORM */}
          <form
            className="lv-card mt-5 p-5 sm:p-6"
            onSubmit={(e) => {
              e.preventDefault();
              if (!bhxhName.trim() || !isValidVNPhone(bhxhPhone)) {
                setBhxhMsg(
                  'Vui lòng nhập họ tên và SĐT 9–10 số bắt đầu bằng 0.'
                );
                return;
              }
              saveLead(
                'consultations',
                {
                  type: 'BHXH tự nguyện',
                  name: bhxhName.trim(),
                  phone: bhxhPhone.trim(),
                  income_million: income,
                },
                setBhxhMsg,
                setBhxhBusy
              );
            }}
          >
            <h3 className="text-lg font-extrabold text-ink">
              📩 Đăng ký tư vấn BHXH tự nguyện
            </h3>
            <p className="mt-1 text-sm text-muted">
              Để lại thông tin — đại lý tính đúng mức đóng và lộ trình hưu cho
              riêng bạn.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div>
                <label className="lv-label">Họ tên *</label>
                <input
                  className="lv-field"
                  value={bhxhName}
                  onChange={(e) => setBhxhName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                />
              </div>
              <div>
                <label className="lv-label">Số điện thoại *</label>
                <input
                  className="lv-field"
                  value={bhxhPhone}
                  onChange={(e) => setBhxhPhone(e.target.value)}
                  placeholder="09xx xxx xxx"
                  inputMode="tel"
                />
              </div>
              <div>
                <label className="lv-label">Thu nhập mong muốn</label>
                <input
                  className="lv-field bg-surface font-semibold"
                  value={`${fmt(income)} triệu/tháng`}
                  readOnly
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="submit" className="lv-btn-dark" disabled={bhxhBusy}>
                {bhxhBusy ? 'Đang gửi...' : 'Gửi đăng ký tư vấn'}
              </button>
              {bhxhMsg && (
                <span className="text-sm font-medium text-primary">
                  {bhxhMsg}
                </span>
              )}
            </div>
          </form>

          <ContactStrip />
        </section>

        {/* BHYT HỘ GIA ĐÌNH */}
        <section
          id="bhyt"
          className="border-y border-line bg-white py-12 sm:py-14"
        >
          <div className="mx-auto max-w-6xl px-4">
            <SectionHead
              kicker="BHYT HỘ GIA ĐÌNH"
              title="Một thẻ BHYT — cả nhà yên tâm"
              desc="Từ 1/7/2026, lương cơ sở 2,53 triệu đồng. Đóng theo hộ gia đình: người sau rẻ hơn người trước."
            />

            <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="lv-card p-5">
                <h3 className="text-lg font-extrabold text-ink">
                  📋 Bảng mức đóng hộ gia đình
                </h3>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[280px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b-2 border-line text-muted">
                        <th className="py-2 pr-2">Thành viên</th>
                        <th className="py-2 px-2">/ tháng</th>
                        <th className="py-2 pl-2">/ năm</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {[
                        [1, 113850, 1366200],
                        [2, 79695, 956340],
                        [3, 68310, 819720],
                        [4, 56925, 683100],
                        ['5+', 45540, 546480],
                      ].map(([n, m, y]) => (
                        <tr key={`bhyt-row-${n}`}>
                          <td className="py-2.5 pr-2">Người {n}</td>
                          <td className="py-2.5 px-2 font-bold text-primary">
                            {money(Number(m))}
                          </td>
                          <td className="py-2.5 pl-2">{money(Number(y))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="mt-2.5 text-xs text-muted">
                  Người thứ 5 trở đi tính cùng mức 45.540đ/tháng.
                </p>

                <h3 className="mt-5 text-lg font-extrabold text-ink">
                  ✅ Quyền lợi nổi bật
                </h3>
                <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-muted">
                  <li>
                    Chi trả <b>80–100%</b> chi phí khám chữa bệnh đúng tuyến
                  </li>
                  <li>
                    Tham gia <b>5 năm liên tục</b>: thêm quyền lợi khi chi phí
                    lớn
                  </li>
                  <li>Khám chữa bệnh tại cơ sở đăng ký ban đầu</li>
                  <li>Được cấp / gia hạn nhanh qua đại lý</li>
                </ul>
              </div>

              <div className="lv-card border-amber-200 bg-amber-50/80 p-5">
                <h3 className="text-lg font-extrabold text-ink">
                  🧮 Máy tính BHYT hộ gia đình
                </h3>

                <div className="mt-3">
                  <label className="lv-label">
                    Số người trong hộ: <b>{members} người</b>
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={7}
                    step={1}
                    value={members}
                    onChange={(e) => setMembers(Number(e.target.value))}
                    className="w-full cursor-pointer accent-primary"
                  />
                  <div className="flex justify-between text-xs text-muted">
                    <span>1 người</span>
                    <span>7 người</span>
                  </div>
                </div>

                <div className="mt-4">
                  <span className="lv-label">Kỳ đóng</span>
                  <div className="flex flex-wrap gap-2">
                    {[3, 6, 12].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPeriod(p)}
                        className={`cursor-pointer rounded-full px-4 py-2 text-sm font-extrabold transition ${
                          period === p
                            ? 'bg-primary text-white shadow-sm'
                            : 'border border-line bg-white text-ink hover:bg-surface'
                        }`}
                      >
                        {p} tháng
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 rounded-2xl bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between text-sm">
                    <span>Tổng / tháng</span>
                    <strong>{money(bhytMonthly)}</strong>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between border-t border-dashed border-line pt-2.5">
                    <span className="text-sm font-bold">
                      Tổng {period} tháng
                    </span>
                    <strong className="text-xl font-black text-primary">
                      {money(bhytTotal)}
                    </strong>
                  </div>
                  <p className="mt-2 text-xs text-muted">
                    Cho {members} người • Trung bình{' '}
                    {money(bhytMonthly / members)}/người/tháng.
                  </p>
                  <button
                    type="button"
                    className="lv-btn-dark mt-4 w-full"
                    onClick={() => {
                      setQPhone('');
                      setQMsg('');
                      setQuoteProduct('BHYT hộ gia đình');
                    }}
                  >
                    Nhận báo giá BHYT →
                  </button>
                </div>
              </div>
            </div>

            <ContactStrip />
          </div>
        </section>

        {/* BẢO HIỂM MIC */}
        <section id="mic" className="mx-auto max-w-6xl px-4 py-12 sm:py-14">
          <SectionHead
            kicker="BẢO HIỂM MIC — QUÂN ĐỘI"
            title="Chọn gói MIC đúng nhu cầu, đúng ngân sách"
            desc="Bảo hiểm Quân đội (MIC) — bồi thường minh bạch, mạng lưới bệnh viện rộng, đại lý hỗ trợ hồ sơ từ A–Z."
          />

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {MIC_PACKAGES.map((p) => (
              <article key={p.name} className="lv-card flex flex-col p-5">
                <div className="text-3xl">{p.icon}</div>
                <span className="lv-chip mt-3 w-fit">{p.tag}</span>
                <h3 className="mt-2.5 text-base font-extrabold text-ink">
                  {p.name}
                </h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">
                  {p.desc}
                </p>
                <div className="mt-4 border-t border-line pt-3">
                  <div className="text-xs text-muted">Phí tham khảo</div>
                  <strong className="text-base font-black text-primary">
                    {p.price}
                  </strong>
                </div>
                <button
                  type="button"
                  className="lv-btn-dark mt-3 w-full"
                  onClick={() => {
                    setQMsg('');
                    setQuoteProduct(p.name);
                  }}
                >
                  Nhận báo giá
                </button>
              </article>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-primary px-5 py-4 text-white">
            <div>
              <strong className="text-base font-extrabold">
                Chưa biết chọn gói nào?
              </strong>
              <p className="mt-0.5 text-sm text-blue-100">
                Kể đại lý nghe nhu cầu — nhận 2–3 gói phù hợp nhất, so sánh phí
                &amp; quyền lợi rõ ràng.
              </p>
            </div>
            <button
              type="button"
              className="lv-btn-primary"
              onClick={() => {
                setQMsg('');
                setQuoteProduct('Tư vấn chung MIC');
              }}
            >
              Nhờ đại lý tư vấn
            </button>
          </div>

          <ContactStrip />
        </section>

        {/* VÉ MÁY BAY */}
        <section
          id="ve-may-bay"
          className="border-y border-line bg-gradient-to-b from-amber-50 to-white py-12 sm:py-14"
        >
          <div className="mx-auto max-w-6xl px-4">
            <SectionHead
              kicker="VÉ MÁY BAY"
              title="Vé máy bay - Đại lý Bình Vinh"
              desc={`Đặt vé nhanh, tư vấn giờ bay - giá vé - hành lý. Cần hỗ trợ gọi/Zalo Bình Vinh: Hotline/Zalo: ${AGENT_INFO.phoneDisplay}`}
            />

            <div className="lv-card mt-6 border-primary-dark bg-primary-dark p-6 text-center">
              <a
                href={AGENT_INFO.kaotoursUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="lv-btn-primary mx-auto w-full max-w-md py-4 text-lg"
              >
                <Plane className="h-5 w-5" />
                ĐẶT VÉ MÁY BAY
              </a>
            </div>

            <div className="mt-5">
              <FlightCheckForm
                instanceId="flight-main"
                requests={flightRequests}
                onSaved={reloadRecords}
              />
            </div>

            <ContactStrip />
          </div>
        </section>

        {/* DỊCH VỤ DU LỊCH */}
        <section
          id="dich-vu-du-lich"
          className="mx-auto max-w-6xl px-4 py-12 sm:py-14"
        >
          <SectionHead
            kicker="DỊCH VỤ DU LỊCH"
            title="Đặt phòng khách sạn & Tour du lịch"
            desc={`Đi trong nước hay ngoài nước — Bình Vinh hỗ trợ chọn phòng, lịch trình và vé phù hợp ngân sách. Hotline/Zalo: ${AGENT_INFO.phoneDisplay} • Đ/c: ${AGENT_INFO.address}.`}
          />

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <article className="lv-card flex flex-col p-5">
              <div className="text-3xl">🏨</div>
              <span className="lv-chip mt-3 w-fit">Đặt phòng khách sạn</span>
              <h3 className="mt-2.5 text-lg font-extrabold text-ink">
                Đặt phòng khách sạn
              </h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">
                Gợi ý khách sạn theo điểm đến, ngân sách và số người — rõ giá
                phòng, giờ nhận/trả phòng và chính sách hủy trước khi đặt.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <a href={AGENT_INFO.phoneTel} className="lv-btn-dark">
                  <Phone className="h-4 w-4" />
                  Gọi {AGENT_INFO.phoneDisplay}
                </a>
                <a
                  href={AGENT_INFO.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lv-btn-dark bg-[#0068ff] hover:bg-[#0057d6]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Zalo đặt phòng
                </a>
              </div>
            </article>

            <article className="lv-card flex flex-col p-5">
              <div className="text-3xl">🧳</div>
              <span className="lv-chip mt-3 w-fit">
                Tour trong &amp; ngoài nước
              </span>
              <h3 className="mt-2.5 text-lg font-extrabold text-ink">
                Tour du lịch trong &amp; ngoài nước
              </h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">
                Tour trọn gói và tour tự chọn: lịch trình, vé máy bay, phòng ở
                và điểm tham quan — báo giá rõ ràng theo từng đoàn, từng ngày
                khởi hành.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <a href={AGENT_INFO.phoneTel} className="lv-btn-dark">
                  <Phone className="h-4 w-4" />
                  Gọi {AGENT_INFO.phoneDisplay}
                </a>
                <a
                  href={AGENT_INFO.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lv-btn-dark bg-[#0068ff] hover:bg-[#0057d6]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Zalo đặt tour
                </a>
              </div>
            </article>
          </div>

          <ContactStrip />
        </section>

        {/* TÍNH PHÍ TỔNG HỢP & FAQ */}
        <section
          id="tinh-phi"
          className="mx-auto max-w-6xl px-4 py-12 sm:py-14"
        >
          <SectionHead
            kicker="TÍNH PHÍ TỔNG HỢP & HỎI ĐÁP"
            title="Tính nhanh, hỏi rõ, rồi mới quyết định"
          />

          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lv-card border-primary-dark bg-primary-dark p-5 text-white lg:col-span-5">
              <h3 className="text-lg font-extrabold">
                🧾 Ước tính nhanh hôm nay
              </h3>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-2.5">
                  <span className="text-blue-100">BHXH tự nguyện / tháng</span>
                  <strong className="text-accent">{money(bhxhPay)}</strong>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-2.5">
                  <span className="text-blue-100">
                    BHYT {members} người / {period} tháng
                  </span>
                  <strong className="text-accent">{money(bhytTotal)}</strong>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="font-bold">Tổng dự kiến</span>
                  <strong className="text-xl font-black text-accent">
                    {money(bhxhPay * period + bhytTotal)}
                  </strong>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-blue-200">
                Tổng = BHXH {period} tháng + BHYT {period} tháng, theo lựa chọn
                ở các máy tính phía trên. Chưa gồm gói MIC.
              </p>

              <a href="#bhxh" className="lv-btn-primary mt-4">
                Điều chỉnh BHXH ↑
              </a>
            </div>

            <div className="space-y-2.5 lg:col-span-7">
              {FAQS.map((f, i) => {
                const isOpen = openFaq === i;
                return (
                  <div key={f.q} className="lv-card overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : i)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left text-sm font-bold text-ink transition hover:bg-surface/60 sm:text-base"
                    >
                      <span>{f.q}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-primary transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="border-t border-line/60 px-4 py-3.5 text-sm leading-relaxed text-muted">
                        {f.a}
                      </p>
                    )}
                  </div>
                );
              })}

              <p className="pt-1 text-xs text-muted">
                Mức phí tham khảo theo quy định 2026, liên hệ để được báo giá
                chính xác.
              </p>
            </div>
          </div>
        </section>

        {/* NHỜ BÌNH VINH CHECK GIÁ HỘ */}
        <section
          id="yeu-cau-check-gia"
          className="border-t border-line bg-white py-12 sm:py-14"
        >
          <div className="mx-auto max-w-6xl px-4">
            <SectionHead
              kicker="NHỜ BÌNH VINH CHECK GIÁ HỘ"
              title="Gửi yêu cầu — Bình Vinh check giá hộ"
              desc={`Điền form dưới đây, Bình Vinh báo giá và gọi/Zalo lại cho bạn. Cần gấp? Gọi/Zalo ngay Hotline/Zalo: ${AGENT_INFO.phoneDisplay}.`}
            />
            <div className="mt-6">
              <FlightCheckForm
                instanceId="flight-footer"
                requests={flightRequests}
                onSaved={reloadRecords}
              />
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer id="lien-he" className="bg-primary-dark text-white">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <h2 className="text-xl font-black">{displayBrand}</h2>
              <p className="text-lg font-extrabold">
                Đại lý Bình Vinh - Hotline/Zalo:{' '}
                <a
                  href={AGENT_INFO.phoneTel}
                  className="text-accent underline underline-offset-4"
                >
                  {AGENT_INFO.phoneDisplay}
                </a>
              </p>
              <p className="text-sm font-semibold text-blue-100">
                Bảo hiểm xã hội Việt Nam - Vì cuộc sống tốt đẹp hơn
                <br />
                Điểm hỗ trợ người dân tham gia BHXH tự nguyện và BHYT hộ gia
                đình
              </p>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <a href={AGENT_INFO.phoneTel} className="lv-btn-primary">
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

              <p className="text-sm leading-relaxed text-blue-100/90">
                Đại lý Bình Vinh — BHXH - BHYT - Bảo hiểm MIC - Vé máy bay — Đặt
                phòng khách sạn - Tour du lịch — An Tâm Cho Mọi Nhà.
              </p>

              <ul className="space-y-2 pt-2 text-sm text-blue-50">
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-accent" />
                  <span>
                    <b>SĐT / Zalo:</b>{' '}
                    <a
                      href={AGENT_INFO.phoneTel}
                      className="font-bold text-white underline underline-offset-2"
                    >
                      {AGENT_INFO.phoneDisplay}
                    </a>
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4 text-accent" />
                  <span>
                    <b>Zalo:</b>{' '}
                    <a
                      href={AGENT_INFO.zaloUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-white underline underline-offset-2"
                    >
                      {AGENT_INFO.phoneDisplay}
                    </a>
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-accent" />
                  <span>
                    <b>Địa chỉ:</b> Đ/c: {AGENT_INFO.address}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-accent" />
                  <span>
                    <b>Giờ làm việc:</b> 07:30 – 21:00 (Thứ 2 – Chủ nhật)
                  </span>
                </li>
              </ul>

              {totalLeads !== null && (
                <p className="pt-1 text-xs text-blue-200">
                  Đã tiếp nhận {totalLeads} yêu cầu qua website.
                </p>
              )}
              {apiNote && (
                <p className="text-xs font-medium text-amber-300">{apiNote}</p>
              )}
            </div>

            <form
              className="lv-card p-5 text-ink lg:col-span-5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!cName.trim() || !isValidVNPhone(cPhone)) {
                  setCMsg(
                    'Vui lòng nhập họ tên và SĐT 9–10 số bắt đầu bằng 0.'
                  );
                  return;
                }
                saveLead(
                  'callbacks',
                  {
                    name: cName.trim(),
                    phone: cPhone.trim(),
                    channel: 'footer',
                  },
                  setCMsg,
                  setCBusy
                );
              }}
            >
              <h3 className="text-lg font-extrabold text-ink">
                📞 Để lại số điện thoại
              </h3>
              <p className="mt-1 text-sm text-muted">
                Đại lý gọi lại tư vấn miễn phí, không làm phiền. Hoặc gọi/Zalo
                ngay Hotline/Zalo:{' '}
                <a
                  href={AGENT_INFO.phoneTel}
                  className="font-semibold text-primary underline"
                >
                  {AGENT_INFO.phoneDisplay}
                </a>
                . Đ/c: {AGENT_INFO.address}.
              </p>

              <div className="mt-4 space-y-3">
                <div>
                  <label className="lv-label">Họ tên *</label>
                  <input
                    className="lv-field"
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                    placeholder="Họ tên của bạn"
                  />
                </div>
                <div>
                  <label className="lv-label">Số điện thoại *</label>
                  <input
                    className="lv-field"
                    value={cPhone}
                    onChange={(e) => setCPhone(e.target.value)}
                    placeholder="09xx xxx xxx"
                    inputMode="tel"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="lv-btn-dark mt-4 w-full"
                disabled={cBusy}
              >
                {cBusy ? 'Đang gửi...' : 'Gửi số điện thoại'}
              </button>

              {cMsg && (
                <p className="mt-2.5 text-sm font-medium text-primary">
                  {cMsg}
                </p>
              )}
            </form>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-5 text-xs text-blue-200">
            <span>
              © {new Date().getFullYear()} {displayBrand} • Mức phí tham khảo
              theo quy định 2026.
            </span>
            <span>Trang chủ • BHXH • BHYT • MIC • Vé máy bay</span>
          </div>
        </div>
      </footer>

      {/* QUOTE MODAL */}
      {quoteProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-primary-dark/70 p-4 backdrop-blur-[2px]"
          onClick={() => setQuoteProduct(null)}
        >
          <div
            className="lv-card relative w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Đóng hộp thoại"
              onClick={() => setQuoteProduct(null)}
              className="absolute right-4 top-4 cursor-pointer rounded-lg p-1.5 text-muted transition hover:bg-surface hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="pr-8 text-lg font-extrabold text-ink">
              Nhận báo giá: {quoteProduct}
            </h3>
            <p className="mt-1 text-sm text-muted">
              Để lại thông tin, đại lý gửi báo giá chính xác theo nhu cầu.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="lv-label">Họ tên *</label>
                <input
                  className="lv-field"
                  value={qName}
                  onChange={(e) => setQName(e.target.value)}
                  placeholder="Họ tên"
                />
              </div>
              <div>
                <label className="lv-label">Số điện thoại *</label>
                <input
                  className="lv-field"
                  value={qPhone}
                  onChange={(e) => setQPhone(e.target.value)}
                  placeholder="09xx xxx xxx"
                  inputMode="tel"
                />
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                className="lv-btn-dark flex-1"
                disabled={qBusy}
                onClick={() => {
                  if (!qName.trim() || !isValidVNPhone(qPhone)) {
                    setQMsg(
                      'Vui lòng nhập họ tên và SĐT 9–10 số bắt đầu bằng 0.'
                    );
                    return;
                  }
                  saveLead(
                    'quote_requests',
                    {
                      product: quoteProduct,
                      name: qName.trim(),
                      phone: qPhone.trim(),
                    },
                    setQMsg,
                    setQBusy
                  );
                }}
              >
                {qBusy ? 'Đang gửi...' : 'Gửi yêu cầu báo giá'}
              </button>
              <button
                type="button"
                className="lv-btn-dark bg-slate-200 text-ink hover:bg-slate-300"
                onClick={() => setQuoteProduct(null)}
              >
                Đóng
              </button>
            </div>

            {qMsg && (
              <p className="mt-3 text-sm font-medium text-primary">{qMsg}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
