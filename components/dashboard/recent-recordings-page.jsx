"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { statusTone, tokenTone, formatRecorded } from "@/lib/booking-ui";

function formatINR(num) {
  const val = parseFloat(num) || 0;
  return "₹" + val.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function RecentRecordingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const meRes = await fetch("/api/auth/me");
        const me = await meRes.json();
        if (!active) return;
        if (!me.authenticated) {
          router.replace("/login");
          return;
        }
        const res = await fetch("/api/bookings");
        if (res.ok) {
          const data = await res.json();
          if (active) setBookings(data.bookings || []);
        }
      } catch (error) {
        console.error("[v0] Failed to load recordings", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [router]);

  const sorted = [...bookings].sort(
    (a, b) => new Date(b.createdAt || b.bookingDate || 0) - new Date(a.createdAt || a.bookingDate || 0)
  );
  const query = search.trim().toLowerCase();
  const visible = query
    ? sorted.filter((b) =>
        [b.customId, b.phone, b.bookingDetails, b.notes, b.bookingStatus, b.tokenStatus]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query))
      )
    : sorted;

  if (loading) {
    return (
      <div className="boot">
        <div>
          <div className="boot-spin"></div>
          Loading recordings...
        </div>
      </div>
    );
  }

  return (
    <main className="page recordings-page">
      <header className="card recordings-head">
        <div>
          <Link href="/dashboard" className="btn sm">
            <i className="fa-solid fa-arrow-left" aria-hidden="true"></i> Back to dashboard
          </Link>
          <h1>Recent recordings</h1>
          <p>Every booking entry in your ledger, ordered by when it was recorded.</p>
        </div>
        <span className="pill info">
          <i className="fa-solid fa-list" aria-hidden="true"></i>
          {visible.length} of {sorted.length} record{sorted.length === 1 ? "" : "s"}
        </span>
      </header>

      <section className="card toolbar" aria-label="Search recordings">
        <div className="search">
          <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          <label htmlFor="recordingsSearch" className="sr-only">Search recordings</label>
          <input
            id="recordingsSearch"
            className="in"
            type="search"
            placeholder="Search by phone, ref #, details or status"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        {search && (
          <button type="button" className="btn sm" onClick={() => setSearch("")}>
            <i className="fa-solid fa-filter-circle-xmark" aria-hidden="true"></i> Clear
          </button>
        )}
      </section>

      <section className="card table-card" aria-label="Recorded bookings">
        {visible.length === 0 ? (
          <div className="empty">
            <i className="fa-solid fa-clipboard-user" aria-hidden="true"></i>
            <h3>{sorted.length === 0 ? "No recordings yet" : "No matching recordings"}</h3>
            <p>{sorted.length === 0 ? "New bookings you save will appear here." : "Try a different search term."}</p>
          </div>
        ) : (
          <div className="tw">
            <table>
              <thead>
                <tr>
                  <th scope="col">Recorded</th>
                  <th scope="col">Ref / Phone</th>
                  <th scope="col">Booking details</th>
                  <th scope="col">Token</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((b, index) => (
                  <tr key={b.id || `${b.phone}-${index}`} id={`rec-${b.id || index}`}>
                    <td className="nowrap">
                      <strong>{formatRecorded(b.createdAt)}</strong>
                    </td>
                    <td>
                      {b.customId && <span className="pill">{b.customId}</span>}
                      <div className="nowrap" style={{ fontWeight: 600, marginTop: 4 }}>
                        <i className="fa-solid fa-phone" aria-hidden="true" style={{ marginRight: 6, color: "var(--ok)" }}></i>
                        {b.phone}
                      </div>
                    </td>
                    <td>
                      <strong>{b.bookingDate || "Date not set"}</strong>
                      <div className="sub">{b.bookingDetails}</div>
                    </td>
                    <td>
                      <span className={`pill ${tokenTone(b.tokenStatus)}`}>
                        {b.tokenStatus === "Token Paid" ? `Token Paid (${formatINR(b.tokenAmount)})` : (b.tokenStatus || "Token status unknown")}
                      </span>
                    </td>
                    <td>
                      <span className={`pill ${statusTone(b.bookingStatus)}`}>{b.bookingStatus || "Pending"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
