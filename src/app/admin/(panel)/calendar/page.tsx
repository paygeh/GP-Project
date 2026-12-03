import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatTime } from "@/lib/format";

export const metadata = { title: "Calendar · Admin" };

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

type BookingWithService = Awaited<
  ReturnType<typeof prisma.booking.findMany>
>[number] & { service: { name: string } };

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const { month } = await searchParams;
  const now = new Date();
  let year = now.getFullYear();
  let m = now.getMonth();
  if (month && /^\d{4}-\d{2}$/.test(month)) {
    const [y, mm] = month.split("-").map(Number);
    year = y;
    m = mm - 1;
  }

  const monthStart = new Date(year, m, 1);
  const monthEnd = new Date(year, m + 1, 1);

  const bookings = (await prisma.booking.findMany({
    where: {
      status: { in: ["PENDING", "CONFIRMED"] },
      startTime: { gte: monthStart, lt: monthEnd },
    },
    include: { service: true },
    orderBy: { startTime: "asc" },
  })) as BookingWithService[];

  const byDay = new Map<number, BookingWithService[]>();
  for (const b of bookings) {
    const day = b.startTime.getDate();
    const arr = byDay.get(day);
    if (arr) arr.push(b);
    else byDay.set(day, [b]);
  }

  const firstWeekday = monthStart.getDay();
  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const label = monthStart.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const prevKey = monthKey(new Date(year, m - 1, 1));
  const nextKey = monthKey(new Date(year, m + 1, 1));
  const isThisMonth = year === now.getFullYear() && m === now.getMonth();
  const todayNum = isThisMonth ? now.getDate() : -1;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl text-ink">Calendar</h1>
        <div className="flex items-center gap-2">
          <Link
            href={`/admin/calendar?month=${prevKey}`}
            className="rounded-full border border-border px-3 py-1.5 text-sm text-muted transition hover:border-brand hover:text-brand"
          >
            ←
          </Link>
          <span className="min-w-40 text-center font-display text-lg text-ink">
            {label}
          </span>
          <Link
            href={`/admin/calendar?month=${nextKey}`}
            className="rounded-full border border-border px-3 py-1.5 text-sm text-muted transition hover:border-brand hover:text-brand"
          >
            →
          </Link>
          {!isThisMonth && (
            <Link
              href="/admin/calendar"
              className="rounded-full bg-brand px-4 py-1.5 text-sm font-medium text-white transition hover:bg-brand-700"
            >
              Today
            </Link>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center gap-5 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-green-500" /> Confirmed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-brand" /> Requested
        </span>
      </div>

      {/* Weekday header */}
      <div className="mt-5 grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day === null) return <div key={`b${i}`} />;
          const dayBookings = byDay.get(day) ?? [];
          const isToday = day === todayNum;
          return (
            <div
              key={day}
              className={`min-h-24 rounded-lg border p-1.5 ${
                isToday
                  ? "border-brand bg-lilac-soft"
                  : "border-border bg-card"
              }`}
            >
              <div
                className={`text-xs font-semibold ${
                  isToday ? "text-brand" : "text-muted"
                }`}
              >
                {day}
              </div>
              <div className="mt-1 space-y-1">
                {dayBookings.map((b) => (
                  <div
                    key={b.id}
                    title={`${formatTime(b.startTime)} — ${b.customerName} (${b.service.name})`}
                    className={`truncate rounded px-1 py-0.5 text-[10px] leading-tight ${
                      b.status === "CONFIRMED"
                        ? "bg-green-100 text-green-700"
                        : "bg-brand/15 text-brand"
                    }`}
                  >
                    <span className="font-medium">{formatTime(b.startTime)}</span>{" "}
                    {b.customerName.split(" ")[0]}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-sm text-muted">
        Showing requested and confirmed appointments.{" "}
        <Link href="/admin/appointments" className="text-brand hover:underline">
          Manage appointments →
        </Link>
      </p>
    </div>
  );
}
