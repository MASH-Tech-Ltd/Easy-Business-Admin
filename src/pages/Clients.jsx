import { useSocket } from "../context/SocketContext";
import { useState, useEffect } from "react";
import api from "../utils/api";
import ClientMediaUsageCard from "../components/ClientMediaUsageCard";
import { toast } from "react-toastify";
import {
  UserPlus,
  MoreVertical,
  Shield,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  X,
  PackageMinus,
  Sparkles,
  Package,
  Layers,
  Calendar,
  Bell,
  Store,
  Globe,
  CreditCard,
  TrendingUp,
  Monitor,
  Smartphone,
  Clock,
  Eye,
  Ban,
  CheckCircle2,
} from "lucide-react";
import { OrdersModal, CustomersModal, LeadsModal } from "../components/clientDetails";
import ConfirmModal from "../components/ConfirmModal";

import { useGetAllTenantsQuery } from "../store/apiSlice";

const parseDeviceLabel = (ua) => {
  if (!ua || ua === "Unknown") return { label: "Unknown device", isMobile: false };
  const lower = ua.toLowerCase();
  const isMobile = /mobile|android|iphone|ipad|ipod/.test(lower);
  let os = "Unknown OS";
  if (lower.includes("windows")) os = "Windows";
  else if (lower.includes("iphone") || lower.includes("ipad") || lower.includes("ios")) os = "iOS";
  else if (lower.includes("android")) os = "Android";
  else if (lower.includes("mac os") || lower.includes("macintosh")) os = "macOS";
  else if (lower.includes("linux")) os = "Linux";

  let browser = "Browser";
  if (lower.includes("edg/")) browser = "Edge";
  else if (lower.includes("opr/") || lower.includes("opera")) browser = "Opera";
  else if (lower.includes("chrome") && !lower.includes("edg/")) browser = "Chrome";
  else if (lower.includes("firefox")) browser = "Firefox";
  else if (lower.includes("safari") && !lower.includes("chrome")) browser = "Safari";

  return { label: `${browser} · ${os}`, isMobile };
};

