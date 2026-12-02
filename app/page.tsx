"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import CardQRModal from "@/components/CardQRModal";
import CustomerChatWidget from "@/components/CustomerChatWidget";
import PwaInstallButton from "@/components/PwaInstallButton";
import {
  Scissors,
  Sparkles,
  MapPin,
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  ShieldCheck,
  CheckCircle2,
  QrCode,
  LogIn,
  ShoppingBag,
  Star,
  ChevronLeft,
  X,
  AlertCircle,
  AlertTriangle,
  Bell,
  ExternalLink,
  Flame,
  Award,
  Check,
  Tag,
  LogOut,
  Crown,
  Menu,
  Monitor,
  Smartphone,
  Download,
  RefreshCw,
  Zap,
  Briefcase,
} from "lucide-react";

const CATEGORY_TABS = [
  { key: "ALL", label: "جميع الخدمات ✂️" },
  { key: "HAIR", label: "قص وتدريج الشعر" },
  { key: "BEARD", label: "الذقن والبخار 🧔" },
  { key: "SKIN_CARE", label: "العناية بالبشرة 🔥" },
  { key: "TREATMENT_HAIR", label: "علاجات الشعر وكافيار" },
  { key: "COLOR_KERATIN", label: "الصبغات والبروتين" },
  { key: "BODY_CARE", label: "باديكير وعناية" },
  { key: "WAXING", label: "واكس الوجه" },
  { key: "VIP_PACKAGES", label: "الحمام الملكي والسبا 👑" },
  { key: "KIDS", label: "الأطفال" },
];

const TIME_SLOTS = [
  "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM",
  "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM",
  "05:00 PM", "05:30 PM", "06:00 PM", "06:30 PM",
  "07:00 PM", "07:30 PM", "08:00 PM", "08:30 PM",
  "09:00 PM", "09:30 PM", "10:00 PM", "10:30 PM",
  "11:00 PM", "11:30 PM", "12:00 AM", "12:30 AM",
];

