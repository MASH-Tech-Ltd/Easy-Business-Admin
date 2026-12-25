import { useState, useMemo } from "react";
import { useDispatch } from "react-redux";
import api from "../utils/api";
import { toast } from "react-toastify";
import { Eye, Shield, Search, X, ChevronLeft, ChevronRight, Filter, Trash2, RefreshCw, Users as UsersIcon, Store, UserCheck } from "lucide-react";
import { adminApi, useGetAllUsersQuery } from "../store/apiSlice";

export default function Users() {
  const dispatch = useDispatch();
  const { data: usersRes, isLoading: loading, refetch } = useGetAllUsersQuery();
  const users = usersRes?.data || [];

  const [activeUser, setActiveUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeletingUser, setIsDeletingUser] = useState(false);

  // Search & Pagination State
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fetchUsers = () => {
    dispatch(adminApi.util.invalidateTags(["Users", "Clients", "DashboardStats"]));
    refetch();
  };

  const openViewModal = (user) => {
    setActiveUser(user);
    setIsModalOpen(true);
  };

  const openDeleteModal = (user) => {
    setUserToDelete(user);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteUser = async () => {
    if (!userToDelete?._id) return;
    const tenantId =
      typeof userToDelete.tenantId === "object"
        ? userToDelete.tenantId?._id
        : userToDelete.tenantId;

    try {
      setIsDeletingUser(true);
      const res = tenantId
        ? await api.delete(`/tenants/delete-tenant/${tenantId}`)
        : await api.delete(`/users/${userToDelete._id}`);

      if (res.data?.success || res.data?.status === "ok" || res.status === 200) {
        toast.success(
          tenantId
            ? "User and associated shop deleted successfully"
            : "User deleted successfully"
        );
        setIsDeleteModalOpen(false);
        setUserToDelete(null);
        if (activeUser?._id === userToDelete._id) {
          setIsModalOpen(false);
          setActiveUser(null);
        }
        fetchUsers();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete user");
    } finally {
      setIsDeletingUser(false);
    }
  };

  // Filtered & Paginated Users
  const filteredUsers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const list = users.filter((u) => {
      const matchSearch =
        !q ||
        (u.name && u.name.toLowerCase().includes(q)) ||
        (u.email && u.email.toLowerCase().includes(q)) ||
        (u.phone && u.phone.toLowerCase().includes(q)) ||
        (u.address && u.address.toLowerCase().includes(q));
      const matchRole = roleFilter === "all" || u.role === roleFilter;
      return matchSearch && matchRole;
    });
    return [...list].sort((a, b) => {
      const da = new Date(a.createdAt || 0).getTime();
      const db = new Date(b.createdAt || 0).getTime();
      return sortOrder === "asc" ? da - db : db - da;
    });
  }, [users, searchQuery, roleFilter, sortOrder]);

  const totalUsers = filteredUsers.length;
  const totalPages = Math.ceil(totalUsers / pageSize) || 1;
  const paginatedUsers = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, page, pageSize]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Users</h2>
        <p className="text-slate-500 mt-1">
          Manage all platform users, shop owners, and their profiles.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            label: "Total Users",
            value: users.length,
            icon: UsersIcon,
          },
          {
            label: "Shop Owners",
            value: users.filter((u) => u.role === "tenant_admin").length,
            icon: Store,
          },
          {
            label: "Affiliate Partners",
            value: users.filter((u) => u.role === "affiliate_partner").length,
            icon: UserCheck,
          },
          {
            label: "Super Admins",
            value: users.filter((u) => u.role === "super_admin").length,
            icon: Shield,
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

      <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <div className="relative w-full sm:w-80 md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search users by name, email, or phone..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full sm:w-auto">
          <div className="flex-1 sm:flex-initial flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
            <Filter className="w-4 h-4 text-slate-500" />
            <select
              className="bg-transparent text-sm font-medium text-slate-700 focus:outline-none cursor-pointer w-full"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Roles</option>
              <option value="tenant_admin">Tenant Admin</option>
              <option value="affiliate_partner">Affiliate Partner</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
          <div className="flex-1 sm:flex-initial flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
            <select
              className="bg-transparent text-sm font-medium text-slate-700 focus:outline-none cursor-pointer w-full"
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value);
                setPage(1);
              }}
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        </div>
      </div>

      <div className="glass rounded-2xl overflow-hidden shadow-xs border border-slate-200/60 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Address</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Loading merchant users...
                  </td>
                </tr>
              ) : paginatedUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-12 text-center text-slate-400"
                  >
                    No users found matching your search.
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user) => (
                  <tr
                    key={user._id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {user.avatar?.secure_url ? (
                          <img
                            src={user.avatar.secure_url}
                            alt={user.name}
                            className="w-10 h-10 rounded-lg object-cover shadow-xs border border-slate-100"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                            {(user.name || "U").charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-slate-800 text-sm">
                            {user.name}
                          </p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-slate-50 text-slate-700 border border-slate-200/70 rounded-full text-[11px] font-bold uppercase tracking-wider">
                        {(user.role || "").replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 text-xs sm:text-sm font-medium">
                      {user.phone || "N/A"}
                    </td>
                    <td className="px-6 py-4 text-slate-600 text-xs sm:text-sm truncate max-w-[200px]">
                      {user.address || "N/A"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openViewModal(user)}
                          className="px-3 py-1.5 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          title={user.tenantId ? "Delete User & Shop" : "Delete User"}
                          onClick={() => openDeleteModal(user)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalUsers > 0 && (
          <div className="px-6 py-4 bg-slate-50/60 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
            <div className="flex items-center gap-3">
              <span>
                Showing <span className="font-bold text-slate-900">{(page - 1) * pageSize + 1}</span> to{" "}
                <span className="font-bold text-slate-900">{Math.min(page * pageSize, totalUsers)}</span> of{" "}
                <span className="font-bold text-slate-900">{totalUsers}</span> users
              </span>
              <div className="flex items-center gap-1.5 ml-2">
                <span className="text-slate-400">Rows:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="px-2 py-1 border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="p-1.5 sm:px-3 sm:py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs font-medium flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Previous</span>
              </button>

              <span className="font-bold text-slate-800 px-2 sm:px-3">
                Page {page} of {totalPages}
              </span>

              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="p-1.5 sm:px-3 sm:py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs font-medium flex items-center gap-1 cursor-pointer"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {isModalOpen && activeUser && (
        <div className="fixed inset-0 bg-slate-900/50  flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-600" /> User Details
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh]">
              <div className="flex items-center gap-6 mb-8">
                {activeUser.avatar?.secure_url ? (
                  <img
                    src={activeUser.avatar.secure_url}
                    alt={activeUser.name}
                    className="w-24 h-24 rounded-2xl object-cover shadow-sm border border-slate-100"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-3xl shadow-sm">
                    {activeUser.name.charAt(0)}
                  </div>
                )}
                <div>
                  <h4 className="text-xl font-bold text-slate-800">
                    {activeUser.name}
                  </h4>
                  <p className="text-slate-500">{activeUser.email}</p>
                  <span className="inline-block mt-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold uppercase">
                    {activeUser.role.replace("_", " ")}
                  </span>
                </div>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Contact Phone
                    </p>
                    <p className="text-slate-800 font-medium text-lg">
                      {activeUser.phone || "Not provided"}
                    </p>
                  </div>

                  <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Full Address
                    </p>
                    <p className="text-slate-800 font-medium">
                      {activeUser.address || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                    Additional Details
                  </p>
                  <div className="space-y-3">
                    {(() => {
                      if (!activeUser.details) return <p className="text-slate-500">No details provided</p>;
                      try {
                        const parsed = typeof activeUser.details === 'string' ? JSON.parse(activeUser.details) : activeUser.details;
                        if (typeof parsed === 'object' && parsed !== null) {
                          return (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {Object.entries(parsed).map(([key, value]) => (
                                <div key={key} className="bg-white p-3 rounded-lg border border-slate-100 shadow-sm">
                                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                    {key.replace(/([A-Z])/g, ' $1').trim()}
                                  </p>
                                  <p className="text-slate-800 text-sm break-words">
                                    {String(value)}
                                  </p>
                                </div>
                              ))}
                            </div>
                          );
                        }
                        return <p className="text-slate-800">{String(parsed)}</p>;
                      } catch (e) {
                        return <p className="text-slate-800 whitespace-pre-line break-words">{activeUser.details}</p>;
                      }
                    })()}
                  </div>
                </div>

                {activeUser.tenantId && (
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mt-4">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Store (Tenant) Details
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-slate-400">Store Name</p>
                        <p className="text-slate-900 font-bold">
                          {activeUser.tenantId.name}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Store Domain</p>
                        <p className="text-slate-900 font-bold">
                          {activeUser.tenantId.domain ||
                            `${activeUser.tenantId.slug}.localhost:3000`}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Database</p>
                        <p className="text-slate-900 font-bold">
                          {activeUser.tenantId.databaseName}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Status</p>
                        <p className="text-slate-900 font-bold capitalize">
                          {activeUser.tenantId.status}
                        </p>
                      </div>
                      <div className="col-span-2 pt-2 border-t border-slate-200/70 flex items-center justify-between">
                        <div>
                          <p className="text-xs text-slate-400">Billing Type</p>
                          <p className="text-slate-900 font-bold text-xs">
                            {activeUser.tenantId.isPlatformDemo
                              ? "Platform Demo (Excluded from Revenue)"
                              : "Regular Merchant"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const nextDemo = !activeUser.tenantId.isPlatformDemo;
                              const res = await api.patch(
                                `/tenants/update-tenant/${activeUser.tenantId._id}`,
                                { isPlatformDemo: nextDemo },
                              );
                              if (res.data?.success || res.data?.status === "ok") {
                                toast.success(
                                  `Updated to ${nextDemo ? "Platform Demo" : "Regular Merchant"}`,
                                );
                                setActiveUser((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        tenantId: {
                                          ...prev.tenantId,
                                          isPlatformDemo: nextDemo,
                                        },
                                      }
                                    : prev,
                                );
                                fetchUsers();
                              }
                            } catch (err) {
                              toast.error("Failed to update billing type");
                            }
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                            activeUser.tenantId.isPlatformDemo
                              ? "bg-slate-600 text-white border-slate-600 hover:bg-slate-700"
                              : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                          }`}
                        >
                          {activeUser.tenantId.isPlatformDemo
                            ? "Platform Demo ✓"
                            : "Mark as Platform"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {isDeleteModalOpen && userToDelete && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl text-center">
            <div className="w-14 h-14 bg-red-50 border border-red-200 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">
              {userToDelete.tenantId ? "Delete User & Shop?" : "Delete User?"}
            </h3>
            <p className="text-slate-500 text-sm mb-6">
              Are you sure you want to delete{" "}
              <span className="font-bold text-slate-700">
                {userToDelete.name || userToDelete.email}
              </span>
              ?{" "}
              {userToDelete.tenantId
                ? "This action is permanent and will delete the user, their shop/store, and all products, orders, categories, and settings associated with this merchant."
                : "This action is permanent and will delete this user account and all associated data."}
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => !isDeletingUser && setIsDeleteModalOpen(false)}
                disabled={isDeletingUser}
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors font-medium text-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteUser}
                disabled={isDeletingUser}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white transition-all font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isDeletingUser ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>{userToDelete.tenantId ? "Delete User & Shop" : "Delete User"}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
