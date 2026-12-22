export function statusTone(status) {
  if (status === "Confirmed" || status === "Settled") return "ok";
  if (status === "Pending") return "warn";
  if (status === "Not Confirmed" || status === "Cancelled") return "bad";
  if (status === "Rescheduled") return "info";
  return "";
}

export function tokenTone(status) {
  if (status === "Token Paid") return "ok";
  if (status === "Token Not Paid") return "bad";
  if (status === "Token Not Taken") return "warn";
  if (status === "Settled") return "info";
  return "";
}

export function formatRecorded(value) {
  if (!value) return "Not recorded";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not recorded";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}