export default function Clients() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [storeType, setStoreType] = useState("real");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  const {
    data: clientsRes,
    isLoading: clientsLoading,
    refetch,
  } = useGetAllTenantsQuery({
    page,
    limit: 10,
    search,
    storeType,
    statusFilter,
    sortBy,
    sortOrder,
  });

  const clients = clientsRes?.data || [];
  const meta = clientsRes?.meta || {
    page: 1,
    limit: 10,
    totalPages: 1,
    total: 0,
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteProductsModalOpen, setIsDeleteProductsModalOpen] =
    useState(false);
  const [isDeletingProducts, setIsDeletingProducts] = useState(false);
  const [activeClient, setActiveClient] = useState(null);
  const [deviceModalClient, setDeviceModalClient] = useState(null);
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: "",
    message: "",
    confirmText: "Confirm",
    variant: "warning",
    isLoading: false,
    onConfirm: () => {},
  });

  const [formData, setFormData] = useState({
    tenantName: "",
    domain: "",
    subdomain: "",
    adminName: "",
    adminEmail: "",
    adminPassword: "",
  });

  const [editFormData, setEditFormData] = useState({
    name: "",
    customDomain: "",
    subdomain: "",
    status: "",
    isOnline: true,
    showDemoSeed: true,
  });

  const [detailsView, setDetailsView] = useState(null); // orders | leads | customers
  const [activeMetrics, setActiveMetrics] = useState(null);
  const [metricsLoading, setMetricsLoading] = useState(false);
  const [metricsFilter, setMetricsFilter] = useState("lifetime");
  const [metricsMonth, setMetricsMonth] = useState(new Date().getMonth() + 1);
  const [metricsYear, setMetricsYear] = useState(new Date().getFullYear());
  const [metricsStartDate, setMetricsStartDate] = useState("");
  const [metricsEndDate, setMetricsEndDate] = useState("");

  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleRefresh = () => {
      if (typeof refetch === 'function') refetch();
    };

    socket.on("refresh_tenants", handleRefresh);

    return () => {
      socket.off("refresh_tenants", handleRefresh);
    };
  }, [socket]);

  const fetchClients = () => {
    refetch();
  }; // Stub to allow explicit refetch if needed by modals

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setSearch(searchInput);
      setPage(1); // Reset page on new search
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchInput]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/tenants/create-tenant", formData);
      if (res.data.success || res.data.status === "ok") {
        toast.success(
          res.data.message || "Client store and admin created successfully!",
        );
        setIsModalOpen(false);
        setFormData({
          tenantName: "",
          domain: "",
          subdomain: "",
          adminName: "",
          adminEmail: "",
          adminPassword: "",
        });
        fetchClients();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to onboard client");
    }
  };

  const fetchClientMetrics = async (clientId) => {
    try {
      setMetricsLoading(true);
      let query = `?filter=${metricsFilter}`;
      if (metricsFilter === 'month') {
        query += `&month=${metricsMonth}&year=${metricsYear}`;
      } else if (metricsFilter === 'custom') {
        query += `&startDate=${metricsStartDate}&endDate=${metricsEndDate}`;
      }
      const res = await api.get(`/tenants/${clientId}/metrics${query}`);
      if (res.data?.status === "ok" || res.data?.success) {
        setActiveMetrics(res.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch client metrics");
    } finally {
      setMetricsLoading(false);
    }
  };

  useEffect(() => {
    if (isEditModalOpen && activeClient) {
      fetchClientMetrics(activeClient._id);
    }
  }, [metricsFilter, metricsMonth, metricsYear, metricsStartDate, metricsEndDate]);

  const openEditModal = (client) => {
    setActiveClient(client);
    setEditFormData({
      name: client.name,
      customDomain: client.customDomain || "",
      subdomain: client.slug || "",
      status: client.status,
      isOnline: client.isOnline !== false,
      showDemoSeed: client.showDemoSeed !== false,
    });
    setActiveMetrics(null);
    fetchClientMetrics(client._id);
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...editFormData, slug: editFormData.subdomain };
      delete payload.subdomain;
      const res = await api.patch(
        `/tenants/update-tenant/${activeClient._id}`,
        payload,
      );
      if (res.data.success || res.data.status === "ok") {
        toast.success("Client updated successfully");
        setIsEditModalOpen(false);
        fetchClients();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update client");
    }
  };

  const openDeleteProductsModal = (client) => {
    setActiveClient(client);
    setIsDeleteProductsModalOpen(true);
  };

  const handleDeleteProductsSubmit = async () => {
    try {
      setIsDeletingProducts(true);
      const res = await api.delete(`/products/tenant/${activeClient._id}/all`);
      if (res.data.success || res.data.status === "ok") {
        toast.success("All products and categories for this store deleted successfully");
        setIsDeleteProductsModalOpen(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete products");
    } finally {
      setIsDeletingProducts(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Client Management
          </h2>
          <p className="text-slate-500 mt-1">
            Onboard and manage tenant stores.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto cursor-pointer"
        >
          <UserPlus className="w-4 h-4" /> Onboard Client
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            label: "Total Shops",
            value: meta.total ?? clients.length,
            icon: Store,
          },
          {
            label: "Online Stores",
            value: clients.filter((c) => c.isOnline !== false).length,
            icon: Globe,
          },
          {
            label: "Active Plans",
            value: clients.filter(
              (c) =>
                c.subscription &&
                c.subscription.status === "active" &&
                (!c.subscription.endDate || new Date(c.subscription.endDate) >= new Date())
            ).length,
            icon: CreditCard,
          },
          {
            label: "Total Products",
            value: clients.reduce((sum, c) => sum + (c.totalProducts ?? 0), 0).toLocaleString(),
            icon: Package,
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">{stat.label}</p>
                <p className="text-lg sm:text-2xl font-bold text-slate-900 tabular-nums mt-0.5">{stat.value}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        {/* Store Type Separation Tabs (Real vs Demo vs All) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100/80 border border-slate-200/70 gap-1">
            {[
              { id: "real", label: "Real Stores" },
              { id: "demo", label: "Demo Stores" },
              { id: "all", label: "All Stores" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setStoreType(tab.id);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  storeType === tab.id
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/70"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-medium text-slate-500">
            Showing <strong className="text-slate-800">{meta.total}</strong> {storeType === "real" ? "real merchant stores" : storeType === "demo" ? "platform demo stores" : "total stores"}
          </span>
        </div>

        {/* Search + Status Filter + Sort */}
        <div className="flex flex-col lg:flex-row gap-3 justify-between items-stretch lg:items-center">
          <div className="relative w-full lg:w-80 xl:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search clients by name, subdomain or domain..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full lg:w-auto">
            <div className="flex-1 sm:flex-initial flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
              <Filter className="w-4 h-4 text-slate-500 shrink-0" />
              <select
                className="bg-transparent text-sm font-medium text-slate-700 focus:outline-none cursor-pointer w-full"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All Statuses</option>
                <option value="expired">Expired Plan</option>
                <option value="active_plan">Active Plan</option>
                <option value="trial">Free Trial</option>
                <option value="paid">Paid Plans</option>
                <option value="online">Online Only</option>
                <option value="offline">Offline Only</option>
                <option value="suspended">Suspended / Inactive</option>
              </select>
            </div>
            <div className="flex-1 sm:flex-initial flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
              <select
                className="bg-transparent text-sm font-medium text-slate-700 focus:outline-none cursor-pointer w-full"
                value={`${sortBy}:${sortOrder}`}
                onChange={(e) => {
                  const [sb, so] = e.target.value.split(":");
                  setSortBy(sb);
                  setSortOrder(so);
                  setPage(1);
                }}
              >
                <option value="createdAt:desc">Newest First</option>
                <option value="createdAt:asc">Oldest First</option>
                <option value="name:asc">Name (A–Z)</option>
                <option value="name:desc">Name (Z–A)</option>
                <option value="status:asc">Account Status</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
          <thead className="bg-slate-100/50 text-slate-500 text-sm font-medium">
            <tr>
              <th className="px-6 py-4">Store Name</th>
              <th className="px-6 py-4">Subdomain</th>
              <th className="px-6 py-4">Domain</th>
              <th className="px-6 py-4">Owner Email</th>
              <th className="px-6 py-4 min-w-[180px]">Last Login &amp; Device</th>
              <th className="px-6 py-4 text-center">Store Mode</th>
              <th className="px-6 py-4 min-w-[220px]">Subscription & Plan</th>
              <th className="px-6 py-4 text-center">Products</th>
              <th className="px-6 py-4 text-center">Categories</th>
              <th className="px-6 py-4">Account Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/60">
            {clients.map((client) => (
              <tr
                key={client._id}
                className="hover:bg-slate-50/50 transition-colors"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    {client.ownerId?.avatar?.secure_url ? (
                      <img
                        src={client.ownerId.avatar.secure_url}
                        alt={client.name}
                        className="w-10 h-10 min-w-[40px] min-h-[40px] aspect-square shrink-0 rounded-xl object-cover shadow-sm border border-slate-200"
                      />
                    ) : (
                      <div className="w-10 h-10 min-w-[40px] min-h-[40px] aspect-square shrink-0 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm shadow-sm border border-blue-200/50">
                        {client.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-slate-800">
                        {client.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        ID: {client._id.slice(-6)}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600 font-medium">
                  {client.slug || "N/A"}
                </td>
                <td className="px-6 py-4 text-slate-600 font-medium">
                  {client.domain || "N/A"}
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Shield className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>{client.ownerId?.email || "N/A"}</span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-medium">
                      <Bell
                        className={`w-3.5 h-3.5 ${
                          (client.fcmTokenCount ?? 0) > 0 ? "text-blue-600" : "text-slate-400"
                        }`}
                      />
                      <span
                        className={`px-2 py-0.5 rounded-full border ${
                          (client.fcmTokenCount ?? 0) > 0
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-slate-50 text-slate-500 border-slate-200"
                        }`}
                      >
                        FCM Tokens: {client.fcmTokenCount ?? 0} / {client.maxFcmTokens ?? 2}
                      </span>
                    </div>
                  </div>
                </td>

                {/* Last Login & Device Info Column */}
                <td className="px-6 py-4">
                  {client.lastLoginAt ? (
                    (() => {
                      const dev = parseDeviceLabel(client.lastLoginDevice);
                      const DevIcon = dev.isMobile ? Smartphone : Monitor;
                      const devicesCount = Array.isArray(client.loginDevices) ? client.loginDevices.length : 0;
                      const hasBanned = Array.isArray(client.loginDevices) && client.loginDevices.some((d) => d.isBanned);
                      return (
                        <div className="flex flex-col gap-1 min-w-[175px]" title={client.lastLoginDevice || ""}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              {new Date(client.lastLoginAt).toLocaleString("en-US", {
                                month: "short",
                                day: "numeric",
                                hour: "numeric",
                                minute: "2-digit",
                              })}
                            </span>
                            {hasBanned && (
                              <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-rose-50 text-rose-700 border border-rose-200">
                                Banned
                              </span>
                            )}
                          </div>
                          <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                            <DevIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate max-w-[150px]">{dev.label}</span>
                          </span>
                          <div className="flex items-center justify-between gap-2">
                            {client.lastLoginIp ? (
                              <span className="text-[10px] font-mono text-slate-400">
                                IP: {client.lastLoginIp}
                              </span>
                            ) : (
                              <span />
                            )}
                            <button
                              type="button"
                              onClick={() => setDeviceModalClient(client)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-md transition-colors cursor-pointer"
                              title="View all login devices & ban options"
                            >
                              <Eye className="w-3 h-3 text-slate-500" />
                              <span>{devicesCount > 0 ? `Devices (${devicesCount})` : "Details"}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <span className="text-xs text-slate-400">No login recorded</span>
                  )}
                </td>

                {/* Store Online / Offline Manual Toggle Column */}
                <td className="px-6 py-4 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      title={client.isOnline !== false ? "Click to set Store Offline" : "Click to set Store Online"}
                      onClick={() => {
                        const newOnline = client.isOnline === false;
                        setConfirmState({
                          isOpen: true,
                          title: newOnline ? "Set Store Online?" : "Set Store Offline?",
                          message: newOnline
                            ? `Are you sure you want to bring "${client.name}" back ONLINE? Customers will be able to access the storefront.`
                            : `Are you sure you want to take "${client.name}" OFFLINE? Customers will not be able to browse or place orders while offline.`,
                          confirmText: newOnline ? "Set Online" : "Set Offline",
                          variant: newOnline ? "info" : "warning",
                          isLoading: false,
                          onConfirm: async () => {
                            setConfirmState((prev) => ({ ...prev, isLoading: true }));
                            try {
                              const res = await api.patch(`/tenants/update-tenant/${client._id}`, { isOnline: newOnline });
                              if (res.data.success || res.data.status === "ok") {
                                toast.success(`Store set to ${newOnline ? "ONLINE" : "OFFLINE"} for ${client.name}`);
                                fetchClients();
                              }
                            } catch (error) {
                              toast.error("Failed to update store online status");
                            } finally {
                              setConfirmState((prev) => ({ ...prev, isOpen: false, isLoading: false }));
                            }
                          },
                        });
                      }}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        client.isOnline !== false ? "bg-emerald-600" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                          client.isOnline !== false ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                    <span className={`text-[11px] font-semibold uppercase tracking-wide ${client.isOnline !== false ? "text-slate-700" : "text-slate-400"}`}>
                      {client.isOnline !== false ? "Online" : "Offline"}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-center">
                    <button
                      type="button"
                      title={client.isPlatformDemo ? "Marked as Platform Demo (revenue excluded). Click to mark as regular merchant." : "Click to mark as Platform Demo (exclude from revenue)"}
                      onClick={() => {
                        const nextDemo = !client.isPlatformDemo;
                        setConfirmState({
                          isOpen: true,
                          title: nextDemo ? "Mark as Platform Demo?" : "Mark as Regular Store?",
                          message: nextDemo
                            ? `Mark "${client.name}" as a Platform Demo store? Its revenue will be excluded from platform totals.`
                            : `Switch "${client.name}" back to a Regular Store? Its revenue will be included in platform totals.`,
                          confirmText: nextDemo ? "Mark Platform Demo" : "Mark Regular Store",
                          variant: "warning",
                          isLoading: false,
                          onConfirm: async () => {
                            setConfirmState((prev) => ({ ...prev, isLoading: true }));
                            try {
                              const res = await api.patch(`/tenants/update-tenant/${client._id}`, { isPlatformDemo: nextDemo });
                              if (res.data.success || res.data.status === "ok") {
                                toast.success(`${client.name} marked as ${nextDemo ? "Platform Demo (0 revenue)" : "Regular Store"}`);
                                fetchClients();
                              }
                            } catch (error) {
                              toast.error("Failed to update platform demo flag");
                            } finally {
                              setConfirmState((prev) => ({ ...prev, isOpen: false, isLoading: false }));
                            }
                          },
                        });
                      }}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors cursor-pointer ${
                        client.isPlatformDemo
                          ? "bg-slate-800 text-white border-slate-800 hover:bg-slate-700"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {client.isPlatformDemo ? "Platform Demo" : "Regular Store"}
                    </button>
                  </div>
                </td>

                {/* Subscription Plan & Status Column */}
                <td className="px-6 py-3 min-w-[210px]">
                  <div className="flex flex-col gap-1 items-start">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-semibold text-slate-800">
                        {client.subscription?.isTrial || client.subscription?.packageName === "Free Trial"
                          ? "Free Trial"
                          : client.subscription?.packageName || client.package?.name || "No Plan"}
                      </span>

                      {/* Dynamic Status Badge calculated from Expire Date */}
                      {(() => {
                        const sub = client.subscription;
                        if (!sub) {
                          return (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide bg-slate-100 text-slate-500 border border-slate-200">
                              None
                            </span>
                          );
                        }
                        const isExpired = sub.endDate && new Date(sub.endDate) < new Date();
                        const effectiveStatus = isExpired ? "expired" : sub.status;

                        return (
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide border ${
                            effectiveStatus === "active"
                              ? "bg-slate-100 text-slate-700 border-slate-200"
                              : effectiveStatus === "expired"
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}>
                            {effectiveStatus}
                          </span>
                        );
                      })()}
                    </div>

                    {/* Compact Expire Date display */}
                    {client.subscription?.endDate && (
                      <div className="flex flex-col gap-0.5">
                        <span className={`text-[11px] font-medium flex items-center gap-1 ${
                          new Date(client.subscription.endDate) < new Date()
                            ? "text-rose-600"
                            : "text-slate-400"
                        }`}>
                          <Calendar className="w-3 h-3 opacity-70" />
                          {new Date(client.subscription.endDate) < new Date() ? "Expired: " : "Exp: "}
                          {new Date(client.subscription.endDate).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                        {client.subscription?.isRenewed && client.subscription?.extendedEndDate && (
                          <span className="text-[10px] font-medium text-slate-500">
                            Extended to {new Date(client.subscription.extendedEndDate).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </td>

                <td className="px-6 py-4 text-center">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200 tabular-nums">
                    <Package className="w-3.5 h-3.5 text-slate-500" />
                    {client.totalProducts ?? 0}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200 tabular-nums">
                    <Layers className="w-3.5 h-3.5 text-slate-500" />
                    {client.totalCategories ?? 0}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wide border ${
                      client.status === "active"
                        ? "bg-slate-50 text-slate-700 border-slate-200"
                        : client.status === "banned"
                        ? "bg-red-50 text-red-700 border-red-200"
                        : "bg-slate-100 text-slate-600 border-slate-200"
                    }`}
                  >
                    {client.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      title={client.showDemoSeed !== false ? "Disable Demo Seed Button" : "Enable Demo Seed Button"}
                      onClick={() => {
                        const newStatus = client.showDemoSeed === false;
                        setConfirmState({
                          isOpen: true,
                          title: newStatus ? "Enable Demo Seed?" : "Disable Demo Seed?",
                          message: `Are you sure you want to ${newStatus ? "enable" : "disable"} the Demo Seed button for "${client.name}"?`,
                          confirmText: newStatus ? "Enable" : "Disable",
                          variant: "info",
                          isLoading: false,
                          onConfirm: async () => {
                            setConfirmState((prev) => ({ ...prev, isLoading: true }));
                            try {
                              const res = await api.patch(`/tenants/update-tenant/${client._id}`, { showDemoSeed: newStatus });
                              if (res.data.success || res.data.status === "ok") {
                                toast.success(`Demo Seed ${newStatus ? "enabled" : "disabled"} for ${client.name}`);
                                fetchClients();
                              }
                            } catch (error) {
                              toast.error("Failed to update demo seed status");
                            } finally {
                              setConfirmState((prev) => ({ ...prev, isOpen: false, isLoading: false }));
                            }
                          },
                        });
                      }}
                      className={`w-8 h-8 inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                        client.showDemoSeed !== false
                          ? "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                          : "bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100"
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Edit Shop"
                      onClick={() => openEditModal(client)}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Delete All Products & Categories"
                      onClick={() => openDeleteProductsModal(client)}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
                    >
                      <PackageMinus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {clients.length === 0 && (
              <tr>
                <td
                  colSpan="10"
                  className="px-6 py-8 text-center text-slate-500"
                >
                  No clients found matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>

        {/* Pagination Footer */}
        {meta.total > 0 && (
          <div className="px-6 py-4 bg-white/50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-medium">
                {clients.length > 0 ? (meta.page - 1) * meta.limit + 1 : 0}
              </span>{" "}
              to{" "}
              <span className="font-medium">
                {Math.min(meta.page * meta.limit, meta.total)}
              </span>{" "}
              of <span className="font-medium">{meta.total}</span> results
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={meta.page === 1}
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="text-sm font-medium text-slate-700 px-4">
                Page {meta.page} of {meta.totalPages}
              </div>
              <button
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                disabled={meta.page >= meta.totalPages}
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50  flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl transform transition-all max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-slate-800 mb-6">
              Onboard New Client
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Store Name
                  </label>
                  <input
                    required
                    type="text"
                    className="input-field"
                    value={formData.tenantName}
                    onChange={(e) =>
                      setFormData({ ...formData, tenantName: e.target.value })
                    }
                    placeholder="Mikes MASH ECO"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Subdomain{" "}
                    <span className="text-slate-400 font-normal">
                      (Optional)
                    </span>
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    value={formData.subdomain}
                    onChange={(e) =>
                      setFormData({ ...formData, subdomain: e.target.value })
                    }
                    placeholder="mikes-MASH ECO"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Domain{" "}
                  <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={formData.domain}
                  onChange={(e) =>
                    setFormData({ ...formData, domain: e.target.value })
                  }
                  placeholder="mikes.famous.com"
                />
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-500" /> Store Admin
                  Details
                </h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Admin Name
                    </label>
                    <input
                      required
                      type="text"
                      className="input-field"
                      value={formData.adminName}
                      onChange={(e) =>
                        setFormData({ ...formData, adminName: e.target.value })
                      }
                      placeholder="Mike Ross"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Admin Email
                    </label>
                    <input
                      required
                      type="email"
                      className="input-field"
                      value={formData.adminEmail}
                      onChange={(e) =>
                        setFormData({ ...formData, adminEmail: e.target.value })
                      }
                      placeholder="mike@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Admin Password
                    </label>
                    <input
                      required
                      type="password"
                      className="input-field"
                      value={formData.adminPassword}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          adminPassword: e.target.value,
                        })
                      }
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors font-medium"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary">
                  Onboard Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-2 sm:p-4 overflow-hidden">
          <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[92vh] shadow-2xl flex flex-col border border-slate-200 overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/70 shrink-0">
              <div className="min-w-0">
                <h3 className="text-lg sm:text-xl font-bold text-slate-800 truncate">
                  Manage Client Store
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5 truncate">
                  Update store details and view merchant information
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors bg-white p-2 rounded-lg border border-slate-200 shrink-0 ml-3 cursor-pointer"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            <form
              onSubmit={handleEditSubmit}
              className="flex-1 min-h-0 flex flex-col overflow-hidden"
            >
              <div className="p-4 sm:p-6 flex-1 min-h-0 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Side: Edit Store Details */}
                <div className="lg:col-span-6 space-y-5 min-w-0">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                    <Shield className="w-4 h-4 text-slate-600" />
                    <h4 className="font-semibold text-slate-800 text-sm">
                      Store Configuration
                    </h4>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Store Name
                    </label>
                    <input
                      required
                      type="text"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-sm"
                      value={editFormData.name}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          name: e.target.value,
                        })
                      }
                      placeholder="Store Name"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Subdomain
                      </label>
                      <input
                        type="text"
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-sm"
                        value={editFormData.subdomain}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            subdomain: e.target.value,
                          })
                        }
                        placeholder="subdomain"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">
                        .localhost:3000
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Custom Domain
                      </label>
                      <input
                        type="text"
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-sm"
                        value={editFormData.customDomain}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            customDomain: e.target.value,
                          })
                        }
                        placeholder="e.g. domain.com"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Status
                    </label>
                    <select
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-sm font-medium"
                      value={editFormData.status}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          status: e.target.value,
                        })
                      }
                    >
                      <option value="active">Active</option>
                      <option value="pending">Pending</option>
                      <option value="inactive">Inactive</option>
                      <option value="suspended">Suspended</option>
                      <option value="banned">Banned</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Store Mode (Online / Offline)
                    </label>
                    <select
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-sm font-medium"
                      value={editFormData.isOnline ? "true" : "false"}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          isOnline: e.target.value === "true",
                        })
                      }
                    >
                      <option value="true">Online (Storefront Live)</option>
                      <option value="false">Offline (Maintenance Mode)</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl mt-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Show Demo Seed Button</label>
                      <p className="text-xs text-slate-500 mt-0.5">Allow merchant to seed demo data in their dashboard</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditFormData({ ...editFormData, showDemoSeed: !editFormData.showDemoSeed })}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${editFormData.showDemoSeed ? 'bg-blue-600' : 'bg-slate-300'}`}
                      role="switch"
                      aria-checked={editFormData.showDemoSeed}
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${editFormData.showDemoSeed ? 'translate-x-5' : 'translate-x-0'}`}
                      />
                    </button>
                  </div>

                  {/* Advanced Analytics */}
                  <div className="mt-6 border-t border-slate-200 pt-5">
                    <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
                      <TrendingUp className="w-4 h-4 text-slate-600" />
                      <h4 className="font-semibold text-slate-800 text-sm">Revenue & Order Analytics</h4>
                    </div>
                    {metricsLoading ? (
                      <div className="animate-pulse flex flex-col space-y-4">
                        <div className="h-24 bg-slate-100 rounded-xl"></div>
                        <div className="h-24 bg-slate-100 rounded-xl"></div>
                      </div>
                    ) : activeMetrics && activeMetrics.advancedAnalytics ? (
                      <div className="space-y-4">
                        {/* Revenue Dashboard */}
                        <div className="bg-white p-4 rounded-xl border border-slate-200">
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">Revenue Dashboard</p>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 min-w-0">
                              <p className="text-[10px] font-semibold text-slate-500 uppercase">Total Sales</p>
                              <p className="text-base sm:text-lg font-bold text-slate-900 tabular-nums mt-0.5 break-words">
                                ৳{Number(activeMetrics.advancedAnalytics.filteredRevenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </p>
                              <p className="text-[10px] text-slate-500 mt-0.5">
                                {activeMetrics.advancedAnalytics.filteredDeliveredOrders || 0} orders (excl. cancelled &amp; returned)
                              </p>
                            </div>
                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 min-w-0">
                              <p className="text-[10px] font-semibold text-slate-500 uppercase">Confirmed Sales</p>
                              <p className="text-base sm:text-lg font-bold text-slate-900 tabular-nums mt-0.5 break-words">
                                ৳{Number(activeMetrics.advancedAnalytics.confirmedRevenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </p>
                              <p className="text-[10px] text-slate-500 mt-0.5">
                                {activeMetrics.advancedAnalytics.confirmedOrders || 0} orders (excl. pending, cancelled &amp; returned)
                              </p>
                            </div>
                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 min-w-0">
                              <p className="text-[10px] font-semibold text-slate-500 uppercase">This Month</p>
                              <p className="text-sm sm:text-base font-bold text-slate-900 tabular-nums mt-0.5 break-words">
                                ৳{Number(activeMetrics.advancedAnalytics.thisMonthRevenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </p>
                            </div>
                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 min-w-0">
                              <p className="text-[10px] font-semibold text-slate-500 uppercase">This Year</p>
                              <p className="text-sm sm:text-base font-bold text-slate-900 tabular-nums mt-0.5 break-words">
                                ৳{Number(activeMetrics.advancedAnalytics.thisYearRevenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </p>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-2.5 pt-2.5 border-t border-slate-100">
                            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 min-w-0">
                              <p className="text-[10px] font-semibold text-slate-500 uppercase">Pending Amount</p>
                              <p className="text-sm font-bold text-slate-900 tabular-nums mt-0.5 break-words">
                                ৳{Number(activeMetrics.advancedAnalytics.pendingAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </p>
                              <p className="text-[10px] text-slate-500 mt-0.5">
                                {activeMetrics.advancedAnalytics.pipeline?.pending || 0} orders
                              </p>
                            </div>
                            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 min-w-0">
                              <p className="text-[10px] font-semibold text-slate-500 uppercase">Cancelled Amount</p>
                              <p className="text-sm font-bold text-rose-600 tabular-nums mt-0.5 break-words">
                                ৳{Number(activeMetrics.advancedAnalytics.cancelledAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </p>
                              <p className="text-[10px] text-slate-500 mt-0.5">
                                {activeMetrics.advancedAnalytics.pipeline?.cancelled || 0} orders
                              </p>
                            </div>
                            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 min-w-0">
                              <p className="text-[10px] font-semibold text-slate-500 uppercase">Returned Amount</p>
                              <p className="text-sm font-bold text-slate-900 tabular-nums mt-0.5 break-words">
                                ৳{Number(activeMetrics.advancedAnalytics.returnedAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </p>
                              <p className="text-[10px] text-slate-500 mt-0.5">
                                {activeMetrics.advancedAnalytics.pipeline?.returned || 0} orders
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Order Pipeline */}
                        <div className="bg-white p-4 rounded-xl border border-slate-200">
                           <div className="flex items-center justify-between gap-2 mb-3">
                             <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">Order Pipeline</p>
                             <button
                               type="button"
                               onClick={() => setDetailsView("orders")}
                               className="px-3 py-1 text-[11px] font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg transition-colors cursor-pointer shrink-0"
                             >
                               View Details
                             </button>
                           </div>
                           <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center">
                             <div className="bg-slate-50 rounded-lg py-2 px-2 border border-slate-200/80 min-w-0">
                                <p className="text-sm font-bold text-slate-900 tabular-nums">{activeMetrics.advancedAnalytics.pipeline?.pending || 0}</p>
                                <p className="text-[10px] font-semibold text-slate-500 uppercase mt-0.5">Pending</p>
                             </div>
                             <div className="bg-slate-50 rounded-lg py-2 px-2 border border-slate-200/80 min-w-0">
                                <p className="text-sm font-bold text-slate-900 tabular-nums">{activeMetrics.advancedAnalytics.pipeline?.confirmed || 0}</p>
                                <p className="text-[10px] font-semibold text-slate-500 uppercase mt-0.5">Confirmed</p>
                             </div>
                             <div className="bg-slate-50 rounded-lg py-2 px-2 border border-slate-200/80 min-w-0">
                                <p className="text-sm font-bold text-slate-900 tabular-nums">{activeMetrics.advancedAnalytics.pipeline?.shipped || 0}</p>
                                <p className="text-[10px] font-semibold text-slate-500 uppercase mt-0.5">Shipped</p>
                             </div>
                             <div className="bg-slate-50 rounded-lg py-2 px-2 border border-slate-200/80 min-w-0">
                                <p className="text-sm font-bold text-slate-900 tabular-nums">{activeMetrics.advancedAnalytics.pipeline?.delivered || 0}</p>
                                <p className="text-[10px] font-semibold text-slate-500 uppercase mt-0.5">Delivered</p>
                             </div>
                             <div className="bg-slate-50 rounded-lg py-2 px-2 border border-slate-200/80 min-w-0 col-span-2 sm:col-span-1">
                                <p className={`text-sm font-bold tabular-nums ${(activeMetrics.advancedAnalytics.pipeline?.cancelled || 0) > 0 ? "text-rose-600" : "text-slate-900"}`}>
                                  {activeMetrics.advancedAnalytics.pipeline?.cancelled || 0}
                                </p>
                                <p className="text-[10px] font-semibold text-slate-500 uppercase mt-0.5">Cancelled</p>
                             </div>
                           </div>
                        </div>

                        {/* Subscription Dates */}
                        {activeMetrics.subscription && (
                           <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                             <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Sub Start Date</p>
                                <p className="text-sm font-semibold text-slate-700">{new Date(activeMetrics.subscription.startDate).toLocaleDateString()}</p>
                             </div>
                             <div className="text-right">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Sub Expiry Date</p>
                                <p className="text-sm font-semibold text-slate-700">{new Date(activeMetrics.subscription.endDate).toLocaleDateString()}</p>
                             </div>
                           </div>
                        )}
                        <ClientMediaUsageCard tenantId={activeClient?._id} />
                      </div>
                    ) : (
                      <div className="text-slate-400 text-sm italic">
                        Select a filter to view analytics
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Side: Merchant / Tenant Details Read-only */}
                <div className="lg:col-span-6 bg-slate-50/70 p-4 sm:p-5 rounded-xl border border-slate-200/80 space-y-5 min-w-0">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-200/60">
                    <UserPlus className="w-4 h-4 text-slate-600" />
                    <h4 className="font-semibold text-slate-800 text-sm">
                      Merchant Information
                    </h4>
                  </div>

                  {activeClient?.ownerId ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-4 mb-2">
                        {activeClient.ownerId.avatar?.secure_url ? (
                          <img
                            src={activeClient.ownerId.avatar.secure_url}
                            alt={activeClient.ownerId.name}
                            className="w-14 h-14 min-w-[56px] min-h-[56px] aspect-square shrink-0 rounded-xl object-cover shadow-sm border border-slate-200"
                          />
                        ) : (
                          <div className="w-14 h-14 min-w-[56px] min-h-[56px] aspect-square shrink-0 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center font-bold text-xl shadow-sm border border-slate-200/50">
                            {activeClient.ownerId.name?.charAt(0)?.toUpperCase() || "?"}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-slate-800 text-lg">
                            {activeClient.ownerId.name}
                          </p>
                          <span className="inline-block px-2.5 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-md text-[10px] font-bold uppercase tracking-wider mt-0.5">
                            Store Admin
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3">
                        <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                            Email Address
                          </p>
                          <p className="text-sm font-medium text-slate-700">
                            {activeClient.ownerId.email}
                          </p>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                            Contact Phone
                          </p>
                          <p className="text-sm font-medium text-slate-700">
                            {activeClient.ownerId.phone || "Not provided"}
                          </p>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-slate-200/80">
                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                            Store Database ID
                          </p>
                          <p className="text-xs sm:text-sm font-mono text-slate-600 break-all">
                            {activeClient._id || "N/A"}
                          </p>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-slate-200/80">
                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                            Last Login &amp; Device
                          </p>
                          {activeClient.lastLoginAt ? (
                            <div className="text-xs sm:text-sm text-slate-700 space-y-0.5">
                              <p className="font-medium">
                                {new Date(activeClient.lastLoginAt).toLocaleString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                  hour: "numeric",
                                  minute: "2-digit",
                                })}
                              </p>
                              <p className="text-xs text-slate-500">
                                {parseDeviceLabel(activeClient.lastLoginDevice).label}
                                {activeClient.lastLoginIp ? ` · IP: ${activeClient.lastLoginIp}` : ""}
                              </p>
                            </div>
                          ) : (
                            <p className="text-xs text-slate-400">No login recorded yet</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
                      No merchant details associated.
                    </div>
                  )}

                  <div className="mt-6 border-t border-slate-200/60 pt-5">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-slate-800 text-sm uppercase tracking-wide">
                        Store Metrics
                      </h4>
                      <select 
                        className="text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-blue-500 shadow-sm"
                        value={metricsFilter === 'month' ? `${metricsYear}-${metricsMonth}` : metricsFilter}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'lifetime' || val === 'custom') {
                            setMetricsFilter(val);
                          } else {
                            setMetricsFilter('month');
                            const [y, m] = val.split('-');
                            setMetricsYear(y);
                            setMetricsMonth(m);
                          }
                        }}
                      >
                        <option value="lifetime">Lifetime</option>
                        {Array.from({ length: 12 }, (_, i) => {
                          const d = new Date();
                          d.setMonth(d.getMonth() - i);
                          return (
                            <option key={i} value={`${d.getFullYear()}-${d.getMonth() + 1}`}>
                              {d.toLocaleString('default', { month: 'long' })} {d.getFullYear()}
                            </option>
                          );
                        })}
                        <option value="custom">Custom Range</option>
                      </select>
                    </div>

                    {metricsFilter === 'custom' && (
                      <div className="flex items-center gap-2 mb-4 bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
                        <input type="date" className="text-xs font-medium text-slate-600 bg-transparent border-none outline-none w-full" value={metricsStartDate} onChange={e => setMetricsStartDate(e.target.value)} />
                        <span className="text-slate-400 text-xs font-bold">-</span>
                        <input type="date" className="text-xs font-medium text-slate-600 bg-transparent border-none outline-none w-full" value={metricsEndDate} onChange={e => setMetricsEndDate(e.target.value)} />
                      </div>
                    )}

                    {metricsLoading ? (
                      <div className="animate-pulse flex flex-col space-y-4 mt-2">
                        <div className="h-24 bg-slate-200 rounded-xl w-full"></div>
                        <div className="h-24 bg-slate-200 rounded-xl w-full"></div>
                      </div>
                    ) : activeMetrics ? (
                      <div className="space-y-4">
                        {/* Summary Metrics Grid */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex flex-col justify-between">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                              Total Orders
                            </p>
                            <p className="text-lg font-bold text-slate-900 tabular-nums">
                              {activeMetrics.totalOrders}
                            </p>
                          </div>
                          <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex flex-col justify-between">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                              Fraud Checks
                            </p>
                            <p className="text-lg font-bold text-slate-900 tabular-nums">
                              {activeMetrics.fraudChecks}
                            </p>
                          </div>
                          <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex flex-col justify-between">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                              Categories
                            </p>
                            <div>
                              <p className="text-lg font-bold text-slate-900 tabular-nums">
                                {activeMetrics.totalCategories}
                              </p>
                              <p className="text-[10px] text-slate-500 mt-0.5">
                                <span className="font-semibold text-slate-700">
                                  {activeMetrics.activeCategories}
                                </span>{" "}
                                Active
                              </p>
                            </div>
                          </div>
                          <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex flex-col justify-between">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                              Products
                            </p>
                            <div>
                              <p className="text-lg font-bold text-slate-900 tabular-nums">
                                {activeMetrics.totalProducts}
                              </p>
                              <p className="text-[10px] text-slate-500 mt-0.5">
                                <span className="font-semibold text-slate-700">
                                  {activeMetrics.activeProducts}
                                </span>{" "}
                                Active
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Subscription & Addons Details */}
                        {activeMetrics.subscription && (
                          <div className="bg-white p-4 rounded-xl border border-slate-200">
                            <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                              <div>
                                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                                  Active Subscription
                                </p>
                                <p className="text-sm font-bold text-slate-800">
                                  {activeMetrics.subscription.packageId?.name || (activeMetrics.subscription.isTrial ? 'Free Trial' : 'Custom')}
                                </p>
                              </div>
                              <span className="px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-md text-[10px] font-bold uppercase">
                                {activeMetrics.subscription.status}
                              </span>
                            </div>

                            {activeMetrics.subscription.purchasedAddons?.length > 0 && (
                              <div className="mt-3">
                                <div className="flex items-center justify-between mb-2">
                                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Add-on Usage</p>
                                  <button type="button" onClick={() => setDetailsView("leads")} title="Abandoned checkout details" className="px-2.5 py-1 text-[11px] font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg transition-colors cursor-pointer">View Details</button>
                                </div>
                                <div className="space-y-3">
                                  {activeMetrics.subscription.purchasedAddons.map((addon, idx) => (
                                    <div key={idx}>
                                      <div className="flex justify-between text-xs font-medium mb-1">
                                        <span className="text-slate-700">{addon.addonId?.name || 'Unknown Add-on'}</span>
                                        <span className="text-slate-500">{addon.used} / {addon.limit}</span>
                                      </div>
                                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                                        <div 
                                          className="bg-blue-500 h-1.5 rounded-full transition-all" 
                                          style={{ width: `${Math.min((addon.used / Math.max(addon.limit, 1)) * 100, 100)}%` }}
                                        ></div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                            Courier Integration
                          </p>
                          <p className="text-sm font-medium text-slate-700">
                            {activeMetrics.courierStatus}
                          </p>
                          {activeMetrics.configuredCouriers && activeMetrics.configuredCouriers.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {activeMetrics.configuredCouriers.map((courier, idx) => (
                                <span key={idx} className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-bold rounded-md uppercase tracking-wider border border-blue-100">
                                  {courier}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="text-slate-400 text-sm italic">
                        Metrics unavailable
                      </div>
                    )}
                  </div>
                  {activeClient?._id && (<div className="mt-6 border-t border-slate-200/60 pt-5 space-y-3"><h4 className="font-semibold text-slate-800 text-sm uppercase tracking-wide">Customers</h4><div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-100 shadow-sm"><span className="text-sm font-medium text-slate-700">Customer Details</span><button type="button" onClick={() => setDetailsView("customers")} className="px-3 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">View Details</button></div></div>)}
                </div>
              </div>

              <div className="px-4 sm:px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex gap-3 justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 sm:px-5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl transition-colors font-medium text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 sm:px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors font-medium text-sm flex items-center gap-2 cursor-pointer"
                >
                  <Edit2 className="w-4 h-4" /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDeleteProductsModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50  flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl transform transition-all text-center max-h-[90vh] overflow-y-auto">
            <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <PackageMinus className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              Delete All Products & Categories?
            </h3>
            <p className="text-slate-500 text-sm mb-6">
              Are you sure you want to delete all products and categories for{" "}
              <span className="font-bold text-slate-700">
                {activeClient?.name}
              </span>
              ? This action is permanent and cannot be undone.
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => !isDeletingProducts && setIsDeleteProductsModalOpen(false)}
                disabled={isDeletingProducts}
                className={`flex-1 px-4 py-2 rounded-lg transition-colors font-medium ${
                  isDeletingProducts 
                    ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteProductsSubmit}
                disabled={isDeletingProducts}
                className={`flex-1 px-4 py-2 rounded-lg transition-colors font-medium shadow-lg ${
                  isDeletingProducts
                    ? "bg-orange-400 text-white cursor-wait shadow-orange-500/20"
                    : "bg-orange-600 hover:bg-orange-700 text-white shadow-orange-500/30"
                }`}
              >
                {isDeletingProducts ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Deleting...
                  </span>
                ) : (
                  "Delete Products & Categories"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {activeClient && detailsView === "orders" && (<OrdersModal tenantId={activeClient._id} storeName={activeClient.name} onClose={() => setDetailsView(null)} />)}
      {activeClient && detailsView === "customers" && (<CustomersModal tenantId={activeClient._id} storeName={activeClient.name} onClose={() => setDetailsView(null)} />)}
      {activeClient && detailsView === "leads" && (<LeadsModal tenantId={activeClient._id} storeName={activeClient.name} onClose={() => setDetailsView(null)} />)}

      {/* Login & Device Details Modal */}
      {deviceModalClient && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-3 sm:p-4 overflow-hidden">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[88vh] shadow-2xl flex flex-col border border-slate-200 overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                  Login &amp; Device Details
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {deviceModalClient.name} ({deviceModalClient.ownerId?.email || "N/A"})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeviceModalClient(null)}
                className="p-2 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-slate-600 cursor-pointer shrink-0 ml-3"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 flex-1 min-h-0 overflow-y-auto space-y-3">
              {(() => {
                const rawList = Array.isArray(deviceModalClient.loginDevices) && deviceModalClient.loginDevices.length > 0
                  ? [...deviceModalClient.loginDevices].sort(
                      (a, b) => new Date(b.lastLoginAt || 0).getTime() - new Date(a.lastLoginAt || 0).getTime()
                    )
                  : deviceModalClient.lastLoginAt
                  ? [
                      {
                        deviceKey: null,
                        userAgent: deviceModalClient.lastLoginDevice || "Unknown",
                        ipAddress: deviceModalClient.lastLoginIp || "",
                        lastLoginAt: deviceModalClient.lastLoginAt,
                        isBanned: false,
                      },
                    ]
                  : [];

                if (rawList.length === 0) {
                  return (
                    <div className="py-10 text-center text-sm text-slate-400">
                      No login devices recorded yet for this merchant.
                    </div>
                  );
                }

                return rawList.map((dev, idx) => {
                  const parsed = parseDeviceLabel(dev.userAgent);
                  const DevIcon = parsed.isMobile ? Smartphone : Monitor;
                  const browserLabel = dev.browser && dev.os ? `${dev.browser} · ${dev.os}` : parsed.label;
                  return (
                    <div
                      key={dev.deviceKey || idx}
                      className={`p-4 rounded-xl border space-y-2.5 ${
                        dev.isBanned ? "bg-rose-50/40 border-rose-200" : "bg-slate-50/60 border-slate-200"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 text-slate-600 flex items-center justify-center shrink-0">
                            <DevIcon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-semibold text-slate-900">{browserLabel}</span>
                              {dev.deviceType && (
                                <span className="px-2 py-0.5 text-[10px] font-semibold bg-white border border-slate-200 text-slate-600 rounded-md">
                                  {dev.deviceType}
                                </span>
                              )}
                              {dev.isBanned ? (
                                <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-rose-100 text-rose-700 border border-rose-200 rounded-md">
                                  Banned
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 text-[10px] font-semibold bg-white text-slate-600 border border-slate-200 rounded-md">
                                  Active
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Last Login:{" "}
                              {dev.lastLoginAt
                                ? new Date(dev.lastLoginAt).toLocaleString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                    hour: "numeric",
                                    minute: "2-digit",
                                  })
                                : "N/A"}
                              {dev.ipAddress ? ` · IP: ${dev.ipAddress}` : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {dev.deviceKey && (
                            <button
                              type="button"
                              onClick={() => {
                                const nextBan = !dev.isBanned;
                                setConfirmState({
                                  isOpen: true,
                                  title: nextBan ? "Ban This Device?" : "Unban This Device?",
                                  message: nextBan
                                    ? `Ban "${browserLabel}" (${dev.ipAddress || "unknown IP"}) from logging into "${deviceModalClient.name}"? Active sessions will be revoked.`
                                    : `Restore login access for "${browserLabel}" on "${deviceModalClient.name}"?`,
                                  confirmText: nextBan ? "Ban Device" : "Unban Device",
                                  variant: nextBan ? "danger" : "info",
                                  isLoading: false,
                                  onConfirm: async () => {
                                    setConfirmState((prev) => ({ ...prev, isLoading: true }));
                                    try {
                                      const res = await api.patch(`/tenants/${deviceModalClient._id}/device-ban`, {
                                        deviceKey: dev.deviceKey,
                                        ban: nextBan,
                                        reason: nextBan ? "Banned by platform admin" : undefined,
                                      });
                                      if (res.data?.success) {
                                        toast.success(nextBan ? "Device banned successfully" : "Device unbanned successfully");
                                        setDeviceModalClient((prev) =>
                                          prev ? { ...prev, loginDevices: res.data.data || [] } : prev
                                        );
                                        fetchClients();
                                      }
                                    } catch (err) {
                                      toast.error(err.response?.data?.message || "Failed to update device ban status");
                                    } finally {
                                      setConfirmState((prev) => ({ ...prev, isOpen: false, isLoading: false }));
                                    }
                                  },
                                });
                              }}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                                dev.isBanned
                                  ? "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
                                  : "bg-white hover:bg-rose-50 text-rose-600 border-slate-200 hover:border-rose-200"
                              }`}
                            >
                              {dev.isBanned ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                              <span>{dev.isBanned ? "Unban Device" : "Ban Device"}</span>
                            </button>
                          )}
                          {dev.ipAddress && (
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmState({
                                  isOpen: true,
                                  title: "Block IP Address?",
                                  message: `Block IP "${dev.ipAddress}" across the entire platform?`,
                                  confirmText: "Block IP",
                                  variant: "danger",
                                  isLoading: false,
                                  onConfirm: async () => {
                                    setConfirmState((prev) => ({ ...prev, isLoading: true }));
                                    try {
                                      await api.post("/system/security/blocked-ips", {
                                        ipAddress: dev.ipAddress,
                                        reason: `Blocked from shop ${deviceModalClient.name}`,
                                      });
                                      toast.success(`IP ${dev.ipAddress} blocked successfully`);
                                    } catch (err) {
                                      toast.error(err.response?.data?.message || "Failed to block IP");
                                    } finally {
                                      setConfirmState((prev) => ({ ...prev, isOpen: false, isLoading: false }));
                                    }
                                  },
                                });
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                            >
                              Block IP
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="bg-white p-2.5 rounded-lg border border-slate-200/80 text-[11px] font-mono text-slate-500 break-all">
                        <span className="font-sans font-semibold text-slate-600 mr-1.5">User-Agent:</span>
                        {dev.userAgent || "Unknown"}
                        {dev.deviceKey && (
                          <span className="block mt-1 text-[10px] text-slate-400">
                            Device ID: {dev.deviceKey}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>

            <div className="px-4 sm:px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setDeviceModalClient(null)}
                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-medium cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={() => !confirmState.isLoading && setConfirmState((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmState.onConfirm}
        title={confirmState.title}
        message={confirmState.message}
        confirmText={confirmState.confirmText}
        variant={confirmState.variant}
        isLoading={confirmState.isLoading}
      />
    </div>
  );
}
