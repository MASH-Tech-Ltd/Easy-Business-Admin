import React, { useState, useEffect, useCallback } from 'react';
import {
  TrendingUp,
  ShoppingBag,
  CheckCircle2,
  DollarSign,
  Store,
  Calendar,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Award,
  BarChart3,
  ArrowUpRight,
  Filter,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import api from '../utils/api';
import { toast } from 'react-toastify';

const PERIOD_OPTIONS = [
  { label: 'This Month', value: 'this_month' },
  { label: 'Last Month', value: 'last_month' },
  { label: 'Last 7 Days', value: '7days' },
  { label: 'Last 30 Days', value: '30days' },
  { label: 'Today', value: 'today' },
  { label: 'This Year', value: 'this_year' },
  { label: 'Month & Year', value: 'month_year' },
  { label: 'All Time', value: 'all' },
  { label: 'Custom Range', value: 'custom' },
];

const MONTHS = [
  { label: 'All Months', value: 'all' },
  { label: 'January', value: '1' },
  { label: 'February', value: '2' },
  { label: 'March', value: '3' },
  { label: 'April', value: '4' },
  { label: 'May', value: '5' },
  { label: 'June', value: '6' },
  { label: 'July', value: '7' },
  { label: 'August', value: '8' },
  { label: 'September', value: '9' },
  { label: 'October', value: '10' },
  { label: 'November', value: '11' },
  { label: 'December', value: '12' },
];

const STATUS_BADGE = {
  delivered: { label: 'Delivered', bar: 'bg-slate-800', text: 'text-slate-700 bg-slate-50 border-slate-200' },
  confirmed: { label: 'Confirmed', bar: 'bg-slate-600', text: 'text-slate-700 bg-slate-50 border-slate-200' },
  shipped: { label: 'Shipped', bar: 'bg-slate-500', text: 'text-slate-700 bg-slate-50 border-slate-200' },
  pending: { label: 'Pending', bar: 'bg-slate-400', text: 'text-slate-700 bg-slate-50 border-slate-200' },
  cancelled: { label: 'Cancelled', bar: 'bg-slate-300', text: 'text-slate-600 bg-slate-50 border-slate-200' },
  returned: { label: 'Returned', bar: 'bg-slate-300', text: 'text-slate-600 bg-slate-50 border-slate-200' },
};

const salesCache = new Map();

const SalesTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white/95 px-4 py-3 rounded-xl shadow-xl border border-slate-200/90 text-xs min-w-[190px]">
      <div className="font-extrabold text-slate-900 mb-2 pb-1.5 border-b border-slate-100">{label}</div>
      <div className="space-y-1.5">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 font-bold" style={{ color: entry.color }}>
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
              <span>{entry.name}:</span>
            </span>
            <span className="font-black text-slate-900">
              {entry.dataKey === 'orders'
                ? Number(entry.value || 0).toLocaleString()
                : `৳${Number(entry.value || 0).toLocaleString()}`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const formatBDT = (val) => `৳${Number(val || 0).toLocaleString()}`;

export default function PlatformSales() {
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 5 }, (_, i) => currentYear - i);

  const [period, setPeriod] = useState('this_month');
  const [selectedYear, setSelectedYear] = useState(String(currentYear));
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [storeType, setStoreType] = useState('real');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('totalSales');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    summary: {
      totalOrders: 0,
      grossOrderValue: 0,
      totalSell: 0,
      deliveredSell: 0,
      deliveredOrders: 0,
      pendingOrders: 0,
      confirmedOrders: 0,
      shippedOrders: 0,
      cancelledOrders: 0,
      returnedOrders: 0,
      storefrontOrders: 0,
      manualOrders: 0,
      avgOrderValue: 0,
      platformSubscriptionRevenue: 0,
      paidSubscriptionsCount: 0,
      activeSellingMerchants: 0,
      totalMatchedStores: 0,
      fulfillmentRate: 0,
    },
    timeline: [],
    statusBreakdown: [],
    topMerchants: [],
    meta: { page: 1, limit: 10, total: 0, totalPages: 1, groupBy: 'day' },
  });

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchSalesOverview = useCallback(
    async (force = false) => {
      if (period === 'custom' && (!startDate || !endDate)) return;

      const params = {
        period,
        storeType,
        page,
        limit: 10,
        sortBy,
        sortOrder,
      };
      if (period === 'month_year') {
        params.year = selectedYear;
        params.month = selectedMonth;
      }
      if (period === 'custom') {
        params.startDate = startDate;
        params.endDate = endDate;
      }
      if (search) params.search = search;

      const cacheKey = JSON.stringify(params);
      if (!force && salesCache.has(cacheKey)) {
        setData(salesCache.get(cacheKey));
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await api.get('/analytics/admin/sales-overview', { params });
        const payload = res.data?.data;
        if (payload) {
          salesCache.set(cacheKey, payload);
          setData(payload);
        }
      } catch (err) {
        console.error('Failed to load platform sales overview', err);
        toast.error(err.response?.data?.message || 'Failed to load platform sales overview');
      } finally {
        setLoading(false);
      }
    },
    [period, selectedYear, selectedMonth, startDate, endDate, storeType, search, sortBy, sortOrder, page]
  );

  useEffect(() => {
    fetchSalesOverview(false);
  }, [fetchSalesOverview]);

  const { summary, timeline, statusBreakdown, topMerchants, meta } = data;
  const totalStatusCount = statusBreakdown.reduce((acc, s) => acc + (s.count || 0), 0) || 1;

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-slate-700" />
            <span>Platform Sales &amp; Revenue</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor all-merchant total sell (GMV), delivered revenue, subscription income, and top performing stores.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Store Type Tabs */}
          <div className="inline-flex items-center p-1 rounded-xl bg-white border border-slate-200 shadow-2xs gap-1">
            {[
              { id: 'real', label: 'Real Stores' },
              { id: 'demo', label: 'Demo Stores' },
              { id: 'all', label: 'All Stores' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setStoreType(tab.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  storeType === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => fetchSalesOverview(true)}
            disabled={loading}
            className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Period & Month/Year Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
          <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
          <select
            value={period}
            onChange={(e) => {
              setPeriod(e.target.value);
              setPage(1);
            }}
            className="bg-transparent text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none cursor-pointer"
          >
            {PERIOD_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {period === 'month_year' && (
          <>
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
              <span className="text-xs font-semibold text-slate-500">Year:</span>
              <select
                value={selectedYear}
                onChange={(e) => {
                  setSelectedYear(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={String(y)}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
              <span className="text-xs font-semibold text-slate-500">Month:</span>
              <select
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                {MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        {period === 'custom' && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700"
            />
          </div>
        )}

        <div className="ml-auto text-xs text-slate-500 font-medium">
          Matched Stores: <strong className="text-slate-800">{summary.totalMatchedStores}</strong> • Active Sellers:{' '}
          <strong className="text-slate-800">{summary.activeSellingMerchants}</strong>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Merchant Sell (GMV)</span>
            <span className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatBDT(summary.totalSell)}</p>
          <p className="text-xs text-slate-500 mt-1.5">
            Gross incl. cancelled: <span className="font-semibold text-slate-700">{formatBDT(summary.grossOrderValue)}</span>
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Delivered Sales</span>
            <span className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatBDT(summary.deliveredSell)}</p>
          <p className="text-xs text-slate-500 mt-1.5">
            <span className="font-semibold text-slate-700">{summary.deliveredOrders.toLocaleString()}</span> delivered orders ({summary.fulfillmentRate}% rate)
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Platform Subscription Revenue</span>
            <span className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatBDT(summary.platformSubscriptionRevenue)}</p>
          <p className="text-xs text-slate-500 mt-1.5">
            From <span className="font-semibold text-slate-700">{summary.paidSubscriptionsCount}</span> paid subscriptions in period
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Orders</span>
            <span className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-600 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{summary.totalOrders.toLocaleString()}</p>
          <p className="text-xs text-slate-500 mt-1.5">
            Storefront: <span className="font-semibold text-slate-700">{summary.storefrontOrders}</span> • Manual:{' '}
            <span className="font-semibold text-slate-700">{summary.manualOrders}</span>
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Average Order Value (AOV)</span>
            <span className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-600 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatBDT(summary.avgOrderValue)}</p>
          <p className="text-xs text-slate-500 mt-1.5">Per non-cancelled order across active stores</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Cancelled &amp; Returned</span>
            <span className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-600 flex items-center justify-center">
              <Store className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {(summary.cancelledOrders + summary.returnedOrders).toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-1.5">
            Cancelled: <span className="font-semibold text-slate-700">{summary.cancelledOrders}</span> • Returned:{' '}
            <span className="font-semibold text-slate-700">{summary.returnedOrders}</span>
          </p>
        </div>
      </div>

      {/* Charts & Order Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Sales &amp; Delivered Revenue Trend</h2>
              <p className="text-xs text-slate-500">
                Grouped by {meta.groupBy === 'month' ? 'Month' : 'Day'} for selected filter
              </p>
            </div>
          </div>

          <div className="h-[300px] w-full">
            {timeline.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeline} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="sellGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0f172a" stopOpacity={0.14} />
                      <stop offset="95%" stopColor="#0f172a" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="delivGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.12} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip content={<SalesTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="totalSell"
                    name="Total Sell"
                    stroke="#0f172a"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#sellGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="deliveredSell"
                    name="Delivered Sell"
                    stroke="#2563eb"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#delivGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                No sales data found in the selected date range.
              </div>
            )}
          </div>
        </div>

        {/* Status Breakdown */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs">
          <h2 className="text-base font-bold text-slate-900 mb-1">Order Status Breakdown</h2>
          <p className="text-xs text-slate-500 mb-4">Distribution across all orders in range</p>
          <div className="space-y-3.5">
            {['delivered', 'confirmed', 'shipped', 'pending', 'cancelled', 'returned'].map((st) => {
              const row = statusBreakdown.find((s) => s.status === st) || { count: 0, amount: 0 };
              const pct = Math.round((row.count / totalStatusCount) * 100);
              const cfg = STATUS_BADGE[st];
              return (
                <div key={st} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`px-2 py-0.5 rounded-md font-semibold border ${cfg.text}`}>{cfg.label}</span>
                    <span className="font-semibold text-slate-700">
                      {row.count} <span className="text-slate-400 font-normal">({formatBDT(row.amount)})</span>
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full ${cfg.bar} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Merchants by Sell Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-slate-500" />
              <span>Top Merchants by Sell</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Ranked store performance for the selected period</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search merchant store..."
                className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
            </div>

            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="totalSales">Top Total Sell</option>
                <option value="deliveredSales">Top Delivered Sell</option>
                <option value="orderCount">Most Orders</option>
                <option value="avgOrderValue">Highest AOV</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 text-slate-500 text-xs uppercase font-semibold">
              <tr>
                <th className="px-5 py-3.5">Rank</th>
                <th className="px-5 py-3.5">Merchant Store</th>
                <th className="px-5 py-3.5 text-right">Orders</th>
                <th className="px-5 py-3.5 text-right">Delivered</th>
                <th className="px-5 py-3.5 text-right">Cancelled</th>
                <th className="px-5 py-3.5 text-right">Avg Order Value</th>
                <th className="px-5 py-3.5 text-right">Delivered Sell</th>
                <th className="px-5 py-3.5 text-right">Total Sell (GMV)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-slate-400 text-xs">
                    Loading merchant sales leaderboard...
                  </td>
                </tr>
              ) : topMerchants.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-slate-400 text-xs">
                    No merchant sales recorded in this period.
                  </td>
                </tr>
              ) : (
                topMerchants.map((m, idx) => {
                  const rank = (meta.page - 1) * meta.limit + idx + 1;
                  return (
                    <tr key={m.tenantId} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5 font-bold text-slate-600">#{rank}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-600 overflow-hidden shrink-0">
                            {m.logo?.secure_url ? (
                              <img src={m.logo.secure_url} alt={m.name} className="w-full h-full object-cover" />
                            ) : (
                              <span>{m.name?.charAt(0)?.toUpperCase() || 'S'}</span>
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 text-xs sm:text-sm">{m.name}</p>
                            <p className="text-[11px] text-slate-400 font-mono">{m.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold text-slate-700">{m.orderCount}</td>
                      <td className="px-5 py-3.5 text-right font-medium text-slate-700">{m.deliveredCount}</td>
                      <td className="px-5 py-3.5 text-right font-medium text-slate-500">{m.cancelledCount}</td>
                      <td className="px-5 py-3.5 text-right text-slate-600">{formatBDT(m.avgOrderValue)}</td>
                      <td className="px-5 py-3.5 text-right font-semibold text-slate-700">{formatBDT(m.deliveredSales)}</td>
                      <td className="px-5 py-3.5 text-right font-bold text-slate-900">{formatBDT(m.totalSales)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>
            Page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong> ({meta.total} selling stores)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
