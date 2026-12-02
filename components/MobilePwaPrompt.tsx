"use client";

import React, { useEffect, useState } from "react";
import {
  Download,
  Share2,
  PlusSquare,
  X,
  Sparkles,
  CheckCircle2,
  Compass,
  Copy,
  Check,
  ArrowDown,
} from "lucide-react";

export default function MobilePwaPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIos, setIsIos] = useState<boolean>(false);
  const [isAndroid, setIsAndroid] = useState<boolean>(false);
  const [isInAppBrowser, setIsInAppBrowser] = useState<boolean>(false);
  const [showPrompt, setShowPrompt] = useState<boolean>(false);
  const [installedSuccess, setInstalledSuccess] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true ||
      (typeof document !== "undefined" && document.referrer.includes("android-app://"));

    const ua = window.navigator.userAgent.toLowerCase();
    const isApple =
      /iphone|ipad|ipod/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isDroid = /android/.test(ua);
    const inApp =
      /fban|fbav|instagram|threads|whatsapp|tiktok|snapchat|line|micromessenger|crios|fxios/.test(ua) ||
      (!window.navigator.userAgent.includes("Safari") && isApple);

    setIsIos(isApple);
    setIsAndroid(isDroid);
    setIsInAppBrowser(inApp);

    const urlParams = new URLSearchParams(window.location.search);
    const isFromQr =
      urlParams.get("source") === "steve_app_install" ||
      urlParams.get("source") === "basha_app_install" ||
      urlParams.get("source") === "pwa" ||
      urlParams.get("source") === "qr" ||
      urlParams.get("install") === "true";

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      if (isFromQr && !standalone) {
        setShowPrompt(true);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", () => {
      setInstalledSuccess(true);
      setShowPrompt(false);
      setDeferredPrompt(null);
      setTimeout(() => setInstalledSuccess(false), 8000);
    });

    const handleCustomTrigger = () => {
      if (standalone) {
        setInstalledSuccess(true);
        setTimeout(() => setInstalledSuccess(false), 5000);
        return;
      }
      setShowPrompt(true);
      if (deferredPrompt) {
        try {
          deferredPrompt.prompt();
        } catch {}
      }
    };

    window.addEventListener("trigger-steve-pwa-install", handleCustomTrigger);
    window.addEventListener("trigger-basha-pwa-install", handleCustomTrigger);
    document.addEventListener("trigger-steve-pwa-install", handleCustomTrigger);

    if (isFromQr && !standalone) {
      setShowPrompt(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("trigger-steve-pwa-install", handleCustomTrigger);
      window.removeEventListener("trigger-basha-pwa-install", handleCustomTrigger);
      document.removeEventListener("trigger-steve-pwa-install", handleCustomTrigger);
    };
  }, [deferredPrompt]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        if (choiceResult?.outcome === "accepted") {
          setInstalledSuccess(true);
          setShowPrompt(false);
        }
        setDeferredPrompt(null);
      } catch {}
    }
  };

  const copyPageLink = () => {
    try {
      navigator.clipboard.writeText(window.location.origin);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    } catch {}
  };

  if (!showPrompt && !installedSuccess) return null;

  return (
    <>
      {installedSuccess && (
        <div
          className="fixed top-4 left-4 right-4 z-[99999] max-w-md mx-auto p-4 rounded-3xl bg-emerald-600 text-white font-bold shadow-2xl flex items-center gap-3 animate-bounce border-2 border-emerald-400"
          dir="rtl"
        >
          <CheckCircle2 className="w-8 h-8 shrink-0 text-white" />
          <div className="text-xs">
            <p className="font-black text-sm">التطبيق مثبت وجاهز على هاتفك! ✂️</p>
            <p className="text-emerald-100 font-medium">
              أيقونة صالون ستيف موجودة الآن على شاشتك الرئيسية.
            </p>
          </div>
        </div>
      )}

      {showPrompt && (
        <div
          className="fixed inset-0 z-[99999] bg-slate-900/50 backdrop-blur-md flex items-end sm:items-center justify-center p-3 sm:p-4 no-print animate-fade-in"
          dir="rtl"
        >
          <aside
            aria-label="تثبيت تطبيق صالون ستيف على الهاتف"
            className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 text-slate-900 font-sans text-xs relative max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full overflow-hidden border border-amber-500/40 bg-white shadow-sm shrink-0 p-0.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/steve-logo.jpg" alt="ستيف VIP" className="w-full h-full object-cover rounded-full" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-base">تطبيق صالون ستيف VIP ✂️</h3>
                  <span className="inline-block mt-0.5 py-0.5 px-2 rounded-full bg-amber-50 text-amber-800 text-[10px] font-black border border-amber-200">
                    تطبيق ويب تقدمي (PWA رسمي)
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPrompt(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center shrink-0 cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              احصل على أيقونة تطبيق صالون ستيف على شاشة هاتفك لحجز المواعيد ومتابعة دورك بضغطة واحدة!
            </p>

            {isInAppBrowser && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2">
                <p className="font-black flex items-center gap-1.5 text-amber-800 text-xs">
                  <Compass className="w-4 h-4 text-amber-600" />
                  <span>تنبيه: افتح الرابط في متصفح Safari أو Chrome الرسمي لتثبيت التطبيق.</span>
                </p>
              </div>
            )}

            {deferredPrompt && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="w-full py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-sm transition shadow-xl flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Download className="w-5 h-5 text-amber-400" />
                <span>📱 تثبيت التطبيق على الهاتف الآن</span>
              </button>
            )}

            {isIos && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs text-slate-700">
                <p className="font-black text-slate-900 text-sm">🍏 خطوات التثبيت على الآيفون (Safari):</p>
                <div className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-slate-200">
                  <span className="w-6 h-6 rounded-full bg-slate-900 text-white font-black flex items-center justify-center text-xs shrink-0">1</span>
                  <span>اضغط على زر المشاركة <Share2 className="w-3.5 h-3.5 inline text-amber-600" /> أسفل المتصفح.</span>
                </div>
                <div className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-slate-200">
                  <span className="w-6 h-6 rounded-full bg-slate-900 text-white font-black flex items-center justify-center text-xs shrink-0">2</span>
                  <span>اختر <PlusSquare className="w-3.5 h-3.5 inline text-amber-600" /> إضافة إلى الشاشة الرئيسية (Add to Home Screen).</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 text-amber-700 text-[11px] font-black">
                  <ArrowDown className="w-4 h-4 animate-bounce" />
                  <span>زر المشاركة موجود في شريط سفاري السفلي</span>
                </div>
              </div>
            )}

            {isAndroid && !deferredPrompt && (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-700">
                <p className="font-black text-slate-900 text-sm">🤖 التثبيت على الأندرويد (Chrome):</p>
                <p className="text-[11px]">اضغط على (⋮) أعلى يمين المتصفح ثم اختر <strong>تثبيت التطبيق</strong> أو <strong>إضافة إلى الشاشة الرئيسية</strong>.</p>
              </div>
            )}

            <button
              type="button"
              onClick={copyPageLink}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700">تم نسخ رابط الموقع بنجاح!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-amber-600" />
                  <span>نسخ رابط الصالون</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>صالون ستيف للرجال VIP</span>
              </span>
              <button
                type="button"
                onClick={() => setShowPrompt(false)}
                className="text-slate-600 hover:text-slate-900 underline cursor-pointer font-bold"
              >
                إغلاق ✕
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
