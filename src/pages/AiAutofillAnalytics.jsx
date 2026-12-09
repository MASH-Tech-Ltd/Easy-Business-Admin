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
} from 'lucide-react';

export default function AiAutofillAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [clearingErrors, setClearingErrors] = useState(false);
  const [savingLimit, setSavingLimit] = useState(false);
  const [dailyLimitInput, setDailyLimitInput] = useState('5');

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await api.get('/products/ai-autofill/admin-analytics');
      if (res.data?.data) {
        setData(res.data.data);
        const currentLimit = res.data.data.config?.defaultDailyLimit;
        if (currentLimit) {
          setDailyLimitInput(String(currentLimit));
        }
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

  const handleUpdateDailyLimit = async (limitToSave) => {
    const num = Number(limitToSave ?? dailyLimitInput);
    if (!Number.isFinite(num) || num < 1 || num > 1000) {
      toast.error('Daily limit must be between 1 and 1000');
      return;
    }
    setSavingLimit(true);
    try {
      const res = await api.patch('/products/ai-autofill/admin-limit', {
        dailyLimit: Math.floor(num),
      });
      toast.success(res.data?.message || `Daily limit updated to ${Math.floor(num)}/day`);
      await fetchAnalytics();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update daily limit');
    } finally {
      setSavingLimit(false);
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
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shadow-sm shadow-sky-200 shrink-0">
            <Sparkles className="w-6 h-6" />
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

      {/* Daily Limit Control & Model Config */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-slate-800">Per-Day Merchant Request Limit</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Applies to AI Product Autofill default limit and syncs all active merchant subscriptions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="number"
            min="1"
            max="1000"
            value={dailyLimitInput}
            onChange={(e) => setDailyLimitInput(e.target.value)}
            className="w-24 px-3 py-2 text-sm font-semibold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
          />
          <button
            type="button"
            onClick={() => handleUpdateDailyLimit()}
            disabled={savingLimit}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Save className="w-4 h-4" /> {savingLimit ? 'Saving...' : 'Save Limit'}
          </button>
          {Number(data?.config?.defaultDailyLimit) !== 5 && (
            <button
              type="button"
              onClick={() => {
                setDailyLimitInput('5');
                handleUpdateDailyLimit(5);
              }}
              disabled={savingLimit}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors"
            >
              Set 5 / day
            </button>
          )}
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
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <h2 className="text-sm font-bold text-slate-800">Merchant Usage Breakdown</h2>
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
