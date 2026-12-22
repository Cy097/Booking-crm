import Link from "next/link";
import { DishArt } from "@/components/dashboard/charts";
import { statusTone, formatRecorded } from "@/lib/booking-ui";

export default function RecentRecordings({ bookings = [], limit = 6 }) {
  const recent = [...bookings]
    .sort((a, b) => new Date(b.createdAt || b.bookingDate || 0) - new Date(a.createdAt || a.bookingDate || 0))
    .slice(0, limit);

  return (
    <section id="recent-recordings" className="card recent-card" aria-labelledby="recent-title">
      <div className="card-head">
        <div>
          <h2 id="recent-title">Recent recordings</h2>
          <p>The latest booking entries saved, newest first</p>
        </div>
        <Link className="btn sm" href="/dashboard/recent">
          View <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </Link>
      </div>

      {recent.length === 0 ? (
        <p className="muted">No bookings recorded yet. Create your first booking to see it here.</p>
      ) : (
        <div className="recent-grid">
          {recent.map((booking, index) => (
            <Link
              key={booking.id || `${booking.phone}-${index}`}
              href={`/dashboard/recent#rec-${booking.id || index}`}
              className="recent-item"
            >
              <span className="ph" aria-hidden="true">
                <DishArt variant={["bowl", "skew", "cake"][index % 3]} />
              </span>
              <span className="recent-main">
                <strong>{booking.customId || booking.phone || "Booking"}</strong>
                <span className="sub">{booking.bookingDetails || "No details"}</span>
                <span className="recent-meta">
                  <i className="fa-regular fa-clock" aria-hidden="true"></i>
                  {formatRecorded(booking.createdAt)}
                </span>
              </span>
              <span className={`pill ${statusTone(booking.bookingStatus)}`}>
                {booking.bookingStatus || "Pending"}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
