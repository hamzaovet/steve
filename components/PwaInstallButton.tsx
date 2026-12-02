"use client";

import React, { useEffect, useState } from "react";
import { Download, Monitor, CheckCircle, Sparkles, X, Info } from "lucide-react";

interface PwaInstallButtonProps {
  className?: string;
  variant?: "button" | "banner" | "compact";
  showPlatformLabel?: boolean;
}

export default function PwaInstallButton({
  className = "",
  variant = "button",
}: PwaInstallButtonProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [isWindows, setIsWindows] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [installSuccess, setInstallSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes("android-app://");

    if (isStandalone) setIsInstalled(true);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsWindows(ua.includes("win"));
    setIsMobile(/iphone|ipad|ipod|android|mobile/.test(ua));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallSuccess(true);
      setDeferredPrompt(null);
      setTimeout(() => setInstallSuccess(false), 5000);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === "accepted") {
          setIsInstalled(true);
          setInstallSuccess(true);
        }
        setDeferredPrompt(null);
      } catch (err) {
        console.error("Install prompt error:", err);
      }
    } else {
      setShowHelpModal(true);
    }
  };

  if (isInstalled && !installSuccess) {
    return null;
  }

  const label = isWindows
    ? "تثبيت برنامج صالون ستيف للويندوز 💻"
    : isMobile
    ? "تثبيت التطبيق على الموبايل 📱"
    : "تثبيت التطبيق على الكمبيوتر 💻";

  return (
    <>
      {variant === "compact" ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className={`px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer ${className}`}
          title="تثبيت التطبيق على جهاز الكمبيوتر وسطح المكتب"
        >
          {isWindows ? <Monitor size={14} className="text-amber-400" /> : <Download size={14} className="text-amber-400" />}
          <span>{label}</span>
        </button>
      ) : variant === "banner" ? (
        <div
          className={`p-4 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm ${className}`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
              {isWindows ? <Monitor size={20} /> : <Sparkles size={20} />}
            </div>
            <div className="text-right">
              <h4 className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5">
                <span>تثبيت منظومة صالون ستيف VIP كأبليكيشن مستقل</span>
                <span className="text-[10px] bg-amber-50 text-amber-800 px-2 py-0.5 rounded-full border border-amber-200">
                  {isWindows ? "نسخة الويندوز 10/11" : "متاح للكمبيوتر والموبايل"}
                </span>
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                افتح الكاشير والتنسيق والحجوزات مباشرة من سطح المكتب بدون متصفح وبضغطة زر!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleInstallClick}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            <Download size={15} className="text-amber-400" />
            <span>{label}</span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          className={`px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all cursor-pointer ${className}`}
        >
          {isWindows ? <Monitor size={15} className="text-amber-400" /> : <Download size={15} className="text-amber-400" />}
          <span>{label}</span>
        </button>
      )}

      {installSuccess && (
        <div className="fixed bottom-5 right-5 z-50 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-3 shadow-2xl">
          <CheckCircle className="text-emerald-600" size={20} />
          <div>
            <div className="text-xs font-black">تم تثبيت التطبيق بنجاح! 🎉</div>
            <div className="text-[10px] text-emerald-700">
              أيقونة صالون ستيف VIP أصبحت الآن على سطح المكتب وقائمة ابدأ.
            </div>
          </div>
        </div>
      )}

      {showHelpModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl text-slate-900 relative space-y-4 text-right">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
                  <Monitor size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    تثبيت تطبيق صالون ستيف VIP على الويندوز
                  </h3>
                  <p className="text-[10px] text-slate-500">بضغطة واحدة من شريط المتصفح</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-slate-700">
              {isWindows && (
                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                  <div className="font-black text-amber-800 text-xs flex items-center gap-2">
                    <Sparkles size={15} />
                    <span>تثبيت فوري على سطح المكتب (ضغطة واحدة):</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    حمّل أداة التثبيت الفورية، وبمجرد تشغيلها ستنشئ اختصارات صالون ستيف VIP على الديسك توب وقائمة ابدأ!
                  </p>
                  <a
                    href="/api/desktop-installer"
                    download="Install-SteveSalon.bat"
                    className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all text-center"
                  >
                    <Download size={15} className="text-amber-400" />
                    <span>تحميل أداة التثبيت لسطح المكتب (.bat)</span>
                  </a>
                </div>
              )}

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Info size={14} className="text-amber-600" />
                  <span>أو التثبيت من متصفح Chrome / Edge:</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-[11px] text-slate-600 pr-2">
                  <li>انظر إلى شريط العنوان (URL Bar) أعلى المتصفح.</li>
                  <li>اضغط على أيقونة التثبيت (كمبيوتر مع سهم أو علامة ⊕).</li>
                  <li>اختر تثبيت (Install Steve VIP) ليُفتح كتطبيق مستقل.</li>
                </ol>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowHelpModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
            >
              حسناً، فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
}