function getDefaultBookingDate(): string {
  const now = new Date();
  // Convert to Cairo local date
  const cairo = new Date(now.toLocaleString("en-US", { timeZone: "Africa/Cairo" }));
  // If today is Monday (day 1), skip to Tuesday
  if (cairo.getDay() === 1) {
    cairo.setDate(cairo.getDate() + 1);
  }
  const y = cairo.getFullYear();
  const m = String(cairo.getMonth() + 1).padStart(2, "0");
  const d = String(cairo.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function SteveHomePage() {
  // Core Data
  const [settings, setSettings] = useState<any>(null);
  const [branches, setBranches] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [specialists, setSpecialists] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Navigation & UI
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [showQrModal, setShowQrModal] = useState(false);

  // Booking Form State
  const [selectedBranchId, setSelectedBranchId] = useState<string>("");
  const [selectedSpecialistId, setSelectedSpecialistId] = useState<string>("");
  const [selectedServices, setSelectedServices] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("06:00 PM");
  const [notes, setNotes] = useState<string>("");

  // Booking Flow Modals
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<any>(null);

  // Customer Auth & OTP
  const [customer, setCustomer] = useState<any>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authStep, setAuthStep] = useState<"INPUT" | "OTP">("INPUT");
  const [regForm, setRegForm] = useState({ name: "", phone: "", email: "" });
  const [otpCode, setOtpCode] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authSuccessMsg, setAuthSuccessMsg] = useState("");
  const [showCustomerMenu, setShowCustomerMenu] = useState(false);
  const [showMyBookingsModal, setShowMyBookingsModal] = useState(false);
  const [myBookings, setMyBookings] = useState<any[]>([]);
  const [loadingMyBookings, setLoadingMyBookings] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Upcoming 15-min reminder & Toast
  const [activeAppointmentReminder, setActiveAppointmentReminder] = useState<any>(null);
  const [pageToast, setPageToast] = useState<{ type: "success" | "error" | "info"; message: string } | null>(null);

  const showToast = (type: "success" | "error" | "info", message: string) => {
    setPageToast({ type, message });
    setTimeout(() => {
      setPageToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  useEffect(() => {
    setSelectedDate(getDefaultBookingDate());

    // Restore customer session
    try {
      const savedCust =
        localStorage.getItem("steve_customer") ||
        localStorage.getItem("basha_customer");
      if (savedCust) {
        setCustomer(JSON.parse(savedCust));
      }
    } catch {}

    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [sRes, bRes, srvRes, specRes, offRes] = await Promise.all([
        fetch("/api/settings"),
        fetch("/api/branches"),
        fetch("/api/services"),
        fetch("/api/specialists"),
        fetch("/api/offers"),
      ]);

      const [sData, bData, srvData, specData, offData] = await Promise.all([
        sRes.json(),
        bRes.json(),
        srvRes.json(),
        specRes.json(),
        offRes.json(),
      ]);

      if (sData.success) setSettings(sData.settings);
      if (bData.success && bData.branches?.length > 0) {
        setBranches(bData.branches);
        setSelectedBranchId(bData.branches[0].id);
      }
      if (srvData.success) setServices(srvData.services || []);
      if (specData.success) setSpecialists(specData.specialists || []);
      if (offData.success) setOffers(offData.offers || []);
    } catch (err) {
      console.error("Failed loading salon storefront:", err);
    } finally {
      setLoading(false);
    }
  };

  // Poll 15-min appointment watchdog for logged-in customer
  useEffect(() => {
    if (!customer?.id) return;
    const checkUpcoming = async () => {
      try {
        const res = await fetch(`/api/bookings?customerId=${customer.id}`);
        const data = await res.json();
        if (data.success && Array.isArray(data.bookings)) {
          setMyBookings(data.bookings);
          const today = getDefaultBookingDate();
          const active = data.bookings.find(
            (b: any) =>
              b.bookingDate === today &&
              (b.status === "CONFIRMED" || b.status === "PENDING")
          );
          if (active) setActiveAppointmentReminder(active);
        }
      } catch {}
    };
    checkUpcoming();
  }, [customer?.id]);

  const mainBranch = branches[0] || null;
  const salonPhone = settings?.hotline || mainBranch?.phone || "01229922695";
  const salonWhatsapp = settings?.whatsappNumber || mainBranch?.whatsapp || "01229922695";
  const salonAddress = mainBranch?.address || "2 شارع أحمد عيسى، دير الملاك، حدائق القبة، القاهرة";
  const mapsUrl = mainBranch?.googleMapsUrl || settings?.facebookUrl || "https://share.google/CeYUvky5zfB5kXfpb";

  // Day Off Checker
  const checkIsDayOff = (dateStr: string) => {
    if (!dateStr || !settings?.isDayOffEnabled) return false;
    const offDay = settings?.weeklyDayOff || "MONDAY";
    if (offDay === "NONE") return false;
    try {
      const d = new Date(dateStr + "T12:00:00Z");
      const dayNames = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
      return dayNames[d.getUTCDay()] === offDay;
    } catch {
      return false;
    }
  };

  const isSelectedDateDayOff = checkIsDayOff(selectedDate);

  // Filtered Services
  const visibleServices = services.filter((s) => {
    if (s.isActive === false) return false;
    if (activeCategory === "ALL") return true;
    return s.category === activeCategory;
  });

  // Toggle service selection
  const toggleService = (srv: any) => {
    setSelectedServices((prev) => {
      const exists = prev.some((item) => item.id === srv.id);
      if (exists) return prev.filter((item) => item.id !== srv.id);
      return [
        ...prev,
        {
          id: srv.id,
          nameAr: srv.nameAr,
          price: srv.price,
          durationMinutes: srv.durationMinutes || 30,
          isOffer: false,
        },
      ];
    });
  };

  // Book an offer directly
  const handleBookOffer = (offer: any) => {
    const offerItem = {
      id: `offer_${offer.id}`,
      nameAr: offer.titleAr,
      price: offer.price,
      durationMinutes: 60,
      isOffer: true,
    };
    setSelectedServices((prev) => {
      const exists = prev.some((i) => i.id === offerItem.id);
      return exists ? prev : [offerItem, ...prev];
    });
    setShowBookingModal(true);
  };

  const totalAmount = selectedServices.reduce((sum, s) => sum + Number(s.price || 0), 0);
  const totalDuration = selectedServices.reduce((sum, s) => sum + Number(s.durationMinutes || 30), 0);

  // Customer OTP Registration & Login
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.name.trim() || !regForm.phone.trim()) {
      setAuthError("برجاء إدخال الاسم ورقم الهاتف");
      return;
    }

    try {
      setAuthLoading(true);
      setAuthError("");
      const res = await fetch("/api/auth/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REGISTER",
          name: regForm.name,
          phone: regForm.phone,
          email: regForm.email,
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (regForm.email.trim()) {
          setAuthStep("OTP");
          setAuthSuccessMsg(`تم إرسال كود التفعيل إلى ${regForm.email}`);
        } else {
          // Direct verified if phone-only quick registration
          const custObj = {
            id: data.customerId,
            name: regForm.name.trim(),
            phone: data.phone,
            email: data.email || null,
          };
          localStorage.setItem("steve_customer", JSON.stringify(custObj));
          setCustomer(custObj);
          setShowAuthModal(false);
          showToast("success", `أهلاً بك في صالون ستيف يا ${custObj.name} ✂️`);
        }
      } else {
        setAuthError(data.error || "تعذر إرسال رمز التفعيل");
      }
    } catch {
      setAuthError("تعذر الاتصال بالخادم");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode.trim()) {
      setAuthError("أدخل رمز التحقق المرسل لبريدك");
      return;
    }
    try {
      setAuthLoading(true);
      setAuthError("");
      const res = await fetch("/api/auth/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "VERIFY_OTP",
          phone: regForm.phone,
          code: otpCode,
        }),
      });
      const data = await res.json();
      if (data.success && data.customer) {
        localStorage.setItem("steve_customer", JSON.stringify(data.customer));
        setCustomer(data.customer);
        setShowAuthModal(false);
        setAuthStep("INPUT");
        setOtpCode("");
        showToast("success", `تم تفعيل حسابك بنجاح! أهلاً بك يا ${data.customer.name} 👑`);
      } else {
        setAuthError(data.error || "رمز التحقق غير صحيح");
      }
    } catch {
      setAuthError("خطأ في التحقق من الكود");
    } finally {
      setAuthLoading(false);
    }
  };

  const executeCustomerLogout = () => {
    localStorage.removeItem("steve_customer");
    localStorage.removeItem("basha_customer");
    setCustomer(null);
    setShowCustomerMenu(false);
    setShowLogoutModal(false);
    showToast("info", "تم تسجيل خروجك بنجاح 🚪");
  };

  // Fetch Customer Bookings History
  const handleOpenMyBookings = async () => {
    setShowCustomerMenu(false);
    setShowMyBookingsModal(true);
    if (!customer?.id) return;
    try {
      setLoadingMyBookings(true);
      const res = await fetch(`/api/bookings?customerId=${customer.id}`);
      const data = await res.json();
      if (data.success) setMyBookings(data.bookings || []);
    } catch {} finally {
      setLoadingMyBookings(false);
    }
  };

  // Confirm Online Booking
  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSelectedDateDayOff) {
      showToast("error", settings?.dayOffMessage || "يوم الإثنين عطلة أسبوعية لصالون ستيف ✂️");
      return;
    }

    const activeCustomerName = customer?.name || regForm.name;
    const activeCustomerPhone = customer?.phone || regForm.phone;

    if (!activeCustomerName.trim() || !activeCustomerPhone.trim()) {
      showToast("error", "يرجى إدخال الاسم ورقم الهاتف لتأكيد الحجز");
      return;
    }

    if (selectedServices.length === 0) {
      showToast("error", "برجاء اختيار خدمة واحدة على الأقل أو باقة");
      return;
    }

    try {
      setSubmittingBooking(true);
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: customer?.id || null,
          customerName: activeCustomerName.trim(),
          customerPhone: activeCustomerPhone.trim(),
          customerEmail: customer?.email || regForm.email || null,
          branchId: selectedBranchId || branches[0]?.id,
          specialistId: selectedSpecialistId || null,
          serviceIds: selectedServices,
          bookingDate: selectedDate,
          timeSlot: selectedTimeSlot,
          notes,
        }),
      });

      const data = await res.json();
      if (data.success && data.booking) {
        // Save customer locally if guest booked directly
        if (!customer && data.booking.customer) {
          localStorage.setItem("steve_customer", JSON.stringify(data.booking.customer));
          setCustomer(data.booking.customer);
        }
        setConfirmedBooking(data.booking);
        setSelectedServices([]);
        setNotes("");
        setShowBookingModal(false);
        showToast("success", `تم تسجيل حجزك رقم #${data.booking.bookingNumber} بنجاح! 🎉`);
      } else {
        showToast("error", data.error || "تعذر إتمام الحجز");
      }
    } catch {
      showToast("error", "حدث خطأ في الاتصال أثناء الحجز");
    } finally {
      setSubmittingBooking(false);
    }
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div
      className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-amber-500 selection:text-white"
      dir="rtl"
    >
      {/* Floating VIP Toast */}
      {pageToast && (
        <div
          className={`fixed top-20 left-1/2 -translate-x-1/2 z-[100] px-5 py-3 rounded-2xl shadow-2xl border text-xs font-black flex items-center gap-2.5 animate-fade-in ${
            pageToast.type === "success"
              ? "bg-emerald-600 text-white border-emerald-400"
              : pageToast.type === "error"
              ? "bg-rose-600 text-white border-rose-400"
              : "bg-slate-900 text-white border-slate-700"
          }`}
        >
          {pageToast.type === "success" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          {pageToast.type === "error" && <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{pageToast.message}</span>
        </div>
      )}

      {/* ================================================================
          1. ARCHITECTURAL WHITE TOP NAVBAR
         ================================================================ */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 py-2.5 flex items-center justify-between gap-3">
          {/* Brand Crest & Name */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full overflow-hidden border border-amber-500/40 bg-white shadow-sm p-0.5 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/steve-logo.jpg" alt="STEVE" className="w-full h-full object-cover rounded-full" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  صالون ستيف
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-black">
                  VIP
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-bold hidden sm:block">
                STEVE GENTLEMEN&apos;S STUDIO • حدائق القبة
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-xs font-bold text-slate-600">
            <button onClick={() => scrollToSection("hero")} className="hover:text-amber-700 transition cursor-pointer">
              الرئيسية
            </button>
            <button onClick={() => scrollToSection("offers")} className="hover:text-amber-700 transition cursor-pointer">
              العروض والباقات
            </button>
            <button onClick={() => scrollToSection("barbers")} className="hover:text-amber-700 transition cursor-pointer">
              فريق المصففين
            </button>
            <button onClick={() => scrollToSection("services")} className="hover:text-amber-700 transition cursor-pointer">
              قائمة الخدمات ({services.length})
            </button>
            <Link href="/careers" className="hover:text-amber-700 transition flex items-center gap-1">
              <Briefcase className="w-3.5 h-3.5 text-amber-600" />
              <span>التوظيف</span>
            </Link>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {/* Smart Card & QR Page Link */}
            <Link
              href="/card"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-bold transition"
              title="الكارت الذكي وبوستر QR وتثبيت التطبيق"
            >
              <QrCode className="w-4 h-4 text-amber-700" />
              <span className="hidden xl:inline">كارت ستيف QR</span>
            </Link>

            {/* Quick Print Poster Modal Button */}
            <button
              onClick={() => setShowQrModal(true)}
              className="hidden lg:flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold transition cursor-pointer"
              title="طباعة بوستر الـ 3 أكواد"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span className="hidden xl:inline">بوستر</span>
            </button>

            {/* Desktop Shortcut Download */}
            <a
              href="/api/desktop-installer"
              download="Install-SteveSalon.bat"
              className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-bold transition"
              title="تنزيل أيقونة تشغيل الصالون على سطح المكتب"
            >
              <Monitor className="w-4 h-4 text-amber-700" />
              <span className="hidden xl:inline">أيقونة الديسكتوب</span>
            </a>

            {/* Quick Install Mobile App trigger */}
            <button
              onClick={() => window.dispatchEvent(new Event("trigger-steve-pwa-install"))}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold transition cursor-pointer"
            >
              <Smartphone className="w-4 h-4 text-amber-700" />
              <span className="hidden xl:inline">تطبيق الهاتف</span>
            </button>

            {/* Customer Profile / Login Button */}
            {customer ? (
              <div className="relative">
                <button
                  onClick={() => setShowCustomerMenu(!showCustomerMenu)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-black transition cursor-pointer"
                >
                  <User className="w-4 h-4 text-emerald-700" />
                  <span className="max-w-[90px] truncate">{customer.name}</span>
                </button>

                {showCustomerMenu && (
                  <div className="absolute left-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200 shadow-2xl p-2 space-y-1 z-50">
                    <div className="px-3 py-2 border-b border-slate-100">
                      <p className="text-xs font-black text-slate-900">{customer.name}</p>
                      <p className="text-[11px] font-mono text-slate-500">{customer.phone}</p>
                    </div>
                    <button
                      onClick={handleOpenMyBookings}
                      className="w-full text-right px-3 py-2 rounded-xl hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-2 cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 text-amber-600" />
                      <span>مواعيدي وحجوزاتي</span>
                    </button>
                    <button
                      onClick={() => setShowLogoutModal(true)}
                      className="w-full text-right px-3 py-2 rounded-xl hover:bg-rose-50 text-xs font-bold text-rose-700 flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>تسجيل الخروج</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-bold transition cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-amber-700" />
                <span className="hidden sm:inline">حسابي</span>
              </button>
            )}

            {/* Primary Book CTA */}
            <button
              onClick={() => setShowBookingModal(true)}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs shadow-md shadow-slate-900/15 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              <span>احجز الآن</span>
              {selectedServices.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black">
                  {selectedServices.length}
                </span>
              )}
            </button>

            {/* Staff Portal Login Link */}
            <Link
              href="/login"
              className="hidden sm:flex items-center gap-1 px-2.5 py-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 text-[11px] font-bold transition"
              title="بوابة الإدارة والكاشير والمنسق"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>الإدارة</span>
            </Link>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-700 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-100 p-4 space-y-2 shadow-lg">
            <button onClick={() => scrollToSection("offers")} className="block w-full text-right py-2 px-3 rounded-xl hover:bg-slate-50 text-xs font-bold text-slate-800">
              العروض والباقات الملكية
            </button>
            <button onClick={() => scrollToSection("barbers")} className="block w-full text-right py-2 px-3 rounded-xl hover:bg-slate-50 text-xs font-bold text-slate-800">
              كراسي الحلاقة والمصففين
            </button>
            <button onClick={() => scrollToSection("services")} className="block w-full text-right py-2 px-3 rounded-xl hover:bg-slate-50 text-xs font-bold text-slate-800">
              قائمة الخدمات ({services.length})
            </button>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
              <Link href="/card" onClick={() => setMobileMenuOpen(false)} className="flex-1 py-2 px-3 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold flex items-center justify-center gap-1.5">
                <QrCode className="w-4 h-4 text-amber-700" />
                كارت QR &amp; PWA
              </Link>
              <a href="/api/desktop-installer" download="Install-SteveSalon.bat" className="flex-1 py-2 px-3 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5">
                <Monitor className="w-4 h-4 text-amber-700" />
                للكمبيوتر
              </a>
              <Link href="/careers" className="flex-1 py-2 px-3 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5">
                <Briefcase className="w-4 h-4" />
                التوظيف
              </Link>
              <Link href="/login" className="flex-1 py-2 px-3 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                دخول الطاقم
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Upcoming Appointment Live Banner */}
      {activeAppointmentReminder && (
        <div className="bg-amber-50 border-b border-amber-200 py-2.5 px-4">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-black text-amber-900">
              <Bell className="w-4 h-4 text-amber-600 animate-bounce" />
              <span>
                لديك موعد حجز اليوم (#{activeAppointmentReminder.bookingNumber}) الساعة{" "}
                <span className="font-mono text-amber-700">{activeAppointmentReminder.timeSlot}</span>
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white border border-amber-200 text-amber-800 font-bold text-[11px]">
              الحالة:{" "}
              {activeAppointmentReminder.status === "CONFIRMED" ? "مؤكد من المنسق ✅" : "قيد التأكيد ⏳"}
            </span>
          </div>
        </div>
      )}

      {/* ================================================================
          2. EDITORIAL BRIGHT WHITE HERO SECTION
         ================================================================ */}
      <section id="hero" className="relative bg-white border-b border-slate-200/80 overflow-hidden">
        {/* Soft Sunlit Marble Gradient Glow */}
        <div className="absolute -top-24 -right-24 w-[500px] h-[500px] rounded-full bg-amber-100/50 blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-[500px] h-[500px] rounded-full bg-slate-100 blur-[120px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Right Column: Typography & Studio Information */}
          <div className="lg:col-span-6 space-y-6 text-right">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>حدائق القبة • دير الملاك • تجربة العناية الرجالية المتكاملة</span>
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 leading-[1.2] tracking-tight">
                أناقة الرجل العصري تبدأ في{" "}
                <span className="gold-gradient-text">صالون ستيف</span>
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl font-medium">
                استوديو متكامل للحلاقة الكلاسيكية والتدريج العالمي، رسم اللحية بالبخار، جلسات الهيدرافيشال والعناية بالبشرة، معالجات الكافيار والبروتين، والحمام المغربي والتركي الملكي — بإشراف نخبة من أمهر المتخصصين في قلب حدائق القبة.
              </p>
            </div>

            {/* Verified Location & Working Hours Info Box */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-amber-700 shrink-0 shadow-sm">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] font-black text-slate-900">العنوان في حدائق القبة</p>
                  <p className="text-[11px] text-slate-600 leading-snug mt-0.5">{salonAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-emerald-700 shrink-0 shadow-sm">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] font-black text-slate-900">مواعيد العمل الرسمية</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    الثلاثاء - الأحد: <strong className="text-slate-900">1:00 م – 1:00 ص</strong>
                  </p>
                  <p className="text-[10px] font-bold text-rose-600">الإثنين: العطلة الأسبوعية</p>
                </div>
              </div>
            </div>

            {/* Action CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => scrollToSection("services")}
                className="px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs sm:text-sm flex items-center gap-2 shadow-xl shadow-slate-900/15 active:scale-95 transition cursor-pointer"
              >
                <Scissors className="w-4 h-4 text-amber-400" />
                <span>استكشف الخدمات واحجز موعدك</span>
              </button>

              <a
                href={`https://wa.me/2${salonWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-black text-xs sm:text-sm flex items-center gap-2 transition"
              >
                <Phone className="w-4 h-4 text-emerald-600" />
                <span className="font-mono">{salonPhone}</span>
              </a>

              <Link
                href="/card"
                className="px-4 py-3.5 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 font-black text-xs flex items-center gap-1.5 shadow-sm transition"
              >
                <QrCode className="w-4 h-4 text-amber-700" />
                <span>كارت ستيف &amp; QR وتثبيت التطبيق</span>
              </Link>

              <a
                href="/api/desktop-installer"
                download="Install-SteveSalon.bat"
                className="px-4 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs flex items-center gap-1.5 shadow-sm transition"
              >
                <Monitor className="w-4 h-4 text-amber-600" />
                <span>أيقونة الديسكتوب</span>
              </a>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs flex items-center gap-1.5 shadow-sm transition"
              >
                <MapPin className="w-4 h-4 text-amber-600" />
                <span>الموقع على خرائط جوجل</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            </div>
          </div>

          {/* Left Column: Clean White Architectural Photo Showcase */}
          <div className="lg:col-span-6 relative">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {/* Primary Tall Photo */}
              <div className="col-span-1 row-span-2 relative rounded-3xl overflow-hidden border border-slate-200 shadow-xl bg-white aspect-[3/4]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/services/steve/precision-haircut.jpg"
                  alt="قص الشعر الكلاسيك والتدريج في صالون ستيف"
                  className="w-full h-full object-cover hover:scale-105 transition duration-700"
                />
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent text-white">
                  <span className="text-[10px] font-black text-amber-300">STEVE SIGNATURE</span>
                  <p className="text-xs font-black">قص وتدريج الشعر العالمي</p>
                </div>
              </div>

              {/* Top Right Photo */}
              <div className="relative rounded-3xl overflow-hidden border border-slate-200 shadow-lg bg-white aspect-[4/3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/services/steve/steam-beard-sculpt.jpg"
                  alt="رسم وتحديد الذقن بالبخار"
                  className="w-full h-full object-cover hover:scale-105 transition duration-700"
                />
                <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-slate-950/80 to-transparent text-white">
                  <p className="text-[11px] font-black">تحديد اللحية بالبخار والموس</p>
                </div>
              </div>

              {/* Bottom Right Photo */}
              <div className="relative rounded-3xl overflow-hidden border border-slate-200 shadow-lg bg-white aspect-[4/3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/services/steve/hydrafacial-royal.jpg"
                  alt="تنظيف البشرة هيدرافيشال"
                  className="w-full h-full object-cover hover:scale-105 transition duration-700"
                />
                <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-slate-950/80 to-transparent text-white">
                  <p className="text-[11px] font-black">جلسات الهيدرافيشال والعناية</p>
                </div>
              </div>
            </div>

            {/* Floating Live Chair Status Pill */}
            <div className="mt-4 bg-white border border-slate-200 rounded-2xl p-3.5 shadow-lg flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full overflow-hidden border border-amber-400/50 bg-white p-0.5 shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/steve-logo.jpg" alt="STEVE" className="w-full h-full object-cover rounded-full" />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">حالة الكراسي الآن بفرع حدائق القبة</p>
                  <p className="text-[11px] text-emerald-700 font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    <span>
                      متاح الآن {specialists.filter((s) => s.status === "AVAILABLE").length} من أصل{" "}
                      {specialists.length} كراسي جاهزة لاستقبالك
                    </span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => scrollToSection("barbers")}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs shrink-0 transition cursor-pointer"
              >
                عرض الكراسي
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          3. DESKTOP & MOBILE PWA INSTALLER BANNER
         ================================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <PwaInstallButton variant="banner" />
      </section>

      {/* ================================================================
          4. ROYAL OFFERS & PACKAGES SECTION
         ================================================================ */}
      {offers.length > 0 && (
        <section id="offers" className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-black mb-2">
                <Flame className="w-3.5 h-3.5 text-amber-600" />
                <span>باقات التوفير والعرسان VIP</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                عروض وباكدجات صالون ستيف الحصرية
              </h2>
            </div>
            <p className="text-xs text-slate-500 max-w-md font-medium">
              اختر الباقة المناسبة لك وأضفها مباشرة إلى موعد الحجز بخصومات حصرية على الحجز الأونلاين.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {offers.map((offer) => {
              let features: string[] = [];
              try {
                features = JSON.parse(offer.features || "[]");
              } catch {
                features = [];
              }
              return (
                <div
                  key={offer.id}
                  className="bg-white border border-slate-200 hover:border-amber-500/60 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={offer.image || "/offers/steve-signature-combo.jpg"}
                        alt={offer.titleAr}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      {offer.badge && (
                        <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-slate-900/90 text-amber-400 text-[10px] font-black shadow-md">
                          {offer.badge}
                        </span>
                      )}
                      {offer.discountPercent && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-black shadow-md">
                          خصم {offer.discountPercent}%
                        </span>
                      )}
                    </div>

                    <div className="p-5 space-y-3">
                      <h3 className="text-base font-black text-slate-900 leading-snug">
                        {offer.titleAr}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {offer.description}
                      </p>

                      {features.length > 0 && (
                        <ul className="space-y-1.5 pt-2 border-t border-slate-100">
                          {features.slice(0, 4).map((f, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-[11px] text-slate-700 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="p-5 pt-0 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-black text-slate-900 font-mono">
                          {offer.price} <span className="text-xs font-bold text-slate-600">ج.م</span>
                        </span>
                        {offer.oldPrice && (
                          <span className="text-xs text-slate-400 line-through font-mono">
                            {offer.oldPrice} ج.م
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleBookOffer(offer)}
                      className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs flex items-center gap-1.5 shadow-md transition cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      <span>احجز الباقة</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ================================================================
          5. MASTER BARBERS & LIVE CHAIRS SECTION
         ================================================================ */}
      <section id="barbers" className="bg-white border-y border-slate-200/80 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-black mb-2">
                <Crown className="w-3.5 h-3.5 text-emerald-600" />
                <span>توزيع الكراسي المباشر والحي</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                نخبة مصففي وخبراء صالون ستيف
              </h2>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              اختر المصفف المفضل لديك للحجز، أو اتركها &quot;أول كرسي متاح&quot; لتنسيق فوري من منسق الصالة.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {specialists.map((spec) => {
              const isSelected = selectedSpecialistId === spec.id;
              const isAvail = spec.status === "AVAILABLE";
              return (
                <div
                  key={spec.id}
                  onClick={() => setSelectedSpecialistId(isSelected ? "" : spec.id)}
                  className={`rounded-3xl p-4 border transition-all duration-300 cursor-pointer flex flex-col justify-between gap-4 ${
                    isSelected
                      ? "bg-amber-50/70 border-amber-500 ring-2 ring-amber-500/20 shadow-lg"
                      : "bg-slate-50/60 border-slate-200 hover:bg-white hover:border-amber-400 hover:shadow-md"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden border border-slate-200 bg-white shrink-0 shadow-sm">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={spec.photo || "/steve-logo.jpg"}
                        alt={spec.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-900 text-amber-400">
                          كرسي #{spec.chairNumber}
                        </span>
                        <span className="flex items-center gap-0.5 text-[11px] font-black text-amber-600">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          {spec.rating?.toFixed(1) || "5.0"}
                        </span>
                      </div>
                      <h3 className="text-sm font-black text-slate-900 mt-1.5 truncate">{spec.name}</h3>
                      <p className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">{spec.title}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-200/70">
                    <span
                      className={`text-[10px] font-black px-2.5 py-1 rounded-full border ${
                        isAvail
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : spec.status === "WITH_CLIENT"
                          ? "bg-amber-50 text-amber-800 border-amber-200"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {isAvail ? "متاح الآن 🟢" : spec.status === "WITH_CLIENT" ? "مشغول بعميل 🟡" : "في استراحة"}
                    </span>

                    <span className="text-xs font-black text-amber-700">
                      {isSelected ? "مختار للحجز ✓" : "اختر للحجز ←"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          6. INTERACTIVE 37-SERVICE CATALOG
         ================================================================ */}
      <section id="services" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-amber-400 text-[11px] font-black mb-2">
              <Scissors className="w-3.5 h-3.5" />
              <span>قائمة الأسعار والخدمات الكاملة</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              خدمات العناية الرجالية والسبا ({visibleServices.length})
            </h2>
          </div>

          {selectedServices.length > 0 && (
            <button
              onClick={() => setShowBookingModal(true)}
              className="px-5 py-2.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow-lg flex items-center gap-2 transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>تم اختيار {selectedServices.length} خدمة ({totalAmount} ج.م) — تأكيد الحجز</span>
            </button>
          )}
        </div>

        {/* Clean Horizontal Category Pills */}
        <div className="flex flex-wrap gap-2 pb-2">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveCategory(tab.key)}
              className={`px-4 py-2 rounded-2xl text-xs font-black transition cursor-pointer border ${
                activeCategory === tab.key
                  ? "bg-slate-900 text-white border-slate-900 shadow-md"
                  : "bg-white text-slate-700 border-slate-200 hover:border-amber-400 hover:text-amber-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Services Grid */}
        {loading ? (
          <div className="py-16 text-center text-slate-500 text-sm font-bold flex flex-col items-center gap-3">
            <RefreshCw className="w-7 h-7 animate-spin text-amber-600" />
            <span>جاري تحميل قائمة خدمات صالون ستيف...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleServices.map((srv) => {
              const isSelected = selectedServices.some((s) => s.id === srv.id);
              return (
                <div
                  key={srv.id}
                  onClick={() => toggleService(srv)}
                  className={`bg-white rounded-3xl overflow-hidden border transition-all duration-300 cursor-pointer flex flex-col justify-between group ${
                    isSelected
                      ? "border-amber-500 ring-2 ring-amber-500/20 shadow-lg"
                      : "border-slate-200 hover:border-amber-400 hover:shadow-md"
                  }`}
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={srv.image || "/services/steve/precision-haircut.jpg"}
                        alt={srv.nameAr}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-slate-900 font-mono font-black text-xs shadow-sm border border-slate-200">
                        {srv.price} ج.م
                      </span>
                      <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full bg-slate-900/80 text-white text-[10px] font-bold flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-400" />
                        {srv.durationMinutes} دقيقة
                      </span>
                    </div>

                    <div className="p-4 space-y-1.5">
                      <h3 className="text-sm font-black text-slate-900 leading-snug group-hover:text-amber-800 transition">
                        {srv.nameAr}
                      </h3>
                      {srv.nameEn && (
                        <p className="text-[10px] font-mono text-slate-400 uppercase">{srv.nameEn}</p>
                      )}
                      {srv.description && (
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 pt-1">
                          {srv.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2 flex items-center justify-between border-t border-slate-100">
                    <span className="text-xs font-black text-amber-700 font-mono">{srv.price} ج.م</span>
                    <span
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition ${
                        isSelected
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "bg-slate-100 text-slate-800 group-hover:bg-slate-900 group-hover:text-white"
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>مختارة للحجز</span>
                        </>
                      ) : (
                        <span>+ اختر الخدمة</span>
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ================================================================
          7. CAREERS & CREW PORTAL BANNER
         ================================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">
                انضم لفريق المحترفين في صالون ستيف بحدائق القبة 💼
              </h3>
              <p className="text-xs text-slate-600 mt-1 max-w-xl leading-relaxed">
                نبحث دائماً عن أمهر الحلاقين ومصففي الشعر وخبراء العناية بالبشرة والمساج ومنسقي الاستقبال. قدّم طلبك إلكترونياً الآن وسيتم مراجعته فوراً.
              </p>
            </div>
          </div>

          <Link
            href="/careers"
            className="w-full md:w-auto px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs flex items-center justify-center gap-2 shadow-md shrink-0 transition"
          >
            <span>التقديم للوظائف</span>
            <ChevronLeft className="w-4 h-4 text-amber-400" />
          </Link>
        </div>
      </section>

      {/* ================================================================
          8. ARCHITECTURAL WHITE FOOTER
         ================================================================ */}
      <footer className="bg-white border-t border-slate-200 py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-amber-500/40 bg-white p-0.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/steve-logo.jpg" alt="STEVE" className="w-full h-full object-cover rounded-full" />
            </div>
            <div>
              <p className="font-black text-slate-900">صالون ستيف للرجال VIP • حدائق القبة</p>
              <p className="text-[11px] text-slate-500">{salonAddress}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-bold">
            <Link href="/card" className="hover:text-amber-700 flex items-center gap-1">
              <QrCode className="w-4 h-4 text-amber-600" />
              <span>الكارت الذكي &amp; PWA</span>
            </Link>
            <button onClick={() => setShowQrModal(true)} className="hover:text-amber-700 cursor-pointer flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>بوستر QR</span>
            </button>
            <a href="/api/desktop-installer" download="Install-SteveSalon.bat" className="hover:text-amber-700 flex items-center gap-1">
              <Download className="w-4 h-4 text-amber-600" />
              <span>نسخة سطح المكتب</span>
            </a>
            <Link href="/login" className="hover:text-slate-900 flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-slate-500" />
              <span>بوابة الموظفين</span>
            </Link>
          </div>
        </div>

        {/* Orca Tech Official Signature Bottom Bar */}
        <div className="max-w-7xl mx-auto mt-6 pt-5 border-t border-slate-100 text-center space-y-1.5">
          <p className="text-xs text-slate-500 font-bold">
            جميع الحقوق محفوظة © {new Date().getFullYear()} لـ{" "}
            <span className="text-slate-900 font-black">صالون ستيف للرجال VIP — حدائق القبة</span>
          </p>
          <p className="text-[11px] text-slate-600 font-medium">
            تصميم وتطوير المنظومة الذكية:{" "}
            <strong className="text-slate-950 font-black">م / حمزة عباس</strong> — شركة{" "}
            <strong className="text-amber-700 font-black">
              أوركا للحلول البرمجية والذكاء الاصطناعي (Orca Tech) 🐬
            </strong>
          </p>
          <p className="text-[11px] text-amber-700 font-mono font-black">
            خدمة الدعم الفني المباشر وتطوير الأنظمة: 01018671000
          </p>
        </div>
      </footer>

      {/* ================================================================
          STICKY BOTTOM BOOKING CART BAR
         ================================================================ */}
      {selectedServices.length > 0 && !showBookingModal && (
        <div className="fixed bottom-4 left-4 right-4 z-40 max-w-3xl mx-auto bg-slate-900 text-white rounded-2xl p-3.5 sm:px-6 shadow-2xl border border-amber-400/40 flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center shrink-0">
              {selectedServices.length}
            </div>
            <div>
              <p className="text-xs font-black text-white">
                {selectedServices.length} خدمات مختارة • الإجمالي{" "}
                <span className="text-amber-400 font-mono">{totalAmount} ج.م</span>
              </p>
              <p className="text-[10px] text-slate-300">المدة التقريبية: {totalDuration} دقيقة</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedServices([])}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
            >
              إفراغ
            </button>
            <button
              onClick={() => setShowBookingModal(true)}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md cursor-pointer"
            >
              تحديد الموعد وتأكيد الحجز ←
            </button>
          </div>
        </div>
      )}

      {/* ================================================================
          MODAL: COMPLETE ONLINE BOOKING
         ================================================================ */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl p-5 sm:p-7 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900">
                    تأكيد حجز موعدك في صالون ستيف VIP
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    2 شارع أحمد عيسى، دير الملاك، حدائق القبة
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowBookingModal(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitBooking} className="space-y-4">
              {/* Guest Details if not signed in */}
              {!customer ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">الاسم الكريم *</label>
                    <input
                      type="text"
                      required
                      value={regForm.name}
                      onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                      placeholder="مثال: أحمد محمد"
                      className="w-full py-2.5 px-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">رقم الهاتف / الواتساب *</label>
                    <input
                      type="tel"
                      required
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                      placeholder="01xxxxxxxxx"
                      className="w-full py-2.5 px-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                  <span className="font-black text-emerald-900">
                    الحجز باسم: {customer.name} ({customer.phone})
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700">حساب موثق ✓</span>
                </div>
              )}

              {/* Date & Barber Choice */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">تاريخ الحجز *</label>
                  <input
                    type="date"
                    required
                    value={selectedDate}
                    min={getDefaultBookingDate()}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono focus:bg-white focus:outline-none focus:border-amber-500"
                  />
                  {isSelectedDateDayOff && (
                    <p className="text-[11px] font-bold text-rose-600 mt-1">
                      ⚠️ يوم الإثنين عطلة أسبوعية — برجاء اختيار يوم آخر (الثلاثاء - الأحد).
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">اختيار المصفف / الكرسي</label>
                  <select
                    value={selectedSpecialistId}
                    onChange={(e) => setSelectedSpecialistId(e.target.value)}
                    className="w-full py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="">أول كرسي متاح (تنسيق سريع ⚡)</option>
                    {specialists.map((s) => (
                      <option key={s.id} value={s.id}>
                        كرسي #{s.chairNumber} — {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Time Slots */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">
                  اختر الساعة المناسبة (1:00 ظهراً – 1:00 صباحاً):
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 max-h-40 overflow-y-auto p-1">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      type="button"
                      key={slot}
                      onClick={() => setSelectedTimeSlot(slot)}
                      className={`py-2 px-1 rounded-xl text-[11px] font-mono font-bold border transition cursor-pointer ${
                        selectedTimeSlot === slot
                          ? "bg-slate-900 text-amber-400 border-slate-900 shadow-sm"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-400"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Services Summary */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-black text-slate-900">
                  <span>الخدمات والباقات المختارة ({selectedServices.length}):</span>
                  <span className="text-amber-700 font-mono text-sm">{totalAmount} ج.م</span>
                </div>
                {selectedServices.length === 0 ? (
                  <p className="text-xs text-rose-600 font-bold">
                    لم تختر أي خدمة بعد — أغلق هذه النافذة واختر من قائمة الخدمات أولاً.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedServices.map((s) => (
                      <span
                        key={s.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-[11px] font-bold text-slate-800"
                      >
                        <span>{s.nameAr}</span>
                        <span className="text-amber-700 font-mono">({s.price}ج)</span>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedServices((prev) => prev.filter((item) => item.id !== s.id))
                          }
                          className="text-rose-500 hover:text-rose-700 cursor-pointer"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">ملاحظات إضافية (اختياري)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثال: أريد تدرج معين أو حلاقة سريعة"
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                disabled={submittingBooking || selectedServices.length === 0 || isSelectedDateDayOff}
                className="w-full py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xl disabled:opacity-50 cursor-pointer transition"
              >
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>{submittingBooking ? "جاري تأكيد الحجز..." : "تأكيد وإرسال طلب الحجز فوراً ✂️"}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================
          MODAL: BOOKING CONFIRMATION RECEIPT
         ================================================================ */}
      {confirmedBooking && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">تم استلام حجزك بنجاح! ✂️</h3>
              <p className="text-xs text-slate-500 mt-1">رقم الحجز المرجعي الخاص بك:</p>
              <div className="mt-2 inline-block px-5 py-2 rounded-2xl bg-slate-900 text-amber-400 font-mono font-black text-lg tracking-wider">
                {confirmedBooking.bookingNumber}
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-right text-xs space-y-2 text-slate-700">
              <p>
                <strong>التاريخ والوقت:</strong>{" "}
                <span className="font-mono text-slate-900">
                  {confirmedBooking.bookingDate} • {confirmedBooking.timeSlot}
                </span>
              </p>
              <p>
                <strong>العنوان:</strong> {salonAddress}
              </p>
              <p>
                <strong>الإجمالي التقديري:</strong>{" "}
                <span className="font-mono font-black text-amber-700">{confirmedBooking.totalAmount} ج.م</span>
              </p>
            </div>

            <div className="flex gap-2">
              <a
                href={`https://wa.me/2${salonWhatsapp}?text=${encodeURIComponent(
                  `مرحباً صالون ستيف، قمت بعمل حجز أونلاين برقم (${confirmedBooking.bookingNumber}) ليوم ${confirmedBooking.bookingDate} الساعة ${confirmedBooking.timeSlot}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center justify-center gap-1.5"
              >
                <Phone className="w-4 h-4" />
                <span>إرسال تأكيد واتساب</span>
              </a>
              <button
                onClick={() => setConfirmedBooking(null)}
                className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs cursor-pointer"
              >
                تم
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================
          MODAL: CUSTOMER OTP REGISTRATION / LOGIN
         ================================================================ */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">حساب عملاء صالون ستيف VIP</h3>
              <button
                onClick={() => setShowAuthModal(false)}
                className="p-1.5 rounded-xl bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                {authError}
              </div>
            )}
            {authSuccessMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                {authSuccessMsg}
              </div>
            )}

            {authStep === "INPUT" ? (
              <form onSubmit={handleSendOtp} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">الاسم الكريم *</label>
                  <input
                    type="text"
                    required
                    value={regForm.name}
                    onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                    className="w-full py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900"
                    placeholder="اكتب اسمك"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">رقم الهاتف / الواتساب *</label>
                  <input
                    type="tel"
                    required
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    className="w-full py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono"
                    placeholder="01xxxxxxxxx"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">البريد الإلكتروني (اختياري لرمز OTP)</label>
                  <input
                    type="email"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    className="w-full py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono"
                    placeholder="name@example.com"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs cursor-pointer"
                >
                  {authLoading ? "جاري المتابعة..." : "متابعة وتسجيل الحساب"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3">
                <p className="text-xs text-slate-600">أدخل الكود المرسل إلى بريدك الإلكتروني:</p>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full py-3 px-4 rounded-xl bg-slate-50 border border-slate-200 text-center font-mono text-lg font-black tracking-widest text-slate-900"
                  placeholder="000000"
                />
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-2xl bg-slate-900 text-white font-black text-xs cursor-pointer"
                >
                  {authLoading ? "جاري التحقق..." : "تأكيد الكود"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ================================================================
          MODAL: MY BOOKINGS HISTORY
         ================================================================ */}
      {showMyBookingsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">سجل حجوزاتي في صالون ستيف</h3>
              <button
                onClick={() => setShowMyBookingsModal(false)}
                className="p-1.5 rounded-xl bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {loadingMyBookings ? (
              <p className="text-center text-xs text-slate-500 py-6">جاري التحميل...</p>
            ) : myBookings.length === 0 ? (
              <p className="text-center text-xs text-slate-500 py-6">لا توجد حجوزات سابقة حتى الآن.</p>
            ) : (
              <div className="space-y-3">
                {myBookings.map((b) => (
                  <div key={b.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <div className="flex items-center justify-between font-black text-slate-900">
                      <span className="font-mono text-amber-700">#{b.bookingNumber}</span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px]">
                        {b.status}
                      </span>
                    </div>
                    <p className="text-slate-600">
                      {b.bookingDate} الساعة <span className="font-mono font-bold">{b.timeSlot}</span>
                    </p>
                    <p className="font-mono font-black text-slate-900">{b.totalAmount} ج.م</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Logout Confirmation */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-sm p-6 shadow-2xl text-center space-y-4">
            <h3 className="text-base font-black text-slate-900">هل تريد تسجيل الخروج؟</h3>
            <div className="flex gap-2">
              <button
                onClick={executeCustomerLogout}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white font-black text-xs cursor-pointer"
              >
                نعم، تسجيل الخروج
              </button>
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-800 font-black text-xs cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Poster Modal */}
      <CardQRModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        phone={salonPhone}
        address={salonAddress}
      />

      {/* Live Customer Chat Widget */}
      <CustomerChatWidget
        customer={customer}
        branches={branches}
        selectedBranchId={selectedBranchId}
        hasActiveSelection={selectedServices.length > 0}
      />
    </div>
  );
}
