import "server-only";
import { prisma } from "@/lib/db";

const TEN_DAYS_MS = 10 * 24 * 60 * 60 * 1000;

/**
 * Delete old bookings so the records don't pile up:
 *   - any appointment whose time is more than 10 days in the past, and
 *   - any cancelled/declined request more than 10 days after it was acted on.
 *
 * Runs opportunistically (e.g. on an admin dashboard load). Never throws — a
 * cleanup problem must not break the page.
 */
export async function purgeOldBookings(): Promise<number> {
  const cutoff = new Date(Date.now() - TEN_DAYS_MS);
  try {
    const { count } = await prisma.booking.deleteMany({
      where: {
        OR: [
          // Past appointments 10+ days ago (any status).
          { startTime: { lt: cutoff } },
          // Cancelled/declined 10+ days after the status was changed.
          {
            status: { in: ["CANCELLED", "DECLINED"] },
            updatedAt: { lt: cutoff },
          },
        ],
      },
    });
    return count;
  } catch (err) {
    console.error("[cleanup] failed to purge old bookings:", err);
    return 0;
  }
}
