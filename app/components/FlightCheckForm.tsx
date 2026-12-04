'use client';

import React, { useState } from 'react';
import { Phone, MessageCircle, PlaneTakeoff } from 'lucide-react';
import {
  AGENT_INFO,
  CITIES,
  callApi,
  formatDateShort,
  formatSentAt,
  isValidVNPhone,
  maskPhone,
  uid,
} from '@/lib/constants';

export type FlightReq = {
  id: string;
  value: Record<string, any>;
  created_at?: string;
};

export function FlightCheckForm({
  instanceId,
  requests,
  onSaved,
}: {
  instanceId: string;
  requests: FlightReq[];
  onSaved: () => Promise<void>;
}) {
  const [fName, setFName] = useState('');
  const [fPhone, setFPhone] = useState('');
  const [fFrom, setFFrom] = useState('Hà Nội');
  const [fTo, setFTo] = useState('TP. Hồ Chí Minh');
  const [fDep, setFDep] = useState('');
  const [fRet, setFRet] = useState('');
  const [trip, setTrip] = useState<'oneway' | 'roundtrip'>('roundtrip');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  const totalPax = adults + children + infants;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    const name = fName.trim();

    if (!name) {
      setError('Vui lòng nhập họ tên.');
      return;
    }
    if (!isValidVNPhone(fPhone)) {
      setError('Vui lòng nhập SĐT / Zalo có 9–10 số, bắt đầu bằng 0.');
      return;
    }
    if (!fDep) {
      setError('Vui lòng chọn ngày đi.');
      return;
    }
    if (trip === 'roundtrip' && !fRet) {
      setError('Vui lòng chọn ngày về, hoặc chọn 1 chiều.');
      return;
    }

    setBusy(true);
    try {
      await callApi('records.create', {
        collection: 'flight_bookings',
        value: {
          type: 'Nhờ Bình Vinh check giá hộ',
          name,
          phone: fPhone.trim(),
          from: fFrom,
          to: fTo,
          route: `${fFrom} → ${fTo}`,
          date: fDep,
          departureDate: fDep,
          returnDate: trip === 'roundtrip' ? fRet : '',
          tripType: trip,
          adults,
          children,
          infants,
          totalPassengers: totalPax,
          notes: notes.trim(),
        },
        idempotency_key: `flight_bookings-${uid()}`,
      });
      setSuccess(true);
      setFName('');
      setFPhone('');
      setFFrom('Hà Nội');
      setFTo('TP. Hồ Chí Minh');
      setFDep('');
      setFRet('');
      setTrip('roundtrip');
      setAdults(2);
      setChildren(0);
      setInfants(0);
      setNotes('');
      await onSaved();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Vui lòng thử lại.';
      setError(`Chưa gửi được: ${msg}`);
    }
    setBusy(false);
  };

  return (
    <div className="space-y-5">
      <form className="lv-card p-5 sm:p-6" onSubmit={submit}>
        <div className="mb-4">
          <h3 className="text-xl font-extrabold text-ink">
            Nhờ Bình Vinh check giá hộ
          </h3>
          <p className="mt-1 text-sm text-muted">
            Để lại thông tin — Bình Vinh báo giá lại cho bạn.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="lv-label" htmlFor={`${instanceId}-name`}>
              Họ tên *
            </label>
            <input
              id={`${instanceId}-name`}
              className="lv-field"
              value={fName}
              onChange={(e) => setFName(e.target.value)}
              placeholder="Họ tên của bạn"
            />
          </div>

          <div>
            <label className="lv-label" htmlFor={`${instanceId}-phone`}>
              SĐT / Zalo *
            </label>
            <input
              id={`${instanceId}-phone`}
              className="lv-field"
              value={fPhone}
              onChange={(e) => setFPhone(e.target.value)}
              placeholder="Ví dụ: 0983 723 885"
              inputMode="tel"
            />
          </div>

          <div>
            <label className="lv-label" htmlFor={`${instanceId}-from`}>
              Điểm đi
            </label>
            <select
              id={`${instanceId}-from`}
              className="lv-field"
              value={fFrom}
              onChange={(e) => setFFrom(e.target.value)}
            >
              {CITIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="lv-label" htmlFor={`${instanceId}-to`}>
              Điểm đến
            </label>
            <select
              id={`${instanceId}-to`}
              className="lv-field"
              value={fTo}
              onChange={(e) => setFTo(e.target.value)}
            >
              {CITIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <span className="lv-label">Hành trình *</span>
            <div className="flex h-[46px] items-center gap-5 rounded-xl border border-line bg-surface/60 px-3.5">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold">
                <input
                  type="radio"
                  name={`${instanceId}-trip`}
                  className="h-4 w-4 accent-primary"
                  checked={trip === 'oneway'}
                  onChange={() => {
                    setTrip('oneway');
                    setFRet('');
                  }}
                />
                1 chiều
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold">
                <input
                  type="radio"
                  name={`${instanceId}-trip`}
                  className="h-4 w-4 accent-primary"
                  checked={trip === 'roundtrip'}
                  onChange={() => setTrip('roundtrip')}
                />
                Khứ hồi
              </label>
            </div>
          </div>

          <div>
            <label className="lv-label" htmlFor={`${instanceId}-dep`}>
              Ngày đi *
            </label>
            <input
              id={`${instanceId}-dep`}
              className="lv-field"
              type="date"
              value={fDep}
              onChange={(e) => setFDep(e.target.value)}
            />
          </div>

          <div>
            <label className="lv-label" htmlFor={`${instanceId}-ret`}>
              Ngày về {trip === 'oneway' ? '(1 chiều)' : ''}
            </label>
            <input
              id={`${instanceId}-ret`}
              className="lv-field"
              type="date"
              value={fRet}
              onChange={(e) => setFRet(e.target.value)}
              disabled={trip === 'oneway'}
            />
          </div>

          <div>
            <label className="lv-label" htmlFor={`${instanceId}-adults`}>
              Số người lớn
            </label>
            <select
              id={`${instanceId}-adults`}
              className="lv-field"
              value={adults}
              onChange={(e) => setAdults(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <option key={n} value={n}>
                  {n} người lớn
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="lv-label" htmlFor={`${instanceId}-children`}>
              Trẻ em
            </label>
            <select
              id={`${instanceId}-children`}
              className="lv-field"
              value={children}
              onChange={(e) => setChildren(Number(e.target.value))}
            >
              {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} trẻ em
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="lv-label" htmlFor={`${instanceId}-infants`}>
              Em bé
            </label>
            <select
              id={`${instanceId}-infants`}
              className="lv-field"
              value={infants}
              onChange={(e) => setInfants(Number(e.target.value))}
            >
              {[0, 1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n} em bé
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-2">
            <label className="lv-label" htmlFor={`${instanceId}-notes`}>
              Ghi chú thêm
            </label>
            <textarea
              id={`${instanceId}-notes`}
              className="lv-field min-h-[46px] resize-y"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Giờ bay mong muốn, hãng yêu thích..."
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-surface px-3.5 py-2.5 text-sm font-medium text-ink">
          <PlaneTakeoff className="h-4 w-4 shrink-0 text-primary" />
          <span>
            {fFrom} → {fTo} • {trip === 'oneway' ? '1 chiều' : 'Khứ hồi'} • Đi{' '}
            {fDep ? formatDateShort(fDep) : 'chưa chọn'}
            {trip === 'roundtrip' && fRet
              ? ` • Về ${formatDateShort(fRet)}`
              : ''}{' '}
            • <strong>{totalPax} khách</strong> ({adults} người lớn, {children}{' '}
            trẻ em, {infants} em bé)
          </span>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm font-bold text-danger"
          >
            {error}
          </p>
        )}

        {success && (
          <div
            role="status"
            className="mt-4 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950"
          >
            <p className="text-base font-extrabold">
              Đã nhận yêu cầu! Đại lý Bình Vinh sẽ báo giá và gọi/Zalo lại cho
              bạn.
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <a
                href={AGENT_INFO.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="lv-btn-dark bg-[#0068ff] hover:bg-[#0057d6]"
              >
                <MessageCircle className="h-4 w-4" />
                Chat Zalo ngay
              </a>
              <a href={AGENT_INFO.phoneTel} className="lv-btn-dark">
                <Phone className="h-4 w-4" />
                Gọi {AGENT_INFO.phoneDisplay}
              </a>
            </div>
          </div>
        )}

        <button
          type="submit"
          className="lv-btn-primary mt-5 w-full py-3.5 text-base"
          disabled={busy}
        >
          {busy ? 'Đang gửi...' : 'Gửi yêu cầu - Bình Vinh check giá hộ'}
        </button>
      </form>

      <div>
        <h3 className="mb-2.5 text-lg font-extrabold text-ink">
          Yêu cầu đã gửi
        </h3>
        {requests.length === 0 ? (
          <p className="lv-card p-4 text-sm text-muted">Chưa có yêu cầu nào.</p>
        ) : (
          <div className="grid gap-2.5">
            {requests.map((r) => {
              const v = r.value || {};
              const from = v.from || '';
              const to = v.to || '';
              const route = v.route || (from || to ? `${from} → ${to}` : '—');
              const date = v.departureDate || v.date || '';
              const pax =
                v.totalPassengers ??
                (v.adults || 0) + (v.children || 0) + (v.infants || 0);
              return (
                <article
                  key={r.id}
                  className="lv-card flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="min-w-0">
                    <strong className="block break-words text-sm font-extrabold text-ink">
                      {v.name || '—'}
                    </strong>
                    <div className="mt-0.5 break-words text-xs text-muted sm:text-sm">
                      {route} • Ngày đi {formatDateShort(date)}
                      {v.returnDate
                        ? ` • Về ${formatDateShort(v.returnDate)}`
                        : ''}{' '}
                      • {pax} khách
                    </div>
                  </div>
                  <div className="text-right text-xs sm:text-sm">
                    <div className="font-bold text-primary">
                      {maskPhone(v.phone || '')}
                    </div>
                    <div className="text-muted">
                      {formatSentAt(r.created_at)}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
