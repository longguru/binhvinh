import { NextResponse } from "next/server";

type RecordItem = {
  id: string;
  value: Record<string, unknown>;
  created_at: string;
};

// Lưu tạm trên server memory (có thể thay thế bằng database thực tế)
const store: Record<string, RecordItem[]> = {
  consultations: [],
  quote_requests: [],
  flight_bookings: [],
  callbacks: [],
  site_settings: [],
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, args } = body || {};
    const collection = String(args?.collection || "");

    if (!collection || !(collection in store)) {
      return NextResponse.json(
        { error: "Collection không hợp lệ." },
        { status: 400 }
      );
    }

    if (action === "records.list") {
      const limit = Number(args?.limit || 100);
      const records = store[collection].slice(0, limit);
      return NextResponse.json({ data: { records } });
    }

    if (action === "records.create") {
      const id =
        String(args?.idempotency_key || "") ||
        `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const existing = store[collection].find((item) => item.id === id);
      if (existing) {
        return NextResponse.json({ data: existing });
      }
      const created: RecordItem = {
        id,
        value: args?.value || {},
        created_at: new Date().toISOString(),
      };
      store[collection].unshift(created);
      return NextResponse.json({ data: created });
    }

    if (action === "records.replace") {
      const id = String(args?.id || "");
      const idx = store[collection].findIndex((item) => item.id === id);
      if (idx === -1) {
        return NextResponse.json(
          { error: "Không tìm thấy bản ghi." },
          { status: 404 }
        );
      }
      store[collection][idx] = {
        ...store[collection][idx],
        value: args?.value || {},
      };
      return NextResponse.json({ data: store[collection][idx] });
    }

    return NextResponse.json(
      { error: "Action không được hỗ trợ." },
      { status: 400 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Lỗi máy chủ nội bộ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}