import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, AlertTriangle, Save, RefreshCw, Send, Shield, Store, Plus } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../utils/api';

const NOTIFICATION_GROUPS = [
  {
    group: 'Orders',
    items: [
      { key: 'NEW_ORDER', label: 'New Order Received', desc: 'Notify offline merchants when a new storefront order is placed.' },
    ],
  },
  {
    group: 'Support Tickets',
    items: [
      { key: 'TICKET_CREATED', label: 'Ticket Created', desc: 'Notify offline admins/merchants when a support ticket is opened.' },
      { key: 'TICKET_STATUS', label: 'Ticket Status Updated', desc: 'Notify when a support ticket is resolved, closed, or updated.' },
    ],
  },
  {
    group: 'Billing & Payments',
    items: [
      { key: 'PAYMENT_SUBMITTED', label: 'Payment Submitted', desc: 'Notify offline super admins when a merchant submits a payment.' },
      { key: 'PAYMENT_VERIFIED', label: 'Payment Verified', desc: 'Notify offline merchants when their payment is approved.' },
      { key: 'PAYMENT_REJECTED', label: 'Payment Rejected', desc: 'Notify offline merchants when their payment is rejected.' },
    ],
  },
  {
    group: 'Subscriptions & Add-ons',
    items: [
      { key: 'SUBSCRIPTION_REQUESTED', label: 'Subscription Requested', desc: 'Notify offline super admins on new subscription requests.' },
      { key: 'SUBSCRIPTION_APPROVED', label: 'Subscription Approved', desc: 'Notify offline merchants when their subscription is approved.' },
      { key: 'SUBSCRIPTION_REJECTED', label: 'Subscription Rejected', desc: 'Notify offline merchants when their subscription is rejected.' },
      { key: 'SUBSCRIPTION_EXPIRING_SOON', label: 'Subscription Expiring Soon', desc: 'Remind offline merchants before plan or trial expiration.' },
      { key: 'ADDON_REQUESTED', label: 'Add-on Requested', desc: 'Notify offline super admins/merchants on add-on requests.' },
      { key: 'ADDON_APPROVED', label: 'Add-on Approved', desc: 'Notify offline merchants when an add-on is approved.' },
      { key: 'ADDON_REJECTED', label: 'Add-on Rejected', desc: 'Notify offline merchants when an add-on is rejected.' },
    ],
  },
  {
    group: 'Affiliates & Referrals',
    items: [
      { key: 'AFFILIATE_REGISTERED', label: 'Affiliate Registered', desc: 'Notify offline super admins when a new affiliate joins.' },
      { key: 'AFFILIATE_WITHDRAWAL_REQUEST', label: 'Affiliate Withdrawal Request', desc: 'Notify offline super admins on payout requests.' },
      { key: 'AFFILIATE_COMMISSION', label: 'Affiliate Commission', desc: 'Notify on new affiliate commission earned.' },
      { key: 'REFERRAL_REWARD_UNLOCKED', label: 'Referral Reward Unlocked', desc: 'Notify merchants when a referral reward is unlocked.' },
    ],
  },
];

const DEFAULT_ENABLED_TYPES = NOTIFICATION_GROUPS.flatMap((g) => g.items).reduce((acc, item) => {
  acc[item.key] = true;
  return acc;
}, {});

