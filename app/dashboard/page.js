'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkline, TrendChart, HeroArt, DishArt } from '@/components/dashboard/charts';
import ThemePanel from '@/components/theme-panel';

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

function statusTone(status) {
  if (status === "Confirmed" || status === "Settled") return "ok";
  if (status === "Pending") return "warn";
  if (status === "Not Confirmed" || status === "Cancelled") return "bad";
  if (status === "Rescheduled") return "info";
  return "";
}

function tokenTone(status) {
  if (status === "Token Paid") return "ok";
  if (status === "Token Not Paid") return "bad";
  if (status === "Token Not Taken") return "warn";
  if (status === "Settled") return "info";
  return "";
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
    if (!showModal && !showAccountModal && !showAccountManagement) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setShowModal(false);
      setShowAccountModal(false);
      setShowAccountManagement(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showModal, showAccountModal, showAccountManagement]);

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
    showNotification(nextAdmin ? "Admin view on: showing all users' bookings" : "Personal view on", "info");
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

  const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const overviewBookings = bookings;
  const overviewPaid = overviewBookings.filter((b) => b.tokenStatus === "Token Paid");
  const overviewPaidCount = overviewPaid.length;
  const overviewUnpaidCount = overviewBookings.filter((b) => b.tokenStatus === "Token Not Paid").length;
  const overviewNotTakenCount = overviewBookings.filter((b) => b.tokenStatus === "Token Not Taken").length;
  const overviewSettledCount = overviewBookings.filter((b) => b.tokenStatus === "Settled").length;
  const overviewPaidAmt = overviewPaid.reduce((sum, b) => sum + (parseFloat(b.tokenAmount) || 0), 0);
  const overviewConfirmedCount = overviewBookings.filter((b) => b.bookingStatus === "Confirmed").length;
  const overviewPendingCount = overviewBookings.filter((b) => b.bookingStatus === "Pending").length;
  const overviewPotentialCount = overviewBookings.filter((b) => b.bookingType === "potential").length;
  const overviewGroupCount = overviewBookings.filter((b) => b.discountType && b.discountType.startsWith("Group offer")).length;
  const overviewStatusBars = [
    { label: "Confirmed", value: overviewConfirmedCount, color: "var(--ok)" },
    { label: "Token paid", value: overviewPaidCount, color: "var(--accent-hi)" },
    { label: "Token unpaid", value: overviewUnpaidCount, color: "var(--bad)" },
    { label: "Token not taken", value: overviewNotTakenCount, color: "var(--warn)" },
    { label: "Pending", value: overviewPendingCount, color: "var(--warn)" },
    { label: "Potential", value: overviewPotentialCount, color: "var(--accent)" },
    { label: "Settled", value: overviewSettledCount, color: "var(--ok)" },
    { label: "Group offers", value: overviewGroupCount, color: "var(--info)" },
  ];
  const overviewBarMax = Math.max(1, ...overviewStatusBars.map((item) => item.value));
  const overviewTokenTotal = overviewPaidCount + overviewUnpaidCount;
  const overviewTokenPct = overviewTokenTotal ? Math.round((overviewPaidCount / overviewTokenTotal) * 100) : 0;

  const toDayKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const daysEndingToday = (count, offset = 0) => Array.from({ length: count }, (_, index) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - offset - (count - 1 - index));
    return toDayKey(date);
  });
  const currentWeekDays = daysEndingToday(7);
  const previousWeekDays = daysEndingToday(7, 7);
  const bookingDay = (booking) => String(booking.createdAt || booking.bookingDate || "").slice(0, 10);
  const dailySeries = (days, predicate, getValue) => days.map((day) => overviewBookings
    .filter((booking) => bookingDay(booking) === day && (!predicate || predicate(booking)))
    .reduce((sum, booking) => sum + (getValue ? (parseFloat(getValue(booking)) || 0) : 1), 0));
  const trendValues = dailySeries(currentWeekDays);
  const trendLabels = currentWeekDays.map((day) => new Date(`${day}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'short' }));
  const thisWeekTotal = trendValues.reduce((sum, value) => sum + value, 0);
  const previousWeekTotal = dailySeries(previousWeekDays).reduce((sum, value) => sum + value, 0);
  const weekDelta = previousWeekTotal > 0
    ? Math.round(((thisWeekTotal - previousWeekTotal) / previousWeekTotal) * 100)
    : (thisWeekTotal > 0 ? 100 : 0);
  const sparkSeries = {
    bookings: trendValues,
    tokens: dailySeries(currentWeekDays, (b) => b.tokenStatus === "Token Paid", (b) => b.tokenAmount),
    confirmed: dailySeries(currentWeekDays, (b) => b.bookingStatus === "Confirmed"),
    group: dailySeries(currentWeekDays, (b) => b.discountType && b.discountType.startsWith("Group offer")),
  };
  const recentBookings = [...overviewBookings]
    .sort((a, b) => new Date(b.createdAt || b.bookingDate || 0) - new Date(a.createdAt || a.bookingDate || 0))
    .slice(0, 3);
  const heroFirstName = (user?.name || user?.email || "there").split(" ")[0];

  if (loading) {
    return (
      <div className="boot">
        <div>
          <div className="boot-spin"></div>
          Loading Booking Hub...
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <aside className="side" aria-label="Main navigation">
        <div className="brand">
          <span className="logo" aria-hidden="true">
            <i className={`fa-solid ${adminMode ? 'fa-crown' : 'fa-utensils'}`}></i>
          </span>
          <div>
            <strong>Booking Hub</strong>
            <small>{adminMode ? 'Admin · all users' : 'Personal hub'}</small>
          </div>
        </div>

        <div className="grp">Workspace</div>
        <button
          type="button"
          className={`nav ${activeTab === 'ALL' ? 'on' : ''}`}
          onClick={() => { setActiveTab('ALL'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        >
          <i className="fa-solid fa-table-columns" aria-hidden="true"></i> Overview
        </button>
        <button type="button" className="nav" onClick={() => goTo('bookings-table')}>
          <i className="fa-solid fa-calendar-check" aria-hidden="true"></i> All bookings
        </button>
        <button type="button" className="nav" onClick={() => goTo('callback-tracker')}>
          <i className="fa-solid fa-phone-volume" aria-hidden="true"></i> Callbacks
          {callbackBookings.length > 0 && <><span className="sp" /><span className="pill warn">{callbackBookings.length}</span></>}
        </button>
        <button type="button" className={`nav ${activeTab === 'PAID' ? 'on' : ''}`} onClick={() => { setActiveTab('PAID'); goTo('bookings-table'); }}>
          <i className="fa-solid fa-coins" aria-hidden="true"></i> Token ledger
        </button>

        <div className="grp">Account</div>
        {adminMode && user?.role === 'admin' && (
          <button type="button" className="nav" onClick={openAccountManagement}>
            <i className="fa-solid fa-users-gear" aria-hidden="true"></i> Manage accounts
          </button>
        )}
        <button type="button" className="nav" onClick={toggleAdminView}>
          <i className={`fa-solid ${adminMode ? 'fa-user' : 'fa-crown'}`} aria-hidden="true"></i> {adminMode ? 'Personal view' : 'Admin view'}
        </button>
        {user && (
          <button type="button" className="nav" onClick={() => setShowAccountModal(true)}>
            <i className="fa-solid fa-id-badge" aria-hidden="true"></i> My account
          </button>
        )}

        <span className="sp" />
        <button type="button" className="nav" onClick={handleLogout}>
          <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i> Sign out
        </button>
      </aside>

      <div className="main">
        <header className="top">
          <div>
            <h1>Dashboard overview</h1>
            <p>{adminMode ? 'All bookings across the system' : 'Your personal bookings and token ledger'}</p>
          </div>
          <span className="sp" />
          <span className="clock" aria-live="off">
            {currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </span>
          <button type="button" className="btn" onClick={exportToExcel}>
            <i className="fa-solid fa-file-excel" aria-hidden="true"></i> Export
          </button>
          <ThemePanel />
          <button type="button" className="btn p" onClick={openAddModal}>
            <i className="fa-solid fa-plus" aria-hidden="true"></i> New booking
          </button>
          {user && (
            <button type="button" className="av" onClick={() => setShowAccountModal(true)} aria-label="Open account profile">
              {user.name ? user.name[0].toUpperCase() : 'U'}
            </button>
          )}
        </header>

        <main className="page">
          <section className="hero" aria-labelledby="hero-title">
            <div>
              <span className="pill"><i className="fa-solid fa-circle-check" aria-hidden="true"></i> Booking Hub</span>
              <h2 id="hero-title">{getTimeGreeting()}, {heroFirstName}</h2>
              <p>
                {overviewBookings.length} bookings &middot; {overviewConfirmedCount} confirmed &middot; {overviewPaidCount} token{overviewPaidCount === 1 ? '' : 's'} paid
              </p>
              <div className="hero-actions">
                <button type="button" className="btn p" onClick={openAddModal}>
                  <i className="fa-solid fa-plus" aria-hidden="true"></i> New booking
                </button>
                <button type="button" className="btn" onClick={() => goTo('bookings-table')}>View bookings</button>
              </div>
            </div>
            <HeroArt />
          </section>

          <section className="stats" aria-label="Key metrics">
            <button type="button" className="card stat" onClick={() => { setActiveTab('ALL'); goTo('bookings-table'); }}>
              <span className="lbl">
                {adminMode ? 'System bookings' : 'My bookings'}
                <span className="ic" aria-hidden="true"><i className="fa-solid fa-folder-open"></i></span>
              </span>
              <b>{overviewBookings.length}<small>total</small></b>
              <span className="sub">{adminMode ? 'Aggregate across all users' : 'Personal saved records'}</span>
              <Sparkline values={sparkSeries.bookings} />
            </button>

            <button type="button" className="card stat tone-ok" onClick={() => { setActiveTab('PAID'); goTo('bookings-table'); }}>
              <span className="lbl">
                {adminMode ? 'Token ledger' : 'Token collected'}
                <span className="ic" aria-hidden="true"><i className="fa-solid fa-coins"></i></span>
              </span>
              <b>{formatINR(overviewPaidAmt)}</b>
              <span className="sub">
                <span className="ok">{overviewPaidCount} paid</span> &middot; <span className="bad">{overviewUnpaidCount} unpaid</span>
              </span>
              <Sparkline values={sparkSeries.tokens} />
            </button>

            <button type="button" className="card stat tone-info" onClick={() => { setActiveTab('CONFIRMED'); goTo('bookings-table'); }}>
              <span className="lbl">
                Confirmations
                <span className="ic" aria-hidden="true"><i className="fa-solid fa-circle-check"></i></span>
              </span>
              <b>{overviewConfirmedCount}<small>confirmed</small></b>
              <span className="sub">Pending review: <strong>{overviewPendingCount}</strong></span>
              <Sparkline values={sparkSeries.confirmed} />
            </button>

            <button type="button" className="card stat tone-warn" onClick={() => { setActiveTab('GROUP'); goTo('bookings-table'); }}>
              <span className="lbl">
                Group offers
                <span className="ic" aria-hidden="true"><i className="fa-solid fa-users"></i></span>
              </span>
              <b>{overviewGroupCount}<small>claimed</small></b>
              <span className="sub">Offers for parties of 4, 6 and 8</span>
              <Sparkline values={sparkSeries.group} />
            </button>
          </section>

          <section className="two" aria-label="Performance overview">
            <div className="card">
              <div className="card-head">
                <div>
                  <h2>Bookings this week</h2>
                  <p>New records logged over the last seven days</p>
                </div>
                <span className={`pill ${weekDelta < 0 ? 'bad' : 'ok'}`}>
                  {weekDelta > 0 ? '+' : ''}{weekDelta}% vs last week
                </span>
              </div>
              <TrendChart labels={trendLabels} values={trendValues} />
            </div>

            <div className="card">
              <div className="card-head">
                <div>
                  <h2>Token collection</h2>
                  <p>Paid vs unpaid tokens</p>
                </div>
              </div>
              <div
                className="ring"
                role="img"
                aria-label={`${overviewTokenPct}% of tokens paid`}
                style={{ background: `conic-gradient(var(--ok) 0 ${overviewTokenPct}%, var(--surface-2) 0)` }}
              >
                <div>{overviewTokenPct}%<small>paid</small></div>
              </div>
              <p className="ring-note">{overviewPaidCount} paid &middot; {overviewUnpaidCount} unpaid of {overviewTokenTotal} tokens</p>
            </div>
          </section>

          <section className="two" aria-label="Booking breakdown">
            <div className="card">
              <div className="card-head">
                <div>
                  <h2>Bookings by status</h2>
                  <p>Distribution across all records</p>
                </div>
              </div>
              {overviewStatusBars.map((item) => (
                <div className="bar" key={item.label}>
                  <span>{item.label}</span>
                  <div className="track">
                    <div className="fill" style={{ width: `${(item.value / overviewBarMax) * 100}%`, background: item.color }}></div>
                  </div>
                  <b>{item.value}</b>
                </div>
              ))}
            </div>

            <div className="card">
              <div className="card-head">
                <div>
                  <h2>Recent recordings</h2>
                  <p>Newest entries in this view</p>
                </div>
                <button type="button" className="btn sm" onClick={() => goTo('bookings-table')}>View all</button>
              </div>
              {recentBookings.length === 0 ? (
                <p className="muted">No bookings recorded yet. Create your first booking to see it here.</p>
              ) : (
                recentBookings.map((booking, index) => (
                  <div className="cbi" key={booking.id || `${booking.phone}-${index}`}>
                    <span className="ph" aria-hidden="true"><DishArt variant={['bowl', 'skew', 'cake'][index % 3]} /></span>
                    <div className="cbi-main">
                      <strong>{booking.customId || booking.phone || 'Booking'}</strong>
                      <span className="sub">{booking.bookingDetails || 'No details'} &middot; {booking.bookingDate || 'Date not set'}</span>
                    </div>
                    <span className="sp" />
                    <span className={`pill ${statusTone(booking.bookingStatus)}`}>{booking.bookingStatus || 'Pending'}</span>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="chips" aria-label="Quick filters">
            <span className="sub" id="quick-filter-label"><i className="fa-solid fa-filter" aria-hidden="true"></i> Quick filter</span>
            <button type="button" className={`chip ${activeTab === 'ALL' ? 'on' : ''}`} aria-pressed={activeTab === 'ALL'} onClick={() => setActiveTab('ALL')}>
              All<small>{bookings.length}</small>
            </button>
            <button type="button" className={`chip ${activeTab === 'POTENTIAL' ? 'on' : ''}`} aria-pressed={activeTab === 'POTENTIAL'} onClick={() => setActiveTab('POTENTIAL')}>
              Potential<small>{bookings.filter((b) => b.bookingType === 'potential').length}</small>
            </button>
            <button type="button" className={`chip ${activeTab === 'PAID' ? 'on' : ''}`} aria-pressed={activeTab === 'PAID'} onClick={() => setActiveTab('PAID')}>
              Token paid<small>{tokenPaidCount}</small>
            </button>
            <button type="button" className={`chip ${activeTab === 'UNPAID' ? 'on' : ''}`} aria-pressed={activeTab === 'UNPAID'} onClick={() => setActiveTab('UNPAID')}>
              Token unpaid<small>{tokenUnpaidCount}</small>
            </button>
            <button type="button" className={`chip ${activeTab === 'NOT_TAKEN' ? 'on' : ''}`} aria-pressed={activeTab === 'NOT_TAKEN'} onClick={() => setActiveTab('NOT_TAKEN')}>
              Not taken<small>{tokenNotTakenCount}</small>
            </button>
            <button type="button" className={`chip ${activeTab === 'SETTLED' ? 'on' : ''}`} aria-pressed={activeTab === 'SETTLED'} onClick={() => setActiveTab('SETTLED')}>
              Settled<small>{settledCount}</small>
            </button>
            <button type="button" className={`chip ${activeTab === 'CONFIRMED' ? 'on' : ''}`} aria-pressed={activeTab === 'CONFIRMED'} onClick={() => setActiveTab('CONFIRMED')}>
              Confirmed<small>{confirmedCount}</small>
            </button>
            <button type="button" className={`chip ${activeTab === 'PENDING' ? 'on' : ''}`} aria-pressed={activeTab === 'PENDING'} onClick={() => setActiveTab('PENDING')}>
              Pending<small>{pendingCount}</small>
            </button>
            <button type="button" className={`chip ${activeTab === 'GROUP' ? 'on' : ''}`} aria-pressed={activeTab === 'GROUP'} onClick={() => setActiveTab('GROUP')}>
              Group offers<small>{groupOfferCount}</small>
            </button>
          </section>

          <section className="card toolbar" aria-label="Search and filters">
            <div className="search">
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
              <label htmlFor="bookingSearch" className="sr-only">Search bookings</label>
              <input
                id="bookingSearch"
                className="in"
                type="text"
                placeholder={adminMode ? 'Search all users by phone, ID, details or email' : 'Search by phone, booking ID or details'}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="bookingDateFilter">Date</label>
              <input
                id="bookingDateFilter"
                type="date"
                value={selectedDate === 'ALL' ? '' : selectedDate}
                onChange={(e) => { setSelectedDate(e.target.value || 'ALL'); setSelectedMonth('ALL'); }}
              />
            </div>
            <button type="button" className={`btn sm ${selectedDate === 'ALL' ? 'on' : ''}`} onClick={() => setSelectedDate('ALL')}>Any date</button>
            <button type="button" className="btn sm" onClick={() => { setSelectedDate(todayKey); setSelectedMonth('ALL'); }}>Today</button>

            <div className="field">
              <label htmlFor="bookingMonthFilter">Month</label>
              <input
                id="bookingMonthFilter"
                type="month"
                value={selectedMonth === 'ALL' ? '' : selectedMonth}
                onChange={(e) => { setSelectedMonth(e.target.value || 'ALL'); setSelectedDate('ALL'); }}
              />
            </div>

            <div className="field">
              <label htmlFor="discountFilter">Discount</label>
              <select id="discountFilter" value={discountTypeFilter} onChange={(e) => setDiscountTypeFilter(e.target.value)}>
                <option value="ALL">All discounts</option>
                <option value="NUMERICAL">Presets (50 to 200)</option>
                <option value="GROUP">Group offers (4, 6, 8)</option>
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
                <option value="None">No discount (0)</option>
              </select>
            </div>

            <button
              type="button"
              className="btn sm"
              onClick={() => { setSearch(''); setActiveTab('ALL'); setDiscountTypeFilter('ALL'); setSelectedDate(todayKey); setSelectedMonth('ALL'); }}
            >
              <i className="fa-solid fa-filter-circle-xmark" aria-hidden="true"></i> Clear
            </button>
          </section>

          <section id="callback-tracker" className="card" aria-labelledby="callback-tracker-title">
            <div className="callback-head">
              <div>
                <span className="callback-count"><i className="fa-solid fa-phone-volume" aria-hidden="true"></i> Follow-up queue</span>
                <h2 id="callback-tracker-title">Callback tracker</h2>
                <p>Potential bookings marked for a follow-up call.</p>
              </div>
              <span className={`pill ${callbackBookings.length ? 'warn' : ''}`}>
                {callbackBookings.length} reminder{callbackBookings.length === 1 ? '' : 's'}
              </span>
            </div>

            {callbackBookings.length === 0 ? (
              <p className="muted">
                <i className="fa-solid fa-circle-check" aria-hidden="true" style={{ color: 'var(--ok)', marginRight: 8 }}></i>
                No callback reminders are waiting.
              </p>
            ) : (
              callbackBookings.map((booking) => {
                const callbackName = booking.name || booking.customerName || booking.phone || 'Potential customer';
                const callbackTimestamp = booking.callbackDate ? new Date(`${booking.callbackDate}T${booking.callbackTime || '00:00'}`) : null;
                const isDue = callbackTimestamp && callbackTimestamp <= new Date();
                return (
                  <div className="cbi" key={`callback-${booking.id}`}>
                    <span className="ga" aria-hidden="true">{callbackName.replace(/[^A-Za-z0-9]/g, '').charAt(0).toUpperCase()}</span>
                    <div className="cbi-main">
                      <strong>{callbackName}</strong>
                      <span className="sub">
                        {booking.phone && callbackName !== booking.phone ? `${booking.phone} · ` : ''}Booking {booking.bookingDate || 'date not set'}
                      </span>
                      {booking.notes && <span className="sub">{booking.notes}</span>}
                    </div>
                    <span className="sp" />
                    <span className={`pill ${isDue ? 'bad' : 'info'}`}>
                      <i className="fa-solid fa-calendar-day" aria-hidden="true"></i>
                      {isDue ? 'Due now' : `${booking.callbackDate || 'soon'}${booking.callbackTime ? ` at ${booking.callbackTime}` : ''}`}
                    </span>
                    <div className="cbi-actions">
                      {booking.phone && (
                        <a className="btn sm" href={`tel:${booking.phone}`}>
                          <i className="fa-solid fa-phone" aria-hidden="true"></i> Call
                        </a>
                      )}
                      <button type="button" className="btn sm" onClick={() => openEditModal(booking)}>
                        <i className="fa-solid fa-pen" aria-hidden="true"></i> Open
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </section>

          <section id="bookings-table" className="card table-card" aria-label="Bookings">
            <div className="table-head">
              <span className="sub">
                Showing <strong>{filteredBookings.length}</strong> of <strong>{bookings.length}</strong> {adminMode ? 'system' : 'personal'} rows
              </span>
              <div className="field">
                <label htmlFor="sortBy">Sort</label>
                <select id="sortBy" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="dateDesc">Newest first</option>
                  <option value="dateAsc">Oldest first</option>
                </select>
              </div>
            </div>

            <div className="tw">
              <table>
                <thead>
                  <tr>
                    <th scope="col">ID / Phone</th>
                    <th scope="col">Date &amp; details</th>
                    <th scope="col">Discount</th>
                    <th scope="col">Token</th>
                    <th scope="col">Status</th>
                    {adminMode && <th scope="col">Creator</th>}
                    <th scope="col" style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan={adminMode ? 7 : 6}>
                        <div className="empty">
                          <i className="fa-solid fa-clipboard-user" aria-hidden="true"></i>
                          <h3>No records found</h3>
                          <p>No booking entries match this filter yet.</p>
                          <button type="button" className="btn p sm" onClick={openAddModal}>
                            <i className="fa-solid fa-plus" aria-hidden="true"></i> Add booking
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredBookings.map((b) => (
                      <tr key={b.id}>
                        <td>
                          <div>
                            {b.customId && <span className="pill">{b.customId}</span>}
                            <div className="nowrap" style={{ fontWeight: 600, marginTop: 4 }}>
                              <i className="fa-solid fa-phone" aria-hidden="true" style={{ marginRight: 6, color: 'var(--ok)' }}></i>
                              {b.phone}
                            </div>
                            {b.callbackReminder && (
                              <span className="remind">
                                <i className="fa-solid fa-bell" aria-hidden="true"></i> Call back {b.callbackDate || 'soon'}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <strong>{b.bookingDate}</strong>
                          <div className="sub">{b.bookingDetails}</div>
                        </td>
                        <td>
                          <span className={`pill ${b.discountType?.startsWith('Group') ? 'info' : (b.discountType && b.discountType !== 'None' ? 'warn' : '')}`}>
                            {getDiscountDisplay(b.discountType)}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`pill ${tokenTone(b.tokenStatus)}`}
                            onClick={() => toggleTokenStatus(b)}
                            title="Click to cycle token status"
                          >
                            <i className={`fa-solid ${b.tokenStatus === 'Token Not Paid' || b.tokenStatus === 'Token Not Taken' ? 'fa-circle-xmark' : 'fa-circle-check'}`} aria-hidden="true"></i>
                            {b.tokenStatus === 'Token Paid' ? `Token Paid (${formatINR(b.tokenAmount)})` : b.tokenStatus}
                          </button>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`pill ${statusTone(b.bookingStatus)}`}
                            onClick={() => cycleBookingStatus(b)}
                            title="Click to cycle booking status"
                          >
                            {b.bookingStatus}
                          </button>
                        </td>
                        {adminMode && (
                          <td>
                            <strong>{b.creatorName || 'User'}</strong>
                            <div className="sub">{b.creatorEmail || 'Private'}</div>
                          </td>
                        )}
                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="ico-btn"
                              onClick={() => openEditModal(b)}
                              aria-label={`Edit booking ${b.customId || b.phone}`}
                            >
                              <i className="fa-solid fa-pen" aria-hidden="true"></i>
                            </button>
                            <button
                              type="button"
                              className="ico-btn danger"
                              onClick={() => handleDelete(b)}
                              aria-label={`Delete booking ${b.customId || b.phone}`}
                            >
                              <i className="fa-solid fa-trash-can" aria-hidden="true"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>

      {showModal && (
        <div
          className="modal-overlay"
          onClick={(event) => { if (event.target === event.currentTarget) setShowModal(false); }}
        >
          <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="booking-modal-title">
            <div className="modal-head">
              <h2 id="booking-modal-title">
                <i className={`fa-solid ${editingBooking ? 'fa-pen' : 'fa-calendar-plus'}`} aria-hidden="true"></i>
                {editingBooking ? 'Edit booking' : 'New booking'}
              </h2>
              <button type="button" className="x-btn" onClick={() => setShowModal(false)} aria-label="Close booking form">
                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            </div>

            <form onSubmit={handleFormSubmit}>
              <div className="modal-body">
                <div className="grid">
                  <h3 className="form-section">General information</h3>

                  <div className="field">
                    <label htmlFor="customId">Ref #</label>
                    <input id="customId" type="text" placeholder="Auto-generated" value={customId} onChange={(e) => setCustomId(e.target.value)} />
                  </div>

                  <div className="field">
                    <label htmlFor="phone">Phone <span className="req" aria-hidden="true">*</span></label>
                    <input id="phone" type="tel" required placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>

                  <div className="field">
                    <label htmlFor="bookingDate">Date <span className="req" aria-hidden="true">*</span></label>
                    <input id="bookingDate" type="date" required value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} />
                  </div>

                  <div className="field">
                    <label htmlFor="bookingDetails">Details <span className="req" aria-hidden="true">*</span></label>
                    <input id="bookingDetails" type="text" required placeholder="Banquet suite & lawn access" value={bookingDetails} onChange={(e) => setBookingDetails(e.target.value)} />
                  </div>

                  <h3 className="form-section">Pricing and token</h3>

                  <div className="field span-2">
                    <label htmlFor="discountMenuSelect">Discount <span className="req" aria-hidden="true">*</span></label>
                    <select id="discountMenuSelect" value={discountType} onChange={(e) => setDiscountType(e.target.value)}>
                      <option value="None">No discount (0)</option>
                      <optgroup label="Preset discount amounts">
                        <option value="50">₹50 discount</option>
                        <option value="60">₹60 discount</option>
                        <option value="75">₹75 discount</option>
                        <option value="85">₹85 discount</option>
                        <option value="100">₹100 discount</option>
                        <option value="115">₹115 discount</option>
                        <option value="125">₹125 discount</option>
                        <option value="150">₹150 discount</option>
                        <option value="175">₹175 discount</option>
                        <option value="200">₹200 discount</option>
                      </optgroup>
                      <optgroup label="Special offers">
                        <option value="Big Buffet">Big Buffet</option>
                        <option value="Group offer for 4">Group offer for 4</option>
                        <option value="Group offer for 6">Group offer for 6</option>
                        <option value="Group offer for 8">Group offer for 8</option>
                      </optgroup>
                    </select>
                  </div>

                  <div className="span-2 stack">
                    <span className="field-label" id="tokenStatusLabel">Token status</span>
                    <div className="seg" role="group" aria-labelledby="tokenStatusLabel">
                      {['Token Paid', 'Token Not Paid', 'Token Not Taken'].map((status) => (
                        <button
                          key={status}
                          type="button"
                          className={tokenStatus === status ? 'on' : ''}
                          aria-pressed={tokenStatus === status}
                          onClick={() => setTokenStatus(status)}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  {tokenStatus === 'Token Paid' && (
                    <div className="field">
                      <label htmlFor="tokenAmount">Amount ₹</label>
                      <input id="tokenAmount" type="number" min="0" placeholder="1000" value={tokenAmount} onChange={(e) => setTokenAmount(e.target.value)} />
                    </div>
                  )}

                  <div className="field">
                    <label htmlFor="bookingStatus">Status</label>
                    <select id="bookingStatus" value={bookingStatus} onChange={(e) => setBookingStatus(e.target.value)}>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Pending">Pending</option>
                      <option value="Not Confirmed">Not Confirmed</option>
                      <option value="Settled">Settled</option>
                      <option value="Cancelled">Cancelled</option>
                      <option value="Rescheduled">Rescheduled</option>
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="bookingType">Record</label>
                    <select id="bookingType" value={bookingType} onChange={(e) => setBookingType(e.target.value)}>
                      <option value="confirmed">Confirmed booking</option>
                      <option value="potential">Potential / callback</option>
                    </select>
                  </div>

                  {bookingType === 'potential' && (
                    <div className="callout span-2">
                      <div className="grid">
                        <div className="field">
                          <label htmlFor="callbackDate">Call date</label>
                          <input id="callbackDate" type="date" value={callbackDate} onChange={(e) => setCallbackDate(e.target.value)} />
                        </div>
                        <div className="field">
                          <label htmlFor="callbackTime">Time</label>
                          <input id="callbackTime" type="time" value={callbackTime} onChange={(e) => setCallbackTime(e.target.value)} />
                        </div>
                      </div>
                      <button
                        type="button"
                        className={`btn sm ${callbackReminder ? 'on' : ''}`}
                        onClick={() => setCallbackReminder((enabled) => !enabled)}
                        aria-pressed={callbackReminder}
                      >
                        <i className={`fa-solid ${callbackReminder ? 'fa-bell' : 'fa-bell-slash'}`} aria-hidden="true"></i>
                        {callbackReminder ? 'Callback reminder on' : 'Add callback reminder'}
                      </button>
                    </div>
                  )}

                  <div className="field multi span-2">
                    <label htmlFor="notes">Notes</label>
                    <textarea id="notes" rows={3} placeholder="Any special requirements" value={notes} onChange={(e) => setNotes(e.target.value)}></textarea>
                  </div>
                </div>

                <div className="total">
                  <span>{tokenStatus === 'Token Paid' ? 'Token collected' : 'Token not collected'}</span>
                  <b>{formatINR(tokenStatus === 'Token Paid' ? tokenAmount : 0)}</b>
                </div>
              </div>

              <div className="modal-foot">
                <button type="button" className="btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn p">
                  <i className="fa-solid fa-check" aria-hidden="true"></i>
                  {editingBooking ? 'Save changes' : 'Save booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAccountModal && (
        <div
          className="modal-overlay"
          onClick={(event) => { if (event.target === event.currentTarget) setShowAccountModal(false); }}
        >
          <div className="modal-card narrow" role="dialog" aria-modal="true" aria-labelledby="account-modal-title">
            <div className="modal-head">
              <h2 id="account-modal-title"><i className="fa-solid fa-id-badge" aria-hidden="true"></i>My account</h2>
              <button type="button" className="x-btn" onClick={() => setShowAccountModal(false)} aria-label="Close account profile">
                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            </div>

            <div className="modal-body">
              <div className="profile-head">
                <span className="avatar-big" aria-hidden="true">{user?.name ? user.name[0].toUpperCase() : 'U'}</span>
                <h3>{user?.name}</h3>
                <p>{user?.email}</p>
                <span className={`role-badge ${adminMode ? 'admin' : ''}`}>
                  {adminMode ? 'Super admin access' : 'Standard user'}
                </span>
              </div>

              <div className="kv">
                <div>
                  <span>My booking entries</span>
                  <strong>{bookings.length} bookings</strong>
                </div>
                <div>
                  <span>Token collected</span>
                  <strong className="ok">{formatINR(tokenPaidAmt)}</strong>
                </div>
                <div>
                  <span>Cloud storage sync</span>
                  <strong className={isCloudConnected ? 'ok' : 'warn'}>
                    <i className={`fa-solid ${isCloudConnected ? 'fa-cloud' : 'fa-triangle-exclamation'}`} aria-hidden="true"></i>{' '}
                    {isCloudConnected ? 'Connected' : 'Not connected'}
                  </strong>
                </div>
              </div>

              <form className="stack" onSubmit={handlePasswordChange}>
                <h3 className="form-section">Change password</h3>
                <div className="field">
                  <label htmlFor="currentPassword">Current</label>
                  <input id="currentPassword" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required autoComplete="current-password" />
                </div>
                <div className="field">
                  <label htmlFor="newPassword">New</label>
                  <input id="newPassword" type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required minLength={8} autoComplete="new-password" />
                </div>
                <div className="field">
                  <label htmlFor="confirmPassword">Confirm</label>
                  <input id="confirmPassword" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={8} autoComplete="new-password" />
                </div>
                <button className="btn p" type="submit" disabled={changingPassword}>
                  <i className="fa-solid fa-key" aria-hidden="true"></i>
                  {changingPassword ? 'Changing…' : 'Change password'}
                </button>
              </form>
            </div>

            <div className="modal-foot">
              <button type="button" className="btn" onClick={() => setShowAccountModal(false)}>Close</button>
              <button type="button" className="btn danger" onClick={handleLogout}>
                <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i> Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      {showAccountManagement && (
        <div
          className="modal-overlay"
          onClick={(event) => { if (event.target === event.currentTarget) setShowAccountManagement(false); }}
        >
          <div className="modal-card mid" role="dialog" aria-modal="true" aria-labelledby="accounts-modal-title">
            <div className="modal-head">
              <h2 id="accounts-modal-title"><i className="fa-solid fa-users-gear" aria-hidden="true"></i>Account management</h2>
              <button type="button" className="x-btn" onClick={() => setShowAccountManagement(false)} aria-label="Close account management">
                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            </div>
            <div className="modal-body">
              <p className="sub" style={{ margin: 0 }}>
                Registered accounts and their access roles. Passwords are never displayed.
              </p>
              <div className="acct-list">
                {managedUsers.map((managedUser) => (
                  <div className="acct-row" key={managedUser.id || managedUser.email}>
                    <div>
                      <strong>{managedUser.name || 'Unnamed user'}</strong>
                      <span>{managedUser.email}</span>
                    </div>
                    <span className={`role-badge ${managedUser.role === 'admin' ? 'admin' : ''}`}>{managedUser.role || 'user'}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-foot">
              <button type="button" className="btn" onClick={() => setShowAccountManagement(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toasts" role="status" aria-live="polite">
          <div className={`toast ${toast.type}`}>
            <i
              className={`fa-solid ${toast.type === 'danger' ? 'fa-circle-exclamation' : (toast.type === 'success' ? 'fa-circle-check' : 'fa-circle-info')}`}
              aria-hidden="true"
            ></i>
            <span>{toast.msg}</span>
          </div>
        </div>
      )}
    </div>
  );
}
