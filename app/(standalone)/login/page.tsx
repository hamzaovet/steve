"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  User,
  KeyRound,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  Scissors,
  Sparkles,
} from "lucide-react";
import PwaInstallButton from "@/components/PwaInstallButton";

export default function StaffLoginPage() {
  const router = useRouter();

  // Zero autofill, zero pre-filled defaults
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim() || !pin.trim()) {
      setError("برجاء إدخال اسم المستخدم وكلمة المرور ورمز الـ PIN السري");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim().toLowerCase(),
          password: password.trim(),
          pin: pin.trim(),
        }),
      });

      const data = await res.json();
      if (data.success && data.user) {
        localStorage.setItem("steve_staff_user", JSON.stringify(data.user));
        localStorage.setItem("basha_staff_user", JSON.stringify(data.user));
        localStorage.setItem("saddam_staff_user", JSON.stringify(data.user));

        if (
          data.user.role === "owner" ||
          data.user.role === "general_manager" ||
          data.user.role === "manager"
        ) {
          router.push("/admin");
        } else if (data.user.role === "cashier") {
          router.push("/pos");
        } else if (
          data.user.role === "booking_dispatcher" ||
          data.user.role === "coordinator" ||
          data.user.role === "receptionist"
        ) {
          router.push("/coordinator");
        } else if (data.user.role === "specialist") {
          router.push("/chair");
        } else {
          router.push("/admin");
        }
      } else {
        setError(data.error || "بيانات الدخول غير صحيحة");
      }
    } catch {
      setError("تعذر الاتصال بالخادم، يرجى المحاولة مرة أخرى");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-amber-50/30 text-slate-900 flex flex-col items-center justify-center p-4 font-sans selection:bg-amber-500 selection:text-white relative overflow-hidden"
      dir="rtl"
    >
      {/* Subtle Architectural Light Accents */}
      <div className="absolute w-96 h-96 bg-amber-200/30 blur-[140px] rounded-full pointer-events-none -top-20 -right-20" />
      <div className="absolute w-96 h-96 bg-slate-200/50 blur-[140px] rounded-full pointer-events-none -bottom-20 -left-20" />

      <div className="relative w-full max-w-md bg-white border border-slate-200/90 rounded-[2rem] p-6 sm:p-8 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.1)] space-y-6">
        {/* Crisp Architectural Brand Header */}
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center">
            <div
              className="w-24 h-24 rounded-full overflow-hidden border-2 border-amber-500/40 bg-white shadow-xl shadow-slate-900/5 p-1 transition hover:scale-105"
              title="صالون ستيف للرجال VIP"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/steve-logo.jpg" alt="STEVE" className="w-full h-full object-cover rounded-full" />
            </div>
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-[10px] font-black mb-1.5">
              <Sparkles className="w-3 h-3 text-amber-600" />
              <span>بوابة الدخول الآمنة للنظام</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              بوابة طاقم العمل والإدارة VIP
            </h1>
            <p className="text-xs text-amber-700 font-bold mt-1">
              صالون ستيف للرجال • حدائق القبة
            </p>
            <p className="text-[10px] text-slate-400 font-mono font-bold tracking-widest mt-0.5">
              STEVE GENTLEMEN&apos;S STUDIO
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Strict Zero-Autofill Login Form */}
        <form onSubmit={handleLogin} className="space-y-4" autoComplete="off">
          {/* Decoy hidden inputs to block browser password manager autofill */}
          <input type="text" name="prevent_autofill" autoComplete="username" className="hidden" aria-hidden="true" />
          <input type="password" name="password_fake" autoComplete="current-password" className="hidden" aria-hidden="true" />

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-amber-600" />
              <span>اسم المستخدم:</span>
            </label>
            <input
              type="text"
              name="stv_uid_no_auto"
              autoComplete="off"
              readOnly
              onFocus={(e) => e.target.removeAttribute("readonly")}
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="أدخل اسم المستخدم"
              className="w-full py-3 px-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono font-bold placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 transition"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-600" />
              <span>كلمة المرور:</span>
            </label>
            <input
              type="password"
              name="stv_pwd_no_auto"
              autoComplete="new-password"
              readOnly
              onFocus={(e) => e.target.removeAttribute("readonly")}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="أدخل كلمة المرور"
              className="w-full py-3 px-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono font-bold placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 transition"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-amber-600" />
              <span>رمز الـ PIN السري (6 أرقام):</span>
            </label>
            <input
              type="password"
              name="stv_pin_no_auto"
              autoComplete="one-time-code"
              inputMode="numeric"
              readOnly
              onFocus={(e) => e.target.removeAttribute("readonly")}
              required
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••••"
              className="w-full py-3 px-4 rounded-xl bg-slate-50 border border-slate-200 text-center text-sm text-amber-700 font-mono font-black placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 tracking-[0.4em] transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs transition flex items-center justify-center gap-2 shadow-xl shadow-slate-900/15 disabled:opacity-50 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>{loading ? "جارٍ التحقق من الصلاحيات..." : "تسجيل الدخول للمنظومة 🔒"}</span>
          </button>
        </form>

        {/* Bottom Links */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-bold text-slate-600 hover:text-amber-700 transition"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>العودة لواجهة العملاء</span>
          </Link>

          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
            <Scissors className="w-3.5 h-3.5 text-amber-600" />
            <span>STEVE VIP POS</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <PwaInstallButton />
          <a
            href="/card"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-black transition"
          >
            <span>🪪 الكارت الذكي &amp; QR</span>
          </a>
          <a
            href="/api/desktop-installer"
            download="Install-SteveSalon.bat"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold transition"
          >
            <span>💻 أيقونة الديسكتوب</span>
          </a>
        </div>

        {/* Footer Orca Tech Official Signature */}
        <div className="pt-3 border-t border-slate-100 text-center space-y-1">
          <p className="text-[10.5px] text-slate-700 font-bold">
            تصميم وتطوير: <span className="text-slate-950 font-black">م / حمزة عباس</span> — شركة{" "}
            <span className="text-amber-700 font-black">أوركا للحلول البرمجية (Orca Tech) 🐬</span>
          </p>
          <p className="text-[10px] text-amber-700 font-mono font-black">
            الدعم الفني وتطوير الأنظمة: 01018671000
          </p>
        </div>
      </div>
    </div>
  );
}