export default function FcmSettingsTab() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [configured, setConfigured] = useState(false);
  const [registeredTokensCount, setRegisteredTokensCount] = useState(0);
  const [customTypeInput, setCustomTypeInput] = useState('');

  const [fcmSettings, setFcmSettings] = useState({
    enabled: true,
    enabledForAdmin: true,
    enabledForMerchant: true,
    enabledTypes: { ...DEFAULT_ENABLED_TYPES },
  });

  const loadFcmStatus = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications/fcm/status');
      const data = res.data?.data || {};
      setConfigured(Boolean(data.configured));
      setRegisteredTokensCount(Number(data.registeredTokensCount || 0));
      const incoming = data.fcmSettings || {};
      setFcmSettings({
        enabled: incoming.enabled !== false,
        enabledForAdmin: incoming.enabledForAdmin !== false,
        enabledForMerchant: incoming.enabledForMerchant !== false,
        enabledTypes: {
          ...DEFAULT_ENABLED_TYPES,
          ...(incoming.enabledTypes || {}),
        },
      });
    } catch (err) {
      console.error('Failed to load FCM status', err);
      toast.error('Failed to load FCM push notification settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFcmStatus();
  }, []);

  const handleToggleType = (key) => {
    setFcmSettings((prev) => ({
      ...prev,
      enabledTypes: {
        ...prev.enabledTypes,
        [key]: prev.enabledTypes?.[key] === false,
      },
    }));
  };

  const handleAddCustomType = () => {
    const clean = customTypeInput.trim().toUpperCase().replace(/\s+/g, '_');
    if (!clean) return;
    setFcmSettings((prev) => ({
      ...prev,
      enabledTypes: {
        ...prev.enabledTypes,
        [clean]: true,
      },
    }));
    setCustomTypeInput('');
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/system/global-settings', { fcmSettings });
      toast.success('FCM push notification settings saved!');
    } catch (err) {
      console.error('Failed to save FCM settings', err);
      toast.error(err.response?.data?.message || 'Failed to save FCM settings');
    } finally {
      setSaving(false);
    }
  };

  const handleTestPush = async () => {
    setTesting(true);
    try {
      const res = await api.post('/notifications/fcm/test');
      const result = res.data?.data || {};
      if (result.skipped) {
        toast.info(`Test skipped: ${result.reason || 'not configured or no tokens registered'}`);
      } else if (result.sent > 0) {
        toast.success(`Test push sent to ${result.sent} device(s)!`);
      } else {
        toast.warning('Test push failed to deliver. Check Firebase credentials & device token.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send test push');
    } finally {
      setTesting(false);
    }
  };

  const knownKeys = new Set(NOTIFICATION_GROUPS.flatMap((g) => g.items.map((i) => i.key)));
  const customKeys = Object.keys(fcmSettings.enabledTypes || {}).filter((k) => !knownKeys.has(k));

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center text-slate-500 gap-2">
        <RefreshCw className="w-5 h-5 animate-spin" />
        <span>Loading push notification settings...</span>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-600" />
            Push Notifications (FCM)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Online users receive real-time Socket.io alerts; offline users receive Firebase Cloud Messaging (FCM) push notifications (max 2 devices per user).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTestPush}
            disabled={testing}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {testing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>Test Push</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Save FCM Settings</span>
          </button>
        </div>
      </div>

      {/* Firebase Status Banner */}
      <div
        className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          configured
            ? 'bg-emerald-50/60 border-emerald-200 text-emerald-800'
            : 'bg-amber-50/70 border-amber-200 text-amber-800'
        }`}
      >
        <div className="flex items-start gap-3">
          {configured ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          )}
          <div>
            <p className="text-sm font-semibold">
              {configured ? 'Firebase Admin SDK Connected' : 'Firebase Admin SDK Not Configured'}
            </p>
            <p className="text-xs opacity-80 mt-0.5">
              {configured
                ? `Push notifications are ready. Your account currently has ${registeredTokensCount} / 2 registered FCM device token(s).`
                : 'Set FIREBASE_SERVICE_ACCOUNT_JSON (or FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY) in backend .env to enable push delivery.'}
            </p>
          </div>
        </div>
      </div>

      {/* Master & Role Toggles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer">
          <div>
            <span className="text-sm font-semibold text-slate-800 block">Enable FCM Push</span>
            <span className="text-xs text-slate-500">Master switch for all offline push alerts</span>
          </div>
          <input
            type="checkbox"
            checked={fcmSettings.enabled}
            onChange={(e) => setFcmSettings((prev) => ({ ...prev, enabled: e.target.checked }))}
            className="w-4 h-4 accent-blue-600 cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer">
          <div className="flex items-center gap-2.5">
            <Shield className="w-4 h-4 text-indigo-600 shrink-0" />
            <div>
              <span className="text-sm font-semibold text-slate-800 block">Super Admin Push</span>
              <span className="text-xs text-slate-500">Send FCM to offline super admins</span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={fcmSettings.enabledForAdmin}
            onChange={(e) => setFcmSettings((prev) => ({ ...prev, enabledForAdmin: e.target.checked }))}
            className="w-4 h-4 accent-blue-600 cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer">
          <div className="flex items-center gap-2.5">
            <Store className="w-4 h-4 text-emerald-600 shrink-0" />
            <div>
              <span className="text-sm font-semibold text-slate-800 block">Merchant Push</span>
              <span className="text-xs text-slate-500">Send FCM to offline merchants</span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={fcmSettings.enabledForMerchant}
            onChange={(e) => setFcmSettings((prev) => ({ ...prev, enabledForMerchant: e.target.checked }))}
            className="w-4 h-4 accent-blue-600 cursor-pointer"
          />
        </label>
      </div>

      {/* Per-Notification-Type Toggles */}
      <div className="space-y-5">
        {NOTIFICATION_GROUPS.map((group) => (
          <div key={group.group} className="rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-600">
              {group.group}
            </div>
            <div className="divide-y divide-slate-100">
              {group.items.map((item) => {
                const isChecked = fcmSettings.enabledTypes?.[item.key] !== false;
                return (
                  <label
                    key={item.key}
                    className="flex items-center justify-between px-4 py-3 hover:bg-slate-50/70 cursor-pointer gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-800">{item.label}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                          {item.key}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleToggleType(item.key)}
                      className="w-4 h-4 accent-blue-600 cursor-pointer shrink-0"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        ))}

        {/* Custom Notification Types */}
        <div className="rounded-xl border border-slate-200 p-4 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Custom Notification Types
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={customTypeInput}
              onChange={(e) => setCustomTypeInput(e.target.value)}
              placeholder="e.g. RESOURCE_WARNING"
              className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={handleAddCustomType}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Type</span>
            </button>
          </div>
          {customKeys.length > 0 && (
            <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
              {customKeys.map((key) => (
                <label key={key} className="flex items-center justify-between py-2 cursor-pointer">
                  <span className="text-xs font-mono text-slate-700">{key}</span>
                  <input
                    type="checkbox"
                    checked={fcmSettings.enabledTypes?.[key] !== false}
                    onChange={() => handleToggleType(key)}
                    className="w-4 h-4 accent-blue-600 cursor-pointer"
                  />
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
