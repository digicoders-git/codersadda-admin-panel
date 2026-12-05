import React, { useState, useEffect, useCallback } from 'react';
import {
  Wallet,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Copy,
  RefreshCw,
  IndianRupee,
  User,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  getWithdrawals,
  approveWithdrawal,
  rejectWithdrawal,
} from '../apis/withdrawal';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import Loader from '../components/Loader';

const STATUS_TABS = [
  { key: 'all', label: 'All Requests' },
  { key: 'pending', label: 'Pending' },
  { key: 'success', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
];

function Withdrawals() {
  const { colors, isDarkMode } = useTheme();
  const [requests, setRequests] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    pendingCount: 0,
    pendingAmount: 0,
    approvedCount: 0,
    approvedAmount: 0,
    rejectedCount: 0,
    rejectedAmount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const ui = {
    cardBg: colors.sidebar || (isDarkMode ? '#00113f' : '#FFFFFF'),
    subtleBg: isDarkMode ? 'rgba(255, 255, 255, 0.04)' : '#F8FAFC',
    inputBg: isDarkMode ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC',
    border: isDarkMode ? 'rgba(148, 163, 184, 0.22)' : '#E2E8F0',
    text: colors.text || (isDarkMode ? '#FFFFFF' : '#00113f'),
    subtext: colors.textSecondary || (isDarkMode ? '#94A3B8' : '#475569'),
    primary: colors.primary || '#004bfe',
  };

  const fetchWithdrawals = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getWithdrawals({
        status: statusFilter,
        search: searchQuery.trim() || undefined,
      });
      if (res.success) {
        setRequests(res.data || []);
        if (res.summary) setSummary(res.summary);
      } else {
        toast.error(res.message || 'Failed to load withdrawal requests');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error loading withdrawals');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    fetchWithdrawals();
  }, [fetchWithdrawals]);

  const copyUpi = (upi) => {
    if (!upi) return;
    navigator.clipboard?.writeText(upi);
    toast.success(`Copied UPI ID: ${upi}`);
  };

  const handleApprove = async (item) => {
    const { value: formValues, isConfirmed } = await Swal.fire({
      title: `Approve ₹${item.amount} Withdrawal?`,
      html: `
        <div style="text-align:left;font-size:13px;margin-bottom:10px;">
          <div><strong>User:</strong> ${item.user?.name || 'User'} (${item.user?.mobile || item.user?.email || ''})</div>
          <div><strong>UPI ID:</strong> ${item.withdrawalDetails?.upiId || 'N/A'}</div>
        </div>
        <input id="swal-tx-ref" class="swal2-input" placeholder="UTR / Transaction Ref (optional)" />
        <input id="swal-admin-note" class="swal2-input" placeholder="Admin note (optional)" />
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#059669',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Approve & Mark Paid',
      preConfirm: () => ({
        transactionRef: document.getElementById('swal-tx-ref')?.value || '',
        adminNote: document.getElementById('swal-admin-note')?.value || '',
      }),
    });

    if (!isConfirmed) return;

    try {
      setProcessingId(item._id);
      const res = await approveWithdrawal(item._id, formValues);
      if (res.success) {
        toast.success(res.message || 'Withdrawal approved!');
        fetchWithdrawals();
      } else {
        toast.error(res.message || 'Failed to approve');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error approving withdrawal');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (item) => {
    const { value: reason, isConfirmed } = await Swal.fire({
      title: `Reject ₹${item.amount} Withdrawal?`,
      text: `₹${item.amount} will be refunded back to ${item.user?.name || 'user'}'s wallet automatically.`,
      input: 'text',
      inputLabel: 'Rejection Reason',
      inputPlaceholder: 'Ex: Invalid UPI ID or verification mismatch',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Reject & Refund Wallet',
    });

    if (!isConfirmed) return;

    try {
      setProcessingId(item._id);
      const res = await rejectWithdrawal(item._id, {
        adminNote: reason || 'Rejected by admin',
      });
      if (res.success) {
        toast.success(res.message || 'Withdrawal rejected & refunded');
        fetchWithdrawals();
      } else {
        toast.error(res.message || 'Failed to reject');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error rejecting withdrawal');
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'success') {
      return {
        label: 'APPROVED',
        bg: '#ECFDF5',
        color: '#047857',
        border: '#A7F3D0',
        Icon: CheckCircle2,
      };
    }
    if (status === 'rejected' || status === 'failed') {
      return {
        label: status.toUpperCase(),
        bg: '#FFF1F2',
        color: '#BE123C',
        border: '#FECDD3',
        Icon: XCircle,
      };
    }
    return {
      label: 'PENDING',
      bg: '#FEF3C7',
      color: '#B45309',
      border: '#FDE68A',
      Icon: Clock,
    };
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1
            className="text-2xl font-bold flex items-center gap-3"
            style={{ color: ui.text }}
          >
            <div
              className="p-2.5 rounded-xl border"
              style={{
                backgroundColor: isDarkMode ? 'rgba(0, 75, 254, 0.18)' : '#EEF4FF',
                borderColor: isDarkMode ? 'rgba(0, 75, 254, 0.35)' : '#DBEAFE',
                color: ui.primary,
              }}
            >
              <Wallet size={24} />
            </div>
            Withdrawal Requests
          </h1>
          <p className="text-sm mt-1.5" style={{ color: ui.subtext }}>
            Review pending UPI withdrawal requests, approve after payout, or reject to refund wallet balance.
          </p>
        </div>

        <button
          onClick={fetchWithdrawals}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition-all cursor-pointer self-start md:self-auto"
          style={{
            backgroundColor: ui.cardBg,
            borderColor: ui.border,
            color: ui.text,
          }}
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          className="p-4 rounded-2xl border shadow-sm"
          style={{ backgroundColor: ui.cardBg, borderColor: ui.border }}
        >
          <div className="text-xs font-bold uppercase" style={{ color: ui.subtext }}>
            Pending Requests ({summary.pendingCount})
          </div>
          <div className="text-2xl font-bold mt-1 text-amber-600">
            ₹{Number(summary.pendingAmount || 0).toLocaleString('en-IN')}
          </div>
        </div>

        <div
          className="p-4 rounded-2xl border shadow-sm"
          style={{ backgroundColor: ui.cardBg, borderColor: ui.border }}
        >
          <div className="text-xs font-bold uppercase" style={{ color: ui.subtext }}>
            Approved Payouts ({summary.approvedCount})
          </div>
          <div className="text-2xl font-bold mt-1 text-emerald-600">
            ₹{Number(summary.approvedAmount || 0).toLocaleString('en-IN')}
          </div>
        </div>

        <div
          className="p-4 rounded-2xl border shadow-sm"
          style={{ backgroundColor: ui.cardBg, borderColor: ui.border }}
        >
          <div className="text-xs font-bold uppercase" style={{ color: ui.subtext }}>
            Rejected / Refunded ({summary.rejectedCount})
          </div>
          <div className="text-2xl font-bold mt-1 text-rose-600">
            ₹{Number(summary.rejectedAmount || 0).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div
        className="p-4 rounded-2xl border flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5 shadow-sm"
        style={{ backgroundColor: ui.cardBg, borderColor: ui.border }}
      >
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer"
                style={{
                  backgroundColor: active ? ui.primary : ui.subtleBg,
                  borderColor: active ? ui.primary : ui.border,
                  color: active ? '#FFFFFF' : ui.text,
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2"
            size={17}
            style={{ color: ui.subtext }}
          />
          <input
            type="text"
            placeholder="Search user, mobile, UPI, UTR..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border text-sm font-medium focus:outline-none"
            style={{ backgroundColor: ui.inputBg, borderColor: ui.border, color: ui.text }}
          />
        </div>
      </div>

      {/* Requests List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader />
        </div>
      ) : requests.length === 0 ? (
        <div
          className="p-12 rounded-2xl border text-center"
          style={{ backgroundColor: ui.cardBg, borderColor: ui.border, color: ui.subtext }}
        >
          <Wallet size={42} className="mx-auto mb-3 opacity-40" />
          <p className="text-base font-bold" style={{ color: ui.text }}>
            No Withdrawal Requests Found
          </p>
          <p className="text-xs mt-1">
            Withdrawal requests from users will appear here for approval.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((item) => {
            const badge = getStatusBadge(item.status);
            const StatusIcon = badge.Icon;
            const isPending = item.status === 'pending';
            const upi = item.withdrawalDetails?.upiId || 'N/A';

            return (
              <div
                key={item._id}
                className="p-4 sm:p-5 rounded-2xl border shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                style={{ backgroundColor: ui.cardBg, borderColor: ui.border }}
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border"
                      style={{
                        backgroundColor: badge.bg,
                        color: badge.color,
                        borderColor: badge.border,
                      }}
                    >
                      <StatusIcon size={12} /> {badge.label}
                    </span>
                    <span
                      className="inline-flex items-center gap-1 text-lg font-extrabold"
                      style={{ color: ui.text }}
                    >
                      <IndianRupee size={16} />
                      {Number(item.amount || 0).toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs" style={{ color: ui.subtext }}>
                      • Requested {new Date(item.createdAt).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                    <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: ui.text }}>
                      <User size={14} style={{ color: ui.primary }} />
                      {item.user?.name || 'Unknown User'}
                    </span>
                    <span className="text-xs" style={{ color: ui.subtext }}>
                      {item.user?.mobile || item.user?.email || 'No contact'}
                    </span>
                    <span className="text-xs font-semibold" style={{ color: ui.subtext }}>
                      Current Balance: ₹{Number(item.user?.walletBalance || 0).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <div
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono font-semibold"
                      style={{
                        backgroundColor: ui.subtleBg,
                        borderColor: ui.border,
                        color: ui.text,
                      }}
                    >
                      <span>UPI: {upi}</span>
                      {upi !== 'N/A' && (
                        <button
                          type="button"
                          onClick={() => copyUpi(upi)}
                          className="cursor-pointer opacity-75 hover:opacity-100"
                          title="Copy UPI ID"
                        >
                          <Copy size={13} />
                        </button>
                      )}
                    </div>

                    {item.withdrawalDetails?.transactionRef && (
                      <span className="font-semibold text-emerald-600">
                        UTR/Ref: {item.withdrawalDetails.transactionRef}
                      </span>
                    )}

                    {(item.withdrawalDetails?.adminNote || item.failureReason) && (
                      <span style={{ color: ui.subtext }}>
                        Note: {item.withdrawalDetails?.adminNote || item.failureReason}
                      </span>
                    )}
                  </div>
                </div>

                {isPending && (
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      disabled={processingId === item._id}
                      onClick={() => handleApprove(item)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 cursor-pointer disabled:opacity-60"
                    >
                      <CheckCircle2 size={14} /> Approve
                    </button>
                    <button
                      type="button"
                      disabled={processingId === item._id}
                      onClick={() => handleReject(item)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 cursor-pointer disabled:opacity-60"
                    >
                      <XCircle size={14} /> Reject
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Withdrawals;
