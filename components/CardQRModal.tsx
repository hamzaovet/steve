"use client";

import React, { useState, useEffect } from "react";
import QRCode from "qrcode";
import {
  QrCode,
  X,
  Printer,
  Sparkles,
  Smartphone,
  Globe,
  Briefcase,
  Building,
  Phone,
  CheckCircle2,
  MapPin,
} from "lucide-react";

interface CardQRModalProps {
  isOpen: boolean;
  onClose: () => void;
  phone?: string;
  address?: string;
  hadayekPhone?: string;
  nasrCityPhone?: string;
  hotline?: string;
}

export default function CardQRModal({
  isOpen,
  onClose,
  phone,
  hadayekPhone,
  hotline,
  address = "2 شارع أحمد عيسى، دير الملاك، حدائق القبة، القاهرة",
}: CardQRModalProps) {
  const displayPhone = phone || hotline || hadayekPhone || "01229922695";
  const [webQr, setWebQr] = useState<string>("");
  const [appQr, setAppQr] = useState<string>("");
  const [careersQr, setCareersQr] = useState<string>("");
  const [originUrl, setOriginUrl] = useState<string>("");
  const [activeView, setActiveView] = useState<"ALL" | "CLIENT" | "CAREERS">("ALL");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const origin = window.location.origin;
      setOriginUrl(origin);

      const webUrl = `${origin}/?ref=card_qr`;
      QRCode.toDataURL(webUrl, {
        width: 320,
        margin: 2,
        color: { dark: "#0f172a", light: "#ffffff" },
      })
        .then(setWebQr)
        .catch(console.error);

      const appUrl = `${origin}/?source=steve_app_install`;
      QRCode.toDataURL(appUrl, {
        width: 320,
        margin: 2,
        color: { dark: "#0f172a", light: "#ffffff" },
      })
        .then(setAppQr)
        .catch(console.error);

      const careersUrl = `${origin}/careers`;
      QRCode.toDataURL(careersUrl, {
        width: 320,
        margin: 2,
        color: { dark: "#0f172a", light: "#ffffff" },
      })
        .then(setCareersQr)
        .catch(console.error);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 font-sans"
      dir="rtl"
    >
      <div className="relative w-full max-w-4xl bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-2xl space-y-5 max-h-[95vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="no-print absolute left-4 top-4 p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shadow-sm">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <span>كارت وبوستر الـ QR الذكي الشامل</span>
                <Sparkles className="w-4 h-4 text-amber-600 animate-pulse" />
              </h3>
              <p className="text-xs text-slate-500">
                صالون ستيف للرجال VIP: حجز المواعيد • تثبيت التطبيق • بوابة التوظيف
              </p>
            </div>
          </div>

          <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200 gap-1">
            <button
              onClick={() => setActiveView("ALL")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeView === "ALL" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              ✂️ الكارت الشامل (3 أكواد)
            </button>
            <button
              onClick={() => setActiveView("CLIENT")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeView === "CLIENT" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              🛍️ كارت العملاء
            </button>
            <button
              onClick={() => setActiveView("CAREERS")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeView === "CAREERS" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              💼 بوستر التوظيف
            </button>
          </div>
        </div>

        {/* Printable White Architectural Luxury Poster */}
        <div
          id="printable-luxury-card"
          className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-white via-slate-50 to-amber-50/30 border-2 border-amber-500/40 p-6 sm:p-8 text-center shadow-lg space-y-6"
        >
          {/* Logo Header */}
          <div className="flex flex-col items-center gap-2">
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-amber-500/50 bg-white shadow-md p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/steve-logo.jpg" alt="STEVE" className="w-full h-full object-cover rounded-full" />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                صالون ستيف للرجال VIP
              </h2>
              <p className="text-xs sm:text-sm text-amber-700 font-bold tracking-wider uppercase font-mono">
                STEVE GENTLEMEN&apos;S STUDIO • HADAYEK EL KOBBA
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
            امسح الكود بكاميرا هاتفك للحجز المسبق، أو تحميل تطبيق الصالون، أو التقديم الفوري للعمل مع فريق ستيف ✂️
          </p>

          {/* QR Codes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch justify-center">
            {(activeView === "ALL" || activeView === "CLIENT") && (
              <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-1.5 text-amber-700 font-black text-xs">
                  <Globe className="w-4 h-4" />
                  <span>1. الحجز الأونلاين السريع</span>
                </div>
                {webQr && (
                  <div className="p-2 rounded-2xl bg-white border border-slate-200 shadow-inner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={webQr} alt="QR الحجز" className="w-36 h-36 sm:w-40 sm:h-40 object-contain" />
                  </div>
                )}
                <p className="text-[11px] text-slate-600">تصفح الخدمات والباقات واحجز كرسيك في ثوانٍ</p>
              </div>
            )}

            {(activeView === "ALL" || activeView === "CLIENT") && (
              <div className="p-4 rounded-2xl bg-white border border-emerald-200 flex flex-col items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-1.5 text-emerald-700 font-black text-xs">
                  <Smartphone className="w-4 h-4" />
                  <span>2. تثبيت تطبيق ستيف (PWA)</span>
                </div>
                {appQr && (
                  <div className="p-2 rounded-2xl bg-white border border-emerald-200 shadow-inner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={appQr} alt="QR التطبيق" className="w-36 h-36 sm:w-40 sm:h-40 object-contain" />
                  </div>
                )}
                <p className="text-[11px] text-slate-600">أضف التطبيق على شاشة موبايلك الآيفون أو الأندرويد</p>
              </div>
            )}

            {(activeView === "ALL" || activeView === "CAREERS") && (
              <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-1.5 text-slate-800 font-black text-xs">
                  <Briefcase className="w-4 h-4 text-amber-600" />
                  <span>3. بوابة التوظيف والتعيين</span>
                </div>
                {careersQr && (
                  <div className="p-2 rounded-2xl bg-white border border-slate-200 shadow-inner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={careersQr} alt="QR التوظيف" className="w-36 h-36 sm:w-40 sm:h-40 object-contain" />
                  </div>
                )}
                <p className="text-[11px] text-slate-600">مطلوب مصففين وخبراء بشرة وسكرتارية استقبال</p>
              </div>
            )}
          </div>

          {/* Address & Contact Strip */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2 font-bold">
              <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{address}</span>
            </div>
            <div className="flex items-center gap-3 font-mono font-black text-slate-900">
              <span className="inline-flex items-center gap-1 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full text-amber-800">
                <Phone className="w-3.5 h-3.5" />
                {displayPhone}
              </span>
              <span className="text-[11px] text-slate-400 hidden sm:inline">{originUrl}</span>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 font-bold pt-1">
            تطوير المنظومة الذكية: <strong className="text-slate-900">م / حمزة عباس</strong> — شركة{" "}
            <strong className="text-amber-700">أوركا للحلول البرمجية (Orca Tech) 🐬</strong> •{" "}
            <span className="font-mono">01018671000</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2.5 pt-2">
          <div className="flex items-center gap-2 text-xs text-emerald-700 font-bold">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>جاهز للطباعة أو استخدام الكارت الذكي التفاعلي</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/card"
              className="py-2.5 px-4 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-black text-xs flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-amber-700" />
              <span>صفحة الكارت الذكي (/card)</span>
            </a>
            <a
              href="/api/desktop-installer"
              download="Install-SteveSalon.bat"
              className="py-2.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs flex items-center gap-1.5"
            >
              <span>💻 أيقونة الديسكتوب</span>
            </a>
            <button
              onClick={() => window.print()}
              className="py-2.5 px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs flex items-center gap-2 shadow-lg cursor-pointer"
            >
              <Printer className="w-4 h-4 text-amber-400" />
              <span>طباعة البوستر 🖨️</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
