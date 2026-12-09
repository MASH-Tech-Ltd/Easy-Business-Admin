import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import {
  Sparkles,
  Eye,
  EyeOff,
  RefreshCw,
  Cpu,
  Activity,
  Flame,
  Trash2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Save,
  Calendar,
} from 'lucide-react';

export default function AiAutofillAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [clearingErrors, setClearingErrors] = useState(false);
  const [resettingTenantId, setResettingTenantId] = useState(null);
  const [savingMerchantLimit, setSavingMerchantLimit] = useState(false);
  const [savingGlobalLimits, setSavingGlobalLimits] = useState(false);
  const [togglingBeta, setTogglingBeta] = useState(false);
  const [dailyLimitInput, setDailyLimitInput] = useState('5');
  const [rpmLimitInput, setRpmLimitInput] = useState('15');
  const [tpmLimitInput, setTpmLimitInput] = useState('250000');
  const [rpdLimitInput, setRpdLimitInput] = useState('500');

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await api.get('/products/ai-autofill/admin-analytics');
      if (res.data?.data) {
        const d = res.data.data;
        setData(d);
        if (d.config?.defaultDailyLimit) setDailyLimitInput(String(d.config.defaultDailyLimit));
        if (d.freeTier?.rpm?.limit) setRpmLimitInput(String(d.freeTier.rpm.limit));
        if (d.freeTier?.tpm?.limit) setTpmLimitInput(String(d.freeTier.tpm.limit));
        if (d.freeTier?.rpd?.limit) setRpdLimitInput(String(d.freeTier.rpd.limit));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load AI Autofill analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleToggleVisibility = async () => {
    if (!data?.addon?._id || toggling) return;
    setToggling(true);
    try {
      const nextActive = !data.addon.isActive;
      const res = await api.put(`/addons/${data.addon._id}`, { isActive: nextActive });
      if (res.data?.success || res.data?.status === 'ok') {
        toast.success(
          `AI Product Autofill is now ${nextActive ? 'Visible (Active)' : 'Hidden (Inactive)'} in Merchant Dashboard`
        );
        await fetchAnalytics();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update visibility');
    } finally {
      setToggling(false);
    }
  };

  const handleToggleBetaBadge = async () => {
    if (togglingBeta) return;
    const nextVal = !(data?.config?.showBetaBadge !== false);
    setTogglingBeta(true);
    try {
      await api.patch('/products/ai-autofill/admin-limit', { showBetaBadge: nextVal });
      toast.success(`Merchant Dashboard BETA badge is now ${nextVal ? 'Shown' : 'Hidden'}`);
      await fetchAnalytics();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update BETA badge');
    } finally {
      setTogglingBeta(false);
    }
  };

  const handleSaveMerchantLimit = async (overrideDaily) => {
    const daily = Number(overrideDaily ?? dailyLimitInput);
    if (!Number.isFinite(daily) || daily < 1 || daily > 1000) {
      toast.error('Merchant daily limit must be between 1 and 1000');
      return;
    }
    setSavingMerchantLimit(true);
    try {
      await api.patch('/products/ai-autofill/admin-limit', {
        dailyLimit: Math.floor(daily),
      });
      toast.success(`Per-merchant daily limit updated to ${Math.floor(daily)}/day`);
      await fetchAnalytics();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update merchant daily limit');
    } finally {
      setSavingMerchantLimit(false);
    }
  };

  const handleSaveGlobalLimits = async () => {
    const rpm = Number(rpmLimitInput);
    const tpm = Number(tpmLimitInput);
    const rpd = Number(rpdLimitInput);

    if (!Number.isFinite(rpm) || rpm < 1) {
      toast.error('RPM limit must be at least 1');
      return;
    }
    if (!Number.isFinite(tpm) || tpm < 1000) {
      toast.error('TPM limit must be at least 1000');
      return;
    }
    if (!Number.isFinite(rpd) || rpd < 1) {
      toast.error('RPD limit must be at least 1');
      return;
    }

    setSavingGlobalLimits(true);
    try {
      await api.patch('/products/ai-autofill/admin-limit', {
        rpmLimit: Math.floor(rpm),
        tpmLimit: Math.floor(tpm),
        rpdLimit: Math.floor(rpd),
      });
      toast.success('Global Gemini Free Tier limits updated');
      await fetchAnalytics();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update global limits');
    } finally {
      setSavingGlobalLimits(false);
    }
  };

  const handleClearErrors = async () => {
    if (clearingErrors) return;
    setClearingErrors(true);
    try {
      await api.delete('/products/ai-autofill/admin-errors');
      toast.success('All AI error logs and burned counters cleared');
      await fetchAnalytics();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to clear error logs');
    } finally {
      setClearingErrors(false);
    }
  };

  const handleResetUsage = async (tenantId = null) => {
    const key = tenantId || 'all';
    if (resettingTenantId) return;
    setResettingTenantId(key);
    try {
      const res = await api.post('/products/ai-autofill/admin-reset-usage', tenantId ? { tenantId } : {});
      toast.success(res.data?.message || 'Daily usage reset to 0');
      await fetchAnalytics();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reset daily usage');
    } finally {
      setResettingTenantId(null);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white border border-sky-200 rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                AI Product Autofill — Details &amp; Analytics
              </h1>
              {data?.addon?.isActive ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle className="w-3.5 h-3.5" /> Visible in Merchant Dashboard
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                  <XCircle className="w-3.5 h-3.5" /> Hidden in Merchant Dashboard
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Counter-based token, burned token, error tracking, and per-merchant daily limit control
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={fetchAnalytics}
            disabled={loading}
            className="px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl inline-flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleToggleBetaBadge}
            disabled={togglingBeta}
            className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl border inline-flex items-center gap-1.5 transition-colors ${
              data?.config?.showBetaBadge !== false
                ? 'bg-purple-50 hover:bg-purple-100 text-purple-800 border-purple-200'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
            }`}
          >
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-600 text-white">
              BETA
            </span>
            {data?.config?.showBetaBadge !== false ? 'Badge: Shown' : 'Badge: Hidden'}
          </button>
          {data?.addon && (
            <button
              type="button"
              onClick={handleToggleVisibility}
              disabled={toggling}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border inline-flex items-center gap-1.5 transition-colors ${
                data.addon.isActive
                  ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                  : 'bg-sky-600 hover:bg-sky-700 text-white border-sky-600'
              }`}
            >
              {data.addon.isActive ? (
                <>
                  <EyeOff className="w-4 h-4" /> Hide in Merchant Dashboard
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" /> Show in Merchant Dashboard
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Free Tier Live Quotas: RPM, TPM, RPD */}
      {data?.freeTier && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: '1. RPM — Requests Per Minute',
              used: data.freeTier.rpm.used,
              limit: data.freeTier.rpm.limit,
              remaining: data.freeTier.rpm.remaining,
              unit: 'req/min',
              sub: `Remaining this minute: ${data.freeTier.rpm.remaining}`,
            },
            {
              title: '2. TPM — Tokens Per Minute',
              used: data.freeTier.tpm.used,
              limit: data.freeTier.tpm.limit,
              remaining: data.freeTier.tpm.remaining,
              unit: 'tok/min',
              sub: `Remaining this minute: ${data.freeTier.tpm.remaining.toLocaleString()}`,
            },
            {
              title: '3. RPD — Requests Per Day',
              used: data.freeTier.rpd.used,
              limit: data.freeTier.rpd.limit,
              remaining: data.freeTier.rpd.remaining,
              unit: 'req/day',
              sub: `Remaining today: ${data.freeTier.rpd.remaining} · 30d cap: ${(data.freeTier.rpd.limit * 30).toLocaleString()}`,
            },
          ].map((q) => {
            const pct = Math.min(100, Math.round((q.used / Math.max(1, q.limit)) * 100));
            const barColor =
              pct >= 90 ? 'bg-rose-500' : pct >= 70 ? 'bg-amber-500' : 'bg-sky-500';
            return (
              <div key={q.title} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700">{q.title}</span>
                  <span className="text-[11px] font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
                    {pct}%
                  </span>
                </div>
                <p className="text-2xl font-extrabold text-slate-900 mt-2">
                  {q.used.toLocaleString()}{' '}
                  <span className="text-sm font-medium text-slate-400">
                    / {q.limit.toLocaleString()} {q.unit}
                  </span>
                </p>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-3">
                  <div className={`h-full ${barColor} transition-all`} style={{ width: `${pct}%` }} />
                </div>
                <p className="text-[11px] text-slate-500 mt-2">{q.sub}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Daily & Monthly Quota Capacity */}
      {data?.freeTier && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-sky-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Daily &amp; Monthly Quota Breakdown
              </h2>
            </div>
            <span className="text-[11px] text-slate-500">
              Resets daily at Midnight PT (00:00 UTC-8) · Monthly cap = RPD × 30 days
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-semibold text-slate-500">Daily Platform Limit</div>
              <div className="text-xl font-extrabold text-slate-900 mt-1">
                {data.freeTier.rpd.limit.toLocaleString()} <span className="text-xs font-medium text-slate-500">req / day</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Used: {data.freeTier.rpd.used.toLocaleString()} · Left: {data.freeTier.rpd.remaining.toLocaleString()}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-semibold text-slate-500">Monthly Capacity (30 Days)</div>
              <div className="text-xl font-extrabold text-slate-900 mt-1">
                {(data.freeTier.rpd.limit * 30).toLocaleString()} <span className="text-xs font-medium text-slate-500">req / month</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Based on {data.freeTier.rpd.limit.toLocaleString()} RPD guardrail
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200">
              <div className="text-[11px] font-semibold text-sky-700">This Month&apos;s Usage</div>
              <div className="text-xl font-extrabold text-slate-900 mt-1">
                {(data?.totals?.monthRequests ?? 0).toLocaleString()} <span className="text-xs font-medium text-slate-500">reqs</span>
              </div>
              <div className="text-[11px] text-slate-600 mt-1">
                {(data?.totals?.monthTokens ?? 0).toLocaleString()} tokens used this month
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-semibold text-slate-500">Per-Store Monthly Max</div>
              <div className="text-xl font-extrabold text-slate-900 mt-1">
                {((data?.config?.defaultDailyLimit || 0) * 30).toLocaleString()} <span className="text-xs font-medium text-slate-500">req / store / mo</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {data?.config?.defaultDailyLimit || 0} req/day × 30 days per store
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Separated: Per-Merchant Daily Limit vs Global Free Tier Guardrails */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Per-Merchant Card */}
        <div className="lg:col-span-5 bg-white border border-sky-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                Per-Merchant Quota
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDailyLimitInput('3');
                    handleSaveMerchantLimit(3);
                  }}
                  disabled={savingMerchantLimit}
                  className="px-2.5 py-1 text-[11px] font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors"
                >
                  3 / day
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDailyLimitInput('5');
                    handleSaveMerchantLimit(5);
                  }}
                  disabled={savingMerchantLimit}
                  className="px-2.5 py-1 text-[11px] font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors"
                >
                  5 / day
                </button>
              </div>
            </div>
            <h2 className="text-sm font-bold text-slate-800 mt-2.5">
              Per-Merchant Daily Limit
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Maximum AI Autofill requests allowed per individual store each day.
            </p>
          </div>

          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Requests / Store / Day
              </label>
              <input
                type="number"
                min="1"
                max="1000"
                value={dailyLimitInput}
                onChange={(e) => setDailyLimitInput(e.target.value)}
                className="w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
              />
            </div>
            <button
              type="button"
              onClick={() => handleSaveMerchantLimit()}
              disabled={savingMerchantLimit}
              className="px-4 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Save className="w-4 h-4" /> {savingMerchantLimit ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>

        {/* Global Free Tier Card */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              Global Platform Limit
            </span>
            <h2 className="text-sm font-bold text-slate-800 mt-2.5">
              Global Gemini API Free Tier Guardrails
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Shared across all merchants on the platform to stay within Gemini Free Tier quotas.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                RPM (req/min)
              </label>
              <input
                type="number"
                min="1"
                max="10000"
                value={rpmLimitInput}
                onChange={(e) => setRpmLimitInput(e.target.value)}
                className="w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                TPM (tok/min)
              </label>
              <input
                type="number"
                min="1000"
                max="10000000"
                value={tpmLimitInput}
                onChange={(e) => setTpmLimitInput(e.target.value)}
                className="w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                RPD (req/day)
              </label>
              <input
                type="number"
                min="1"
                max="1000000"
                value={rpdLimitInput}
                onChange={(e) => setRpdLimitInput(e.target.value)}
                className="w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveGlobalLimits}
              disabled={savingGlobalLimits}
              className="w-full px-4 py-2 text-sm font-semibold text-white bg-slate-800 hover:bg-slate-900 rounded-xl inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Save className="w-4 h-4" /> {savingGlobalLimits ? 'Saving...' : 'Save Global'}
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Cpu className="w-4 h-4 text-sky-600" /> Model &amp; Token Limit
          </div>
          <p className="text-base font-bold text-slate-900 mt-1.5 truncate">
            {data?.config?.model}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Max Out: {data?.config?.maxOutputTokens} tok · Daily: {data?.config?.defaultDailyLimit}/day
          </p>
        </div>

        <div className="bg-sky-50/70 p-5 rounded-2xl border border-sky-200 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-medium text-sky-700">
            <Activity className="w-4 h-4 text-sky-600" /> Today&apos;s Usage
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {data?.totals?.todayRequests ?? 0} reqs
          </p>
          <p className="text-xs text-slate-600 mt-1">
            {(data?.totals?.todayTokens ?? 0).toLocaleString()} tokens · {data?.totals?.activeMerchantsToday ?? 0} stores
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Total Requests (All-Time)</div>
          <p className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {(data?.totals?.totalRequests ?? 0).toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            API Key: {data?.config?.apiKeyConfigured ? 'Configured' : 'Missing'}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Total Tokens Used</div>
          <p className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {(data?.totals?.totalTokens ?? 0).toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            In: {(data?.totals?.totalPromptTokens ?? 0).toLocaleString()} · Out: {(data?.totals?.totalOutputTokens ?? 0).toLocaleString()}
          </p>
        </div>

        <div className="bg-rose-50/60 p-5 rounded-2xl border border-rose-200 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-medium text-rose-700">
            <Flame className="w-4 h-4 text-rose-600" /> Burned Tokens &amp; Errors
          </div>
          <p className="text-2xl font-extrabold text-rose-700 mt-1.5">
            {(data?.totals?.burnedTokens ?? 0).toLocaleString()} tok
          </p>
          <p className="text-xs text-rose-600 mt-1">
            {data?.totals?.burnedRequests ?? 0} failed requests
          </p>
        </div>
      </div>

      {/* Recent Errors Section with One-Click Delete All */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-500" />
            <h2 className="text-sm font-bold text-slate-800">
              AI Errors &amp; Failed Requests ({data?.recentErrors?.length ?? 0})
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClearErrors}
            disabled={
              clearingErrors ||
              ((data?.recentErrors?.length ?? 0) === 0 &&
                (data?.totals?.burnedRequests ?? 0) === 0 &&
                (data?.totals?.burnedTokens ?? 0) === 0)
            }
            className="px-3.5 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg inline-flex items-center gap-1.5 transition-colors disabled:opacity-40"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {clearingErrors ? 'Deleting...' : 'Delete All Errors'}
          </button>
        </div>
        {data?.recentErrors?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Code</th>
                  <th className="py-2.5 px-4 font-semibold">Merchant Store</th>
                  <th className="py-2.5 px-4 font-semibold">Error Message</th>
                  <th className="py-2.5 px-4 font-semibold">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentErrors.map((err, idx) => (
                  <tr key={idx} className="hover:bg-rose-50/30">
                    <td className="py-2.5 px-4 font-bold text-rose-600">{err.code}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-800">{err.storeName}</td>
                    <td className="py-2.5 px-4 text-slate-700">{err.message}</td>
                    <td className="py-2.5 px-4 text-slate-500">
                      {err.occurredAt ? new Date(err.occurredAt).toLocaleString() : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6 text-xs text-slate-500 text-center">
            No AI errors recorded.
          </div>
        )}
      </div>

      {/* Merchant Usage Breakdown */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-800">Merchant Usage Breakdown</h2>
          {data?.merchants?.length > 0 && (
            <button
              type="button"
              onClick={() => handleResetUsage(null)}
              disabled={Boolean(resettingTenantId)}
              className="px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg inline-flex items-center gap-1.5 transition-colors disabled:opacity-40"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${resettingTenantId === 'all' ? 'animate-spin' : ''}`} />
              Reset All Today
            </button>
          )}
        </div>
        {data?.merchants?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Merchant Store</th>
                  <th className="py-2.5 px-4 font-semibold">Today Requests</th>
                  <th className="py-2.5 px-4 font-semibold">Today Tokens</th>
                  <th className="py-2.5 px-4 font-semibold">Total Requests</th>
                  <th className="py-2.5 px-4 font-semibold">Total Tokens</th>
                  <th className="py-2.5 px-4 font-semibold">Last Used</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.merchants.map((m) => (
                  <tr key={m.tenantId} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-semibold text-slate-800">
                      {m.storeName}
                      {m.storeSlug && (
                        <span className="ml-1.5 text-[11px] font-normal text-slate-400">
                          ({m.storeSlug})
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">{m.todayRequests}</td>
                    <td className="py-2.5 px-4 text-slate-700">{m.todayTokens.toLocaleString()}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-900">{m.totalRequests}</td>
                    <td className="py-2.5 px-4 text-slate-700">{m.totalTokens.toLocaleString()}</td>
                    <td className="py-2.5 px-4 text-slate-500">
                      {m.lastUsedAt ? new Date(m.lastUsedAt).toLocaleString() : '-'}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleResetUsage(m.tenantId)}
                        disabled={Boolean(resettingTenantId) || m.todayRequests === 0}
                        className="px-2.5 py-1 text-[11px] font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors disabled:opacity-40"
                      >
                        {resettingTenantId === m.tenantId ? 'Resetting...' : 'Reset Today'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6 text-xs text-slate-500 text-center">
            No AI Product Autofill usage recorded yet.
          </div>
        )}
      </div>
    </div>
  );
}
