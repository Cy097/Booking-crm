'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

function formatINR(num) {
  const val = parseFloat(num) || 0;
  return "₹" + val.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function getDiscountDisplay(discountType) {
  if (!discountType || discountType === "None") return "No Discount";
  const presets = ["50", "60", "75", "85", "100", "115", "125", "150", "175", "200"];
  if (presets.includes(discountType)) return `₹${discountType} Off`;
  return discountType;
}

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCloudConnected, setIsCloudConnected] = useState(false);
  
  // Admin Mode Toggle
  const [adminMode, setAdminMode] = useState(false);

  // Filters & Search
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("ALL");
  const [discountTypeFilter, setDiscountTypeFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("dateDesc");
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [selectedMonth, setSelectedMonth] = useState("ALL");
  const [currentTime, setCurrentTime] = useState(() => new Date());

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showAccountManagement, setShowAccountManagement] = useState(false);
  const [managedUsers, setManagedUsers] = useState([]);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);
  
  // Form State
  const [customId, setCustomId] = useState("");
  const [phone, setPhone] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingDetails, setBookingDetails] = useState("");
  const [discountType, setDiscountType] = useState("None");
  const [tokenStatus, setTokenStatus] = useState("Token Paid");
  const [tokenAmount, setTokenAmount] = useState("");
  const [bookingStatus, setBookingStatus] = useState("Confirmed");
  const [notes, setNotes] = useState("");
  const [bookingType, setBookingType] = useState("confirmed");
  const [callbackDate, setCallbackDate] = useState("");
  const [callbackTime, setCallbackTime] = useState("");
  const [callbackReminder, setCallbackReminder] = useState(false);
  
  // Toasts
  const [toast, setToast] = useState(null);

  const showNotification = (msg, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (!data.authenticated) {
          router.replace('/login');
        } else {
          setUser(data.user);
          if (data.user.role === 'admin') {
            setAdminMode(true);
          }
          fetchBookings(data.user.role === 'admin');
        }
      })
      .catch(() => router.replace('/login'));
  }, [router]);

  const fetchBookings = async (isAdmin = adminMode) => {
    try {
      const url = isAdmin ? '/api/bookings?admin=true' : '/api/bookings';
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
        setIsCloudConnected(Boolean(data.isCloudConnected));
      }
    } catch (e) {
      console.error('Failed to fetch bookings', e);
    } finally {
      setLoading(false);
    }
  };

  const toggleAdminView = () => {
    const nextAdmin = !adminMode;
    setAdminMode(nextAdmin);
    fetchBookings(nextAdmin);
    showNotification(nextAdmin ? "👑 Admin View Activated: Showing ALL users' bookings" : "👤 Personal View Activated", "info");
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
  };

  const openAccountManagement = async () => {
    const response = await fetch('/api/admin/users');
    if (!response.ok) return showNotification('Admin access required.', 'danger');
    const data = await response.json();
    setManagedUsers(data.users || []);
    setShowAccountManagement(true);
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) return showNotification('New passwords do not match.', 'danger');
    setChangingPassword(true);
    try {
      const response = await fetch('/api/auth/change-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentPassword, newPassword }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to change password.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showNotification('Password changed successfully.', 'success');
    } catch (error) {
      showNotification(error.message, 'danger');
    } finally {
      setChangingPassword(false);
    }
  };

  const openAddModal = () => {
    setEditingBooking(null);
    setCustomId("");
    setPhone("");
    setBookingDate(new Date().toISOString().split("T")[0]);
    setBookingDetails("");
    setDiscountType("None");
    setTokenStatus("Token Paid");
    setTokenAmount("");
    setBookingStatus("Confirmed");
    setBookingType("confirmed");
    setCallbackDate("");
    setCallbackTime("");
    setCallbackReminder(false);
    setNotes("");
    setShowModal(true);
  };

  const openEditModal = (b) => {
    setEditingBooking(b);
    setCustomId(b.customId || "");
    setPhone(b.phone || "");
    setBookingDate(b.bookingDate || "");
    setBookingDetails(b.bookingDetails || "");
    setDiscountType(b.discountType || "None");
    setTokenStatus(b.tokenStatus || "Token Paid");
    setTokenAmount(b.tokenAmount || "");
    setBookingStatus(b.bookingStatus || "Confirmed");
    setBookingType(b.bookingType || "confirmed");
    setCallbackDate(b.callbackDate || "");
    setCallbackTime(b.callbackTime || "");
    setCallbackReminder(Boolean(b.callbackReminder));
    setNotes(b.notes || "");
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!phone || !bookingDate || !bookingDetails) {
      showNotification("Phone number, date, and details are required.", "danger");
      return;
    }

    const payload = {
      customId,
      phone,
      bookingDate,
      bookingDetails,
      discountType,
      tokenStatus,
      tokenAmount: parseFloat(tokenAmount) || 0,
      bookingStatus,
      bookingType,
      callbackDate,
      callbackTime,
      callbackReminder,
      notes,
      isAdmin: adminMode
    };

    try {
      if (editingBooking) {
        const res = await fetch(`/api/bookings/${editingBooking.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          showNotification("Booking record updated successfully.", "success");
          fetchBookings();
        }
      } else {
        const res = await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          showNotification("Saved new booking record!", "success");
          fetchBookings();
        }
      }
      setShowModal(false);
    } catch (err) {
      showNotification(err.message, "danger");
    }
  };

  const toggleTokenStatus = async (b) => {
    const tokenStatuses = ["Token Paid", "Token Not Paid", "Token Not Taken", "Settled"];
  const nextStatus = tokenStatuses[(tokenStatuses.indexOf(b.tokenStatus) + 1) % tokenStatuses.length];
    const nextAmt = nextStatus === "Token Paid" ? (b.tokenAmount > 0 ? b.tokenAmount : 500) : b.tokenAmount || 0;
    try {
      const res = await fetch(`/api/bookings/${b.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokenStatus: nextStatus, tokenAmount: nextAmt, isAdmin: adminMode })
      });
      if (res.ok) {
        showNotification(`Updated token status to ${nextStatus}`, "info");
        fetchBookings();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const cycleBookingStatus = async (b) => {
    const statuses = ["Confirmed", "Pending", "Not Confirmed", "Cancelled", "Rescheduled", "Settled"];
    const nextStatus = statuses[(statuses.indexOf(b.bookingStatus) + 1) % statuses.length];
    try {
      const res = await fetch(`/api/bookings/${b.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingStatus: nextStatus, isAdmin: adminMode })
      });
      if (res.ok) {
        showNotification(`Booking status changed to ${nextStatus}`, "info");
        fetchBookings();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (b) => {
    if (confirm(`Delete booking record (${b.phone})?`)) {
      try {
        const res = await fetch(`/api/bookings/${b.id}`, { method: 'DELETE' });
        if (res.ok) {
          showNotification("Deleted booking record.", "danger");
          fetchBookings();
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const exportToExcel = () => {
    if (typeof window === 'undefined' || !window.XLSX) {
      alert("SheetJS engine loading... Please click again.");
      return;
    }

    const filtered = getFilteredBookings();
    const exportBookings = filtered.filter((b) => b.bookingType !== "potential");
    if (exportBookings.length === 0) {
      showNotification("No confirmed bookings available to export.", "danger");
      return;
    }

    let totalTokenAmt = 0;
    const rows = exportBookings.map((b, idx) => {
      totalTokenAmt += (b.tokenStatus === "Token Paid" ? (parseFloat(b.tokenAmount) || 0) : 0);
      return {
        "S.No": idx + 1,
        "Booking ID": b.customId || "N/A",
        "Phone Number": b.phone,
        "Booking Date": b.bookingDate,
        "Booking Details": b.bookingDetails,
        "Discount Applied": getDiscountDisplay(b.discountType),
        "Token Status": b.tokenStatus,
        "Token Paid Amount (₹)": (parseFloat(b.tokenAmount) || 0).toFixed(2),
        "Booking Status": b.bookingStatus,
        "User Creator": b.creatorEmail || user?.email || "Me",
        "Notes": b.notes || ""
      };
    });

    rows.push({});
    rows.push({
      "S.No": "TOTALS",
      "Booking ID": `Count: ${exportBookings.length}`,
      "Phone Number": "",
      "Booking Date": "",
      "Booking Details": adminMode ? "ADMIN MASTER SYSTEM SUMMARY" : "MY LEDGER SUMMARY",
      "Discount Applied": "",
      "Token Status": "TOTAL TOKENS",
      "Token Paid Amount (₹)": totalTokenAmt.toFixed(2),
      "Booking Status": "",
      "User Creator": adminMode ? "ALL USERS DATA" : user?.email,
      "Notes": `Exported on ${new Date().toLocaleDateString('en-IN')}`
    });

    const worksheet = window.XLSX.utils.json_to_sheet(rows);
    const workbook = window.XLSX.utils.book_new();
    const range = window.XLSX.utils.decode_range(worksheet['!ref']);
    worksheet['!cols'] = Object.keys(rows[0]).map((key) => ({ wch: Math.min(32, Math.max(14, key.length + 4)) }));
    for (let col = range.s.c; col <= range.e.c; col += 1) {
      const cell = worksheet[window.XLSX.utils.encode_cell({ r: 0, c: col })];
      if (cell) cell.s = { fill: { fgColor: { rgb: '1F4E78' } }, font: { bold: true, color: { rgb: 'FFFFFF' } }, alignment: { horizontal: 'center' } };
    }
    for (let row = 1; row <= range.e.r; row += 1) {
      for (let col = range.s.c; col <= range.e.c; col += 1) {
        const cell = worksheet[window.XLSX.utils.encode_cell({ r: row, c: col })];
        if (cell) cell.s = { fill: { fgColor: { rgb: row % 2 ? 'F3F6F8' : 'FFFFFF' } }, alignment: { vertical: 'center' } };
      }
    }
    window.XLSX.utils.book_append_sheet(workbook, worksheet, adminMode ? "Master All Users Ledger" : "My Bookings");
    const suffix = selectedMonth !== "ALL" ? selectedMonth : (selectedDate !== "ALL" ? selectedDate : new Date().toISOString().split("T")[0]);
    window.XLSX.writeFile(workbook, `${adminMode ? "Admin_All_Users" : "My_Personal"}_Bookings_${suffix}.xlsx`);
    showNotification(`Exported ${exportBookings.length} confirmed bookings to Excel`, "success");
  };

  const getFilteredBookings = () => {
    let result = [...bookings];

    if (activeTab === "POTENTIAL") {
      result = result.filter((b) => b.bookingType === "potential");
    } else if (selectedMonth !== "ALL") {
      result = result.filter((b) => b.bookingDate?.startsWith(selectedMonth));
    } else if (selectedDate !== "ALL") {
      result = result.filter((b) => b.bookingDate === selectedDate);
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(b =>
        (b.customId && b.customId.toLowerCase().includes(q)) ||
        (b.phone && b.phone.toLowerCase().includes(q)) ||
        (b.bookingDetails && b.bookingDetails.toLowerCase().includes(q)) ||
        (b.creatorEmail && b.creatorEmail.toLowerCase().includes(q)) ||
        (b.creatorName && b.creatorName.toLowerCase().includes(q))
      );
    }

    if (activeTab === "PAID") {
      result = result.filter(b => b.tokenStatus === "Token Paid");
    } else if (activeTab === "UNPAID") {
      result = result.filter(b => b.tokenStatus === "Token Not Paid");
    } else if (activeTab === "NOT_TAKEN") {
      result = result.filter(b => b.tokenStatus === "Token Not Taken");
    } else if (activeTab === "SETTLED") {
      result = result.filter(b => b.tokenStatus === "Settled");
    } else if (activeTab === "CONFIRMED") {
      result = result.filter(b => b.bookingStatus === "Confirmed");
    } else if (activeTab === "PENDING") {
      result = result.filter(b => b.bookingStatus === "Pending");
    } else if (activeTab === "GROUP") {
      result = result.filter(b => b.discountType && b.discountType.startsWith("Group offer"));
    }

    if (discountTypeFilter !== "ALL") {
      if (discountTypeFilter === "NUMERICAL") {
        const presets = ["50", "60", "75", "85", "100", "115", "125", "150", "175", "200"];
        result = result.filter(b => presets.includes(b.discountType));
  } else if (discountTypeFilter === "GROUP") {
  result = result.filter(b => b.discountType && b.discountType.startsWith("Group offer"));
  } else if (discountTypeFilter === "Big Buffet") {
  result = result.filter(b => b.discountType === "Big Buffet");
  } else {
        result = result.filter(b => b.discountType === discountTypeFilter);
      }
    }

    if (sortBy === "dateDesc") {
      result.sort((a, b) => new Date(b.bookingDate) - new Date(a.bookingDate));
    } else if (sortBy === "dateAsc") {
      result.sort((a, b) => new Date(a.bookingDate) - new Date(b.bookingDate));
    }

    return result;
  };

  const filteredBookings = getFilteredBookings();
  const todayKey = new Date().toISOString().split("T")[0];
  const callbackBookings = bookings
    .filter((b) => b.bookingType === "potential" && b.callbackReminder)
    .sort((a, b) => `${a.callbackDate || "9999-12-31"}T${a.callbackTime || "23:59"}`.localeCompare(`${b.callbackDate || "9999-12-31"}T${b.callbackTime || "23:59"}`));
  const dateBookings = selectedMonth !== "ALL" ? bookings.filter((b) => b.bookingDate?.startsWith(selectedMonth)) : (selectedDate === "ALL" ? bookings : bookings.filter((b) => b.bookingDate === selectedDate));

  const tokenPaidCount = dateBookings.filter(b => b.tokenStatus === "Token Paid").length;
  const tokenUnpaidCount = dateBookings.filter(b => b.tokenStatus === "Token Not Paid").length;
  const tokenNotTakenCount = dateBookings.filter(b => b.tokenStatus === "Token Not Taken").length;
  const settledCount = dateBookings.filter(b => b.tokenStatus === "Settled").length;
  const tokenPaidAmt = dateBookings.reduce((sum, b) => sum + (b.tokenStatus === "Token Paid" ? (parseFloat(b.tokenAmount) || 0) : 0), 0);
  const confirmedCount = dateBookings.filter(b => b.bookingStatus === "Confirmed").length;
  const pendingCount = dateBookings.filter(b => b.bookingStatus === "Pending").length;
  const groupOfferCount = dateBookings.filter(b => b.discountType && b.discountType.startsWith("Group offer")).length;
  const bigBuffetCount = dateBookings.filter(b => b.discountType === "Big Buffet").length;

  const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const potentialCount = dateBookings.filter(b => b.bookingType === "potential").length;
  const statusBars = [
    { label: "Confirmed", value: confirmedCount, color: "var(--ok)" },
    { label: "Token paid", value: tokenPaidCount, color: "var(--blue)" },
    { label: "Token unpaid", value: tokenUnpaidCount, color: "var(--bad)" },
    { label: "Token not taken", value: tokenNotTakenCount, color: "var(--warn)" },
    { label: "Pending", value: pendingCount, color: "var(--warn)" },
    { label: "Potential", value: potentialCount, color: "var(--blue)" },
    { label: "Settled", value: settledCount, color: "var(--ok)" },
    { label: "Group offers", value: groupOfferCount, color: "var(--blue)" },
  ];
  const barMax = Math.max(1, ...statusBars.map((x) => x.value));
  const tokenTotal = tokenPaidCount + tokenUnpaidCount;
  const tokenPct = tokenTotal ? Math.round((tokenPaidCount / tokenTotal) * 100) : 0;
  const ringLen = 2 * Math.PI * 60;

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <p style={{ color: 'var(--dim)', fontFamily: 'Roboto, sans-serif' }}>
          <i className="fa-solid fa-circle-notch fa-spin" style={{ marginRight: '8px', color: 'var(--ok)' }}></i>
          Loading Master Booking Control Hub...
        </p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Main navigation">
        <div className="sidebar-brand">
          <i className={`fa-solid ${adminMode ? "fa-crown" : "fa-user-gear"} logo-icon`}></i>
          <div>
            <div className="sidebar-title">Booking Hub</div>
            <div className="sidebar-sub">{adminMode ? "Admin · All users" : "Personal hub"}</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-label">Workspace</div>
          <button className={`nav-item ${activeTab === "ALL" ? "on" : ""}`} onClick={() => { setActiveTab("ALL"); window.scrollTo({ top: 0, behavior: "smooth" }); }}><i className="fa-solid fa-table-columns"></i> Dashboard</button>
          <button className="nav-item" onClick={() => goTo("bookings-table")}><i className="fa-solid fa-calendar-check"></i> All bookings</button>
          <button className="nav-item" onClick={() => goTo("callback-tracker")}><i className="fa-solid fa-phone-volume"></i> Callbacks {callbackBookings.length > 0 && <span className="nav-count">{callbackBookings.length}</span>}</button>
          <button className="nav-item" onClick={() => { setActiveTab("PAID"); goTo("bookings-table"); }}><i className="fa-solid fa-coins"></i> Token ledger</button>
          <div className="nav-label">Account</div>
          {adminMode && user?.role === "admin" && (
            <button className="nav-item" onClick={openAccountManagement}><i className="fa-solid fa-users-gear"></i> Manage accounts</button>
          )}
          <button className="nav-item" onClick={toggleAdminView}><i className={`fa-solid ${adminMode ? "fa-user" : "fa-crown"}`}></i> {adminMode ? "Personal view" : "Admin view"}</button>
          {user && (
            <button className="nav-item" onClick={() => setShowAccountModal(true)}><i className="fa-solid fa-id-badge"></i> My account</button>
          )}
        </nav>
        <div className="sidebar-foot">
          <button className="nav-item" onClick={handleLogout}><i className="fa-solid fa-right-from-bracket"></i> Sign out</button>
        </div>
      </aside>

      <div className="shell-main">
        <header className="topbar">
          <div>
            <h1 className="page-title">Dashboard Overview</h1>
            <p className="page-sub">{getTimeGreeting()}, <strong>{user?.name || user?.email}</strong>. {adminMode ? "Super admin access: viewing all bookings across the system." : "Your personal booking and token dashboard."}</p>
          </div>
          <div className="topbar-actions">
            <span className="digital-clock" aria-live="off">{currentTime.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>
            <button onClick={exportToExcel} className="btn btn-excel"><i className="fa-solid fa-file-excel"></i> Export (.xlsx)</button>
            <button onClick={openAddModal} className="btn btn-primary"><i className="fa-solid fa-plus"></i> New booking</button>
            {user && <button className="user-chip" onClick={() => setShowAccountModal(true)} aria-label="Open account profile">{user.name ? user.name[0].toUpperCase() : "U"}</button>}
          </div>
        </header>
        <div className="crm-container">

      {/* Metrics Dashboard */}
      <section className="metrics-grid">
        <div className="metric-card card-gradient-1" onClick={() => setActiveTab("ALL")} style={{ cursor: 'pointer' }}>
          <div className="metric-header">
            <span className="metric-title">{adminMode ? "All System Bookings" : "My Total Bookings"}</span>
            <div className="metric-icon"><i className="fa-solid fa-folder-open"></i></div>
          </div>
          <div className="metric-body">
            <h2 className="metric-value">{bookings.length} <span className="unit">Bookings</span></h2>
            <div className="metric-subtext">{adminMode ? "Aggregate Across All Users" : "Personal Saved Ledger Records"}</div>
          </div>
        </div>

        <div className="metric-card card-gradient-2" onClick={() => setActiveTab("PAID")} style={{ cursor: 'pointer' }}>
          <div className="metric-header">
            <span className="metric-title">{adminMode ? "System Token Ledger" : "My Token Collected"}</span>
            <div className="metric-icon"><i className="fa-solid fa-coins"></i></div>
          </div>
          <div className="metric-body">
            <h2 className="metric-value">{formatINR(tokenPaidAmt)}</h2>
            <div className="metric-subtext">
              <span className="text-success"><i className="fa-solid fa-check"></i> {tokenPaidCount} Paid</span> &bull; <span className="text-danger">{tokenUnpaidCount} Unpaid</span>
            </div>
          </div>
        </div>

        <div className="metric-card card-gradient-3" onClick={() => setActiveTab("CONFIRMED")} style={{ cursor: 'pointer' }}>
          <div className="metric-header">
            <span className="metric-title">Confirmations</span>
            <div className="metric-icon"><i className="fa-solid fa-circle-check"></i></div>
          </div>
          <div className="metric-body">
            <h2 className="metric-value">{confirmedCount} <span className="unit">Confirmed</span></h2>
            <div className="metric-subtext">Pending Review: <strong>{pendingCount}</strong></div>
          </div>
        </div>

        <div className="metric-card card-gradient-4" onClick={() => setActiveTab("GROUP")} style={{ cursor: 'pointer' }}>
          <div className="metric-header">
            <span className="metric-title">Group Offers</span>
            <div className="metric-icon"><i className="fa-solid fa-users"></i></div>
          </div>
          <div className="metric-body">
            <h2 className="metric-value">{groupOfferCount}</h2>
            <div className="metric-subtext">Group Offers (4, 6, 8) Claimed</div>
          </div>
        </div>
      </section>

      {/* Insights */}
      <section className="insights-grid" aria-label="Insights">
        <div className="insight-card">
          <h2 className="insight-title">Bookings by status</h2>
          <div className="bar-list">
            {statusBars.map((x) => (
              <div className="bar-row" key={x.label}>
                <span className="bar-label">{x.label}</span>
                <div className="bar-track"><div className="bar-fill" style={{ width: `${(x.value / barMax) * 100}%`, background: x.color }}></div></div>
                <strong className="bar-value">{x.value}</strong>
              </div>
            ))}
          </div>
        </div>
        <div className="insight-card ring-card">
          <h2 className="insight-title">Token collection</h2>
          <div className="ring-wrap">
            <svg width="150" height="150" viewBox="0 0 150 150" role="img" aria-label={`${tokenPaidCount} of ${tokenTotal} tokens paid`}>
              <circle cx="75" cy="75" r="60" fill="none" stroke="var(--bad-bg)" strokeWidth="14" />
              <circle cx="75" cy="75" r="60" fill="none" stroke="var(--ok)" strokeWidth="14" strokeLinecap="round" strokeDasharray={`${(tokenPct / 100) * ringLen} ${ringLen}`} transform="rotate(-90 75 75)" />
            </svg>
            <div className="ring-center"><strong>{tokenPct}%</strong><span>paid</span></div>
          </div>
          <div className="text-muted">{tokenPaidCount} paid · {tokenUnpaidCount} unpaid of {tokenTotal} tokens</div>
        </div>
      </section>

      {/* Filter Pills */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--dim)', marginRight: '6px' }}>
          <i className="fa-solid fa-filter"></i> Quick Filter:
        </span>
        <button className={`tab ${activeTab === "ALL" ? "active" : ""}`} aria-pressed={activeTab === "ALL"} onClick={() => setActiveTab("ALL")}>
          All Bookings ({bookings.length})
        </button>
        <button className={`tab ${activeTab === "POTENTIAL" ? "active" : ""}`} aria-pressed={activeTab === "POTENTIAL"} onClick={() => setActiveTab("POTENTIAL")}>
          Potential / Callbacks ({bookings.filter(b => b.bookingType === "potential").length})
        </button>
        <button className={`tab ${activeTab === "PAID" ? "active" : ""}`} aria-pressed={activeTab === "PAID"} onClick={() => setActiveTab("PAID")}>
          <i className="fa-solid fa-circle-check" style={{ color: 'var(--ok)' }}></i> Token Paid ({tokenPaidCount})
        </button>
        <button className={`tab ${activeTab === "UNPAID" ? "active" : ""}`} aria-pressed={activeTab === "UNPAID"} onClick={() => setActiveTab("UNPAID")}>
          <i className="fa-solid fa-circle-xmark" style={{ color: 'var(--bad)' }}></i> Token Unpaid ({tokenUnpaidCount})
        </button>
        <button className={`tab ${activeTab === "NOT_TAKEN" ? "active" : ""}`} aria-pressed={activeTab === "NOT_TAKEN"} onClick={() => setActiveTab("NOT_TAKEN")}>
          Token Not Taken ({tokenNotTakenCount})
        </button>
        <button className={`tab ${activeTab === "SETTLED" ? "active" : ""}`} aria-pressed={activeTab === "SETTLED"} onClick={() => setActiveTab("SETTLED")}>
          Settled ({settledCount})
        </button>
        <button className={`tab ${activeTab === "CONFIRMED" ? "active" : ""}`} aria-pressed={activeTab === "CONFIRMED"} onClick={() => setActiveTab("CONFIRMED")}>
          Confirmed ({confirmedCount})
        </button>
        <button className={`tab ${activeTab === "PENDING" ? "active" : ""}`} aria-pressed={activeTab === "PENDING"} onClick={() => setActiveTab("PENDING")}>
          Pending ({pendingCount})
        </button>
        <button className={`tab ${activeTab === "GROUP" ? "active" : ""}`} aria-pressed={activeTab === "GROUP"} onClick={() => setActiveTab("GROUP")}>
          Group Offers ({groupOfferCount})
        </button>
      </div>

      {/* Search & Toolbar */}
      <section className="toolbar-card">
        <div className="search-box">
          <i className="fa-solid fa-magnifying-glass search-icon"></i>
          <input
            type="text"
            placeholder={adminMode ? "Search all users by Phone, Booking ID, Details, or User Email..." : "Search my bookings by Phone, Booking ID, or Details..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filters-group">
          <label htmlFor="bookingDateFilter" className="sr-only">Show bookings for date</label>
          <input id="bookingDateFilter" className="form-select" type="date" value={selectedDate === "ALL" ? "" : selectedDate} onChange={(e) => setSelectedDate(e.target.value || "ALL")} aria-label="Show bookings for date" />
          <button className={`btn btn-sm ${selectedDate === "ALL" ? "btn-primary" : "btn-secondary"}`} onClick={() => setSelectedDate("ALL")}>All Dates</button>
          <button className="btn btn-secondary btn-sm" onClick={() => { setSelectedDate(new Date().toISOString().split("T")[0]); setSelectedMonth("ALL"); }}>Today</button>
          <label htmlFor="bookingMonthFilter" className="sr-only">Show bookings for month</label>
          <input id="bookingMonthFilter" className="form-select" type="month" value={selectedMonth === "ALL" ? "" : selectedMonth} onChange={(e) => { setSelectedMonth(e.target.value || "ALL"); setSelectedDate("ALL"); }} aria-label="Show bookings for month" />
          <button className={`btn btn-sm ${selectedMonth === "ALL" ? "btn-secondary" : "btn-primary"}`} onClick={() => setSelectedMonth(new Date().toISOString().slice(0, 7))}>This Month</button>
          <span className="digital-clock" aria-live="polite">{currentTime.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
          <select className="form-select" value={discountTypeFilter} onChange={(e) => setDiscountTypeFilter(e.target.value)}>
            <option value="ALL">All Discounts</option>
            <option value="NUMERICAL">Presets (50 to 200)</option>
            <option value="GROUP">Group Offers (4, 6, 8)</option>
  <option value="Big Buffet">Big Buffet</option>
            <option value="50">50</option>
            <option value="60">60</option>
            <option value="75">75</option>
            <option value="85">85</option>
            <option value="100">100</option>
            <option value="115">115</option>
            <option value="125">125</option>
            <option value="150">150</option>
            <option value="175">175</option>
            <option value="200">200</option>
            <option value="Group offer for 4">Group offer for 4</option>
            <option value="Group offer for 6">Group offer for 6</option>
            <option value="Group offer for 8">Group offer for 8</option>
            <option value="None">No Discount (0)</option>
          </select>

          <button className="btn btn-secondary btn-sm" onClick={() => { setSearch(""); setActiveTab("ALL"); setDiscountTypeFilter("ALL"); setSelectedDate(new Date().toISOString().split("T")[0]); setSelectedMonth("ALL"); }}>
            <i className="fa-solid fa-filter-circle-xmark"></i> Clear Filters
          </button>
        </div>
      </section>

      {/* Callback tracker */}
      <section id="callback-tracker" className="callback-tracker" aria-labelledby="callback-tracker-title">
        <div className="callback-tracker-header">
          <div>
            <span className="section-kicker"><i className="fa-solid fa-phone-volume"></i> Follow-up queue</span>
            <h2 id="callback-tracker-title">Callback Tracker</h2>
            <p>Potential bookings marked for a follow-up call.</p>
          </div>
          <strong>{callbackBookings.length} reminder{callbackBookings.length === 1 ? "" : "s"}</strong>
        </div>
        {callbackBookings.length === 0 ? (
          <div className="callback-empty"><i className="fa-solid fa-circle-check"></i> No callback reminders are waiting.</div>
        ) : (
          <div className="callback-list">
            {callbackBookings.map((b) => {
              const callbackTimestamp = b.callbackDate ? new Date(`${b.callbackDate}T${b.callbackTime || "00:00"}`) : null;
              const isDue = callbackTimestamp && callbackTimestamp <= new Date();
              return (
                <article className={`callback-item ${isDue ? "callback-due" : ""}`} key={`callback-${b.id}`}>
                  <div className="callback-item-main">
                    <strong>{b.name || b.customerName || "Potential customer"}</strong>
                    <span>{b.phone || "No phone number"} · Booking {b.bookingDate || "date not set"}</span>
                    {b.notes && <small>{b.notes}</small>}
                  </div>
                  <div className="callback-item-meta">
                    <span><i className="fa-solid fa-calendar-day"></i> {isDue ? "Due now" : `Call on ${b.callbackDate || "soon"}${b.callbackTime ? ` at ${b.callbackTime}` : ""}`}</span>
                    <div className="callback-actions">
                      {b.phone && <a className="btn btn-secondary btn-sm" href={`tel:${b.phone}`}><i className="fa-solid fa-phone"></i> Call</a>}
                      <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(b)}><i className="fa-solid fa-pen"></i> Open</button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Table */}
      <main id="bookings-table" className="table-container-card">
        <div className="table-header-bar">
          <div style={{ fontSize: '0.85rem' }}>
            Showing <strong>{filteredBookings.length}</strong> of <strong>{bookings.length}</strong> {adminMode ? "master system" : "personal"} rows
          </div>
          <div>
            <select className="form-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="dateDesc">Booking Date (Newest)</option>
              <option value="dateAsc">Booking Date (Oldest)</option>
            </select>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="crm-table">
            <thead>
              <tr>
                <th>ID / Phone Number</th>
                <th>Date & Details</th>
                <th>Discount Applied</th>
                <th>Token Paid Status</th>
                <th>Booking Status</th>
                {adminMode && <th>User Creator</th>}
                <th style={{ textAlign: 'center' }}>Quick Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={adminMode ? 7 : 6} style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--dim)' }}>
                    <i className="fa-solid fa-clipboard-user" style={{ fontSize: '3rem', color: 'var(--ok)', marginBottom: '12px', display: 'block' }}></i>
                    <h3>No Records Found</h3>
                    <p style={{ marginTop: '4px', fontSize: '0.88rem' }}>No booking entries match your filter. Click <strong>"+ New Booking"</strong> to log a record!</p>
                    <button onClick={openAddModal} className="btn btn-primary btn-sm" style={{ marginTop: '16px' }}>
                      <i className="fa-solid fa-plus"></i> Add Booking Entry
                    </button>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <div>
                        {b.customId && <span className="booking-id-badge">{b.customId}</span>}
          <div style={{ fontWeight: '600' }}>
            <i className="fa-solid fa-phone" style={{ marginRight: '6px', color: 'var(--ok)' }}></i> {b.phone}
          </div>
          {b.callbackReminder && <span className="callback-reminder"><i className="fa-solid fa-bell"></i> Call back {b.callbackDate || "soon"}</span>}
                      </div>
                    </td>
                    <td>
                      <div>
                        <strong>{b.bookingDate}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--dim)' }}>{b.bookingDetails}</div>
                      </div>
                    </td>
                    <td>
                      <span className={`discount-badge ${b.discountType?.startsWith("Group") ? "group-badge" : (b.discountType === "None" ? "none-badge" : "")}`}>
                        {getDiscountDisplay(b.discountType)}
                      </span>
                    </td>
                    <td>
  <span className={`badge-status ${b.tokenStatus === "Token Paid" ? "token-paid" : (b.tokenStatus === "Token Not Paid" ? "token-unpaid" : (b.tokenStatus === "Token Not Taken" ? "token-not-taken" : "token-settled"))}`} onClick={() => toggleTokenStatus(b)} title="Click to cycle Token Status">
  <i className={`fa-solid ${b.tokenStatus === "Token Paid" ? "fa-circle-check" : (b.tokenStatus === "Settled" ? "fa-circle-check" : "fa-circle-xmark")}`}></i>
  {b.tokenStatus === "Token Paid" ? `Token Paid (${formatINR(b.tokenAmount)})` : b.tokenStatus}
  </span>
                    </td>
                    <td>
                      <span className={`badge-status ${b.bookingStatus === "Confirmed" ? "status-confirmed" : (b.bookingStatus === "Pending" ? "status-pending" : ((b.bookingStatus === "Cancelled" || b.bookingStatus === "Not Confirmed") ? "status-not-confirmed" : (b.bookingStatus === "Settled" ? "token-settled" : "status-rescheduled")))}`} onClick={() => cycleBookingStatus(b)} title="Click to cycle status">
                        {b.bookingStatus}
                      </span>
                    </td>
                    {adminMode && (
                      <td>
                        <div style={{ fontSize: '0.78rem' }}>
                          <strong>{b.creatorName || 'User'}</strong>
                          <div style={{ color: 'var(--dim)' }}>{b.creatorEmail || 'Private'}</div>
                        </div>
                      </td>
                    )}
                    <td style={{ textAlign: 'center' }}>
                      <div className="action-btn-group">
                        <button className="action-btn" onClick={() => openEditModal(b)} title="Edit Record">
                          <i className="fa-solid fa-pen-to-square"></i>
                        </button>
                        <button className="action-btn" onClick={() => handleDelete(b)} title="Delete Record" style={{ color: 'var(--bad)' }}>
                          <i className="fa-solid fa-trash-can"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* Booking Form Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2><i className="fa-solid fa-calendar-plus modal-title-icon"></i> {editingBooking ? "Edit Booking Entry" : "New Booking Entry"}</h2>
              <button className="btn-close" aria-label="Close" onClick={() => setShowModal(false)}>&times;</button>
            </div>

            <form onSubmit={handleFormSubmit} className="modal-form">
              <div className="modal-body">
                <div className="form-grid">
                  <h3 className="form-section full-width">General information</h3>

                  <div className="form-group">
                    <label htmlFor="customId">Booking ID / Ref #</label>
                    <input id="customId" type="text" placeholder="Auto-generated if empty" value={customId} onChange={(e) => setCustomId(e.target.value)} />
                    <span className="field-hint">Optional. Leave empty to generate one.</span>
                  </div>

                  <div className="form-group">
                    <label htmlFor="phone">Phone Number <span className="req">*</span></label>
                    <input id="phone" type="tel" required placeholder="e.g. +91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>

                  <div className="form-group">
                    <label htmlFor="bookingDate">Booking Date <span className="req">*</span></label>
                    <input id="bookingDate" type="date" required value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} />
                  </div>

                  <div className="form-group">
                    <label htmlFor="bookingDetails">Booking Details <span className="req">*</span></label>
                    <input id="bookingDetails" type="text" required placeholder="e.g. Banquet Suite & Lawn Access" value={bookingDetails} onChange={(e) => setBookingDetails(e.target.value)} />
                  </div>

                  <h3 className="form-section full-width">Pricing and token</h3>

                  <div className="form-group full-width">
                    <label htmlFor="discountMenuSelect">Discount / Offer <span className="req">*</span></label>
                    <select id="discountMenuSelect" className="form-select" style={{ width: '100%' }} value={discountType} onChange={(e) => setDiscountType(e.target.value)}>
                      <option value="None">No Discount (0)</option>
                    <optgroup label="Preset Discount Amounts">
                      <option value="50">₹50 Discount</option>
                      <option value="60">₹60 Discount</option>
                      <option value="75">₹75 Discount</option>
                      <option value="85">₹85 Discount</option>
                      <option value="100">₹100 Discount</option>
                      <option value="115">₹115 Discount</option>
                      <option value="125">₹125 Discount</option>
                      <option value="150">₹150 Discount</option>
                      <option value="175">₹175 Discount</option>
                      <option value="200">₹200 Discount</option>
                    </optgroup>
                    <optgroup label="Special Offers">
                      <option value="Big Buffet">Big Buffet</option>
                      <option value="Group offer for 4">Group offer for 4</option>
                      <option value="Group offer for 6">Group offer for 6</option>
                      <option value="Group offer for 8">Group offer for 8</option>
                    </optgroup>
                    </select>
                  </div>

                  <div className="form-group full-width">
                    <label id="tokenStatusLabel">Token Paid Status</label>
                    <div className="segmented" role="group" aria-labelledby="tokenStatusLabel">
                      {["Token Paid", "Token Not Paid", "Token Not Taken"].map((status) => (
                        <button key={status} type="button" className={`seg ${tokenStatus === status ? "active" : ""}`} aria-pressed={tokenStatus === status} onClick={() => setTokenStatus(status)}>
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  {tokenStatus === "Token Paid" && (
                    <div className="form-group">
                      <label htmlFor="tokenAmount">Token Paid Amount (₹)</label>
                      <input id="tokenAmount" type="number" placeholder="e.g. 1000" value={tokenAmount} onChange={(e) => setTokenAmount(e.target.value)} />
                    </div>
                  )}

                  <h3 className="form-section full-width">Status</h3>

                  <div className="form-group">
                    <label htmlFor="bookingStatus">Booking Status</label>
                    <select id="bookingStatus" className="form-select" style={{ width: '100%' }} value={bookingStatus} onChange={(e) => setBookingStatus(e.target.value)}>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Pending">Pending</option>
                      <option value="Not Confirmed">Not Confirmed</option>
                      <option value="Settled">Settled</option>
                      <option value="Cancelled">Cancelled</option>
                      <option value="Rescheduled">Rescheduled</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="bookingType">Record Type</label>
                    <select id="bookingType" className="form-select" style={{ width: '100%' }} value={bookingType} onChange={(e) => setBookingType(e.target.value)}>
                      <option value="confirmed">Confirmed Booking</option>
                      <option value="potential">Potential Booking / Callback</option>
                    </select>
                  </div>

                  {bookingType === "potential" && (
                    <div className="form-group full-width callback-panel">
                      <label htmlFor="callbackDate">Callback reminder date</label>
                      <input id="callbackDate" className="form-select" type="date" value={callbackDate} onChange={(e) => setCallbackDate(e.target.value)} />
                      <label htmlFor="callbackTime">Time to call</label>
                      <input id="callbackTime" className="form-select" type="time" value={callbackTime} onChange={(e) => setCallbackTime(e.target.value)} />
                      <button type="button" className={`btn btn-sm ${callbackReminder ? "btn-primary" : "btn-secondary"}`} onClick={() => setCallbackReminder((enabled) => !enabled)} aria-pressed={callbackReminder}>
                        <i className={`fa-solid ${callbackReminder ? "fa-bell" : "fa-bell-slash"}`}></i> {callbackReminder ? "Callback Reminder On" : "Add Call Back Reminder"}
                      </button>
                    </div>
                  )}

                  <div className="form-group full-width">
                    <label htmlFor="notes">Notes / Remarks</label>
                    <textarea id="notes" rows={3} placeholder="Add any special requirements..." value={notes} onChange={(e) => setNotes(e.target.value)}></textarea>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="submit" className="btn btn-primary">Save</button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Account Profile Modal */}
      {showAccountModal && (
        <div className="modal-overlay">
          <div className="modal-card modal-card-sm">
            <div className="modal-header">
              <h2><i className="fa-solid fa-user-gear" style={{ color: 'var(--ok)' }}></i> My Account Profile</h2>
              <button className="btn-close" onClick={() => setShowAccountModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div style={{ textAlign: 'center', padding: '10px 0' }}>
                <div style={{ width: '60px', height: '60px', background: adminMode ? 'var(--warn)' : 'var(--ok)', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: '700', margin: '0 auto 10px' }}>
                  {user?.name ? user.name[0].toUpperCase() : 'U'}
                </div>
                <h3>{user?.name}</h3>
                <p style={{ color: 'var(--dim)', fontSize: '0.85rem' }}>{user?.email}</p>
                <div style={{ marginTop: '6px' }}>
                  <span className="badge-tag" style={{ background: adminMode ? 'var(--warn-bg)' : 'var(--ok-bg)', color: adminMode ? 'var(--warn)' : 'var(--ok)' }}>
                    {adminMode ? "👑 Super Admin Access" : "Standard User"}
                  </span>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--line-strong)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--dim)' }}>My Booking Entries:</span>
                  <strong>{bookings.length} Bookings</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--dim)' }}>Token Collected:</span>
                  <strong style={{ color: 'var(--ok)' }}>{formatINR(tokenPaidAmt)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--dim)' }}>Cloud Storage Sync:</span>
                  <strong style={{ color: isCloudConnected ? 'var(--ok)' : 'var(--warn)' }}>
                    {isCloudConnected ? (
                      <span><i className="fa-solid fa-cloud-check"></i> Connected (Netlify Cloud Database)</span>
                    ) : (
                      <span><i className="fa-solid fa-triangle-exclamation"></i> Local Storage (Connect MongoDB Atlas)</span>
                    )}
                  </strong>
                </div>
              </div>

              <form className="password-change-panel" onSubmit={handlePasswordChange}>
                <h3><i className="fa-solid fa-key"></i> Change Password</h3>
                <label htmlFor="currentPassword">Current password</label>
                <input id="currentPassword" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required autoComplete="current-password" />
                <label htmlFor="newPassword">New password</label>
                <input id="newPassword" type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required minLength={8} autoComplete="new-password" />
                <label htmlFor="confirmPassword">Confirm new password</label>
                <input id="confirmPassword" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={8} autoComplete="new-password" />
                <button className="btn btn-primary" type="submit" disabled={changingPassword}>{changingPassword ? 'Changing…' : 'Change Password'}</button>
              </form>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAccountModal(false)}>Close</button>
              <button className="btn btn-primary" onClick={handleLogout}>
                <i className="fa-solid fa-right-from-bracket"></i> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {showAccountManagement && (
        <div className="modal-overlay">
          <div className="modal-card account-management-card">
            <div className="modal-header">
              <h2><i className="fa-solid fa-users-gear"></i> Account Management</h2>
              <button className="btn-close" onClick={() => setShowAccountManagement(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <p className="text-muted">Review registered accounts and their access roles. Passwords are never displayed.</p>
              <div className="account-list">
                {managedUsers.map((managedUser) => (
                  <div className="account-row" key={managedUser.id || managedUser.email}>
                    <div>
                      <strong>{managedUser.name || 'Unnamed user'}</strong>
                      <span>{managedUser.email}</span>
                    </div>
                    <span className={`badge-tag ${managedUser.role === 'admin' ? 'account-role-admin' : ''}`}>{managedUser.role || 'user'}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAccountManagement(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Notifications */}
      {toast && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`}>
            <i className="fa-solid fa-circle-check"></i>
            <span>{toast.msg}</span>
          </div>
        </div>
      )}
        </div>
      </div>
    </div>
  );
}
