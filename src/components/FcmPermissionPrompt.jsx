import React, { useEffect, useState } from "react";
import { Bell, X } from "lucide-react";
import { toast } from "react-toastify";
import { registerAdminFcmToken } from "../utils/fcm";

export default function FcmPermissionPrompt({ userId }) {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!userId || typeof window === "undefined") {
      setVisible(false);
      return;
    }
    if (!("Notification" in window) || !("serviceWorker" in navigator)) {
      return;
    }
    if (
      Notification.permission === "default" &&
      !sessionStorage.getItem("fcm_prompt_dismissed")
    ) {
      setVisible(true);
    } else {
      setVisible(false);
    }
  }, [userId]);

  if (!visible || !userId) return null;

  const handleEnable = async () => {
    setVisible(false);
    const token = await registerAdminFcmToken(userId, { promptUser: true });
    if (token) {
      toast.success('Push notifications enabled!');
    } else if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'denied') {
      toast.error('Notifications are blocked in browser settings.');
    }
  };

  const handleDismiss = () => {
    sessionStorage.setItem("fcm_prompt_dismissed", "1");
    setVisible(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
      <div className="relative w-full max-w-sm sm:max-w-md bg-white border border-slate-200 shadow-2xl rounded-2xl p-5 sm:p-6">
        <button
          type="button"
          onClick={handleDismiss}
          className="absolute top-3.5 right-3.5 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3.5">
            <Bell className="w-6 h-6" />
          </div>
          <h4 className="text-base sm:text-lg font-semibold text-slate-900">
            Enable Push Notifications
          </h4>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
            Get instant admin alerts for tickets, payments, and requests even
            when the browser is closed.
          </p>
          <div className="flex flex-col-reverse sm:flex-row items-center justify-center gap-2.5 w-full mt-5">
            <button
              type="button"
              onClick={handleDismiss}
              className="w-full sm:w-auto px-4 py-2 text-slate-600 hover:text-slate-800 text-xs sm:text-sm font-medium rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Later
            </button>
            <button
              type="button"
              onClick={handleEnable}
              disabled={loading}
              className="w-full sm:w-auto px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              {loading ? "Enabling..." : "Enable Notifications"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
