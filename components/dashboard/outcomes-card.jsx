export default function OutcomesCard({ bookings = [] }) {
  const total = bookings.length;
  const confirmed = bookings.filter((b) => b.bookingStatus === "Confirmed").length;
  const cancelled = bookings.filter((b) => b.bookingStatus === "Cancelled").length;
  const other = Math.max(0, total - confirmed - cancelled);
  const share = (count) => (total ? Math.round((count / total) * 100) : 0);

  return (
    <section className="card outcomes" aria-labelledby="outcomes-title">
      <div className="card-head">
        <div>
          <h2 id="outcomes-title">Confirmed vs cancelled</h2>
          <p>Final outcome of every booking record in this view</p>
        </div>
        <span className="pill">{total} record{total === 1 ? "" : "s"}</span>
      </div>

      <div className="outcome-grid">
        <div className="outcome-tile ok">
          <span className="outcome-label">
            <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
            Confirmed
          </span>
          <b>{confirmed}</b>
          <span className="sub">{share(confirmed)}% of all records</span>
        </div>

        <div className="outcome-tile bad">
          <span className="outcome-label">
            <i className="fa-solid fa-circle-xmark" aria-hidden="true"></i>
            Cancelled
          </span>
          <b>{cancelled}</b>
          <span className="sub">{share(cancelled)}% of all records</span>
        </div>
      </div>

      <div
        className="outcome-bar"
        role="img"
        aria-label={`${confirmed} confirmed, ${cancelled} cancelled, ${other} other records`}
      >
        <span style={{ width: `${share(confirmed)}%`, background: "var(--ok)" }} />
        <span style={{ width: `${share(cancelled)}%`, background: "var(--bad)" }} />
        <span style={{ width: `${share(other)}%`, background: "var(--surface-3)" }} />
      </div>
      <p className="outcome-note">
        <i className="fa-solid fa-circle-info" aria-hidden="true"></i>
        {confirmed} confirmed &middot; {cancelled} cancelled &middot; {other} still pending, rescheduled or settled
      </p>
    </section>
  );
}
