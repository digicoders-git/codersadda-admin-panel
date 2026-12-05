import React, { useState, useEffect, useCallback } from 'react';
import {
  LifeBuoy,
  Search,
  Trash2,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  Filter,
  User,
  Mail,
  Phone,
  Tag,
  RefreshCw,
  Send,
  X,
  Calendar,
  Globe,
  Smartphone,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  getSupportTickets,
  updateSupportTicket,
  deleteSupportTicket,
} from '../apis/supportTicket';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import Loader from '../components/Loader';

function SupportTickets() {
  const { colors, isDarkMode } = useTheme();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Reply Modal state
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [statusText, setStatusText] = useState('Pending');
  const [modalOpen, setModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Semantic theme surface tokens (independent of OS dark mode)
  const ui = {
    pageBg: colors.background || (isDarkMode ? '#00061a' : '#F0F6FF'),
    cardBg: colors.sidebar || (isDarkMode ? '#00113f' : '#FFFFFF'),
    subtleBg: isDarkMode ? 'rgba(255, 255, 255, 0.04)' : '#F8FAFC',
    insetBg: isDarkMode ? '#07163b' : '#FFFFFF',
    inputBg: isDarkMode ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC',
    hoverBg: isDarkMode ? 'rgba(255, 255, 255, 0.06)' : '#F1F5F9',
    border: isDarkMode ? 'rgba(148, 163, 184, 0.22)' : '#E2E8F0',
    divider: isDarkMode ? 'rgba(148, 163, 184, 0.16)' : '#E2E8F0',
    text: colors.text || (isDarkMode ? '#FFFFFF' : '#00113f'),
    subtext: colors.textSecondary || (isDarkMode ? '#94A3B8' : '#475569'),
    primary: colors.primary || '#004bfe',
  };

  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getSupportTickets({
        search: searchQuery,
        status: statusFilter,
        category: categoryFilter,
        page: currentPage,
        limit: 10,
      });

      if (res.success) {
        setTickets(res.data || []);
        setTotalPages(res.totalPages || 1);
        setTotalItems(res.total || 0);
      } else {
        toast.error(res.message || 'Failed to load support tickets');
      }
    } catch (err) {
      toast.error('Error loading support tickets');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter, categoryFilter, currentPage]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleOpenReplyModal = (ticket) => {
    setSelectedTicket(ticket);
    setReplyText(ticket.adminReply || '');
    setStatusText(ticket.status || 'Pending');
    setModalOpen(true);
  };

  const handleSaveReply = async () => {
    if (!selectedTicket) return;
    try {
      setActionLoading(true);
      const res = await updateSupportTicket(selectedTicket._id, {
        status: statusText,
        adminReply: replyText,
      });

      if (res.success) {
        setTickets((prev) =>
          prev
            .filter((t) => {
              if (t._id === selectedTicket._id) {
                if (statusFilter !== 'All' && statusText !== statusFilter) {
                  return false;
                }
              }
              return true;
            })
            .map((t) =>
              t._id === selectedTicket._id
                ? { ...t, status: statusText, adminReply: replyText }
                : t
            )
        );
        toast.success('Ticket updated successfully!');
        setModalOpen(false);
      } else {
        toast.error(res.message || 'Failed to update ticket');
      }
    } catch (err) {
      toast.error('Error updating ticket');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteTicket = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to delete this support ticket?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, delete it!',
    });

    if (result.isConfirmed) {
      try {
        const res = await deleteSupportTicket(id);
        if (res.success) {
          toast.success('Ticket deleted');
          fetchTickets();
        } else {
          toast.error(res.message || 'Failed to delete ticket');
        }
      } catch (err) {
        toast.error('Error deleting ticket');
      }
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Resolved':
        return (
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border"
            style={{
              backgroundColor: isDarkMode ? 'rgba(16, 185, 129, 0.16)' : '#ECFDF5',
              color: isDarkMode ? '#34D399' : '#047857',
              borderColor: isDarkMode ? 'rgba(52, 211, 153, 0.35)' : '#A7F3D0',
            }}
          >
            <CheckCircle2 size={13} /> Resolved
          </span>
        );
      case 'In Progress':
        return (
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border"
            style={{
              backgroundColor: isDarkMode ? 'rgba(245, 158, 11, 0.16)' : '#FFFBEB',
              color: isDarkMode ? '#FBBF24' : '#B45309',
              borderColor: isDarkMode ? 'rgba(251, 191, 36, 0.35)' : '#FDE68A',
            }}
          >
            <Clock size={13} /> In Progress
          </span>
        );
      case 'Closed':
        return (
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border"
            style={{
              backgroundColor: isDarkMode ? 'rgba(148, 163, 184, 0.15)' : '#F1F5F9',
              color: isDarkMode ? '#CBD5E1' : '#475569',
              borderColor: isDarkMode ? 'rgba(148, 163, 184, 0.3)' : '#CBD5E1',
            }}
          >
            Closed
          </span>
        );
      default:
        return (
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border"
            style={{
              backgroundColor: isDarkMode ? 'rgba(244, 63, 94, 0.16)' : '#FFF1F2',
              color: isDarkMode ? '#FB7185' : '#BE123C',
              borderColor: isDarkMode ? 'rgba(251, 113, 133, 0.35)' : '#FECDD3',
            }}
          >
            <AlertCircle size={13} /> Pending
          </span>
        );
    }
  };

  const getCategoryBadge = (category) => (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg border"
      style={{
        backgroundColor: isDarkMode ? 'rgba(99, 102, 241, 0.18)' : '#EEF2FF',
        color: isDarkMode ? '#A5B4FC' : '#4338CA',
        borderColor: isDarkMode ? 'rgba(129, 140, 248, 0.35)' : '#C7D2FE',
      }}
    >
      <Tag size={12} /> {category}
    </span>
  );

  const getSourceBadge = (source) => {
    const isWeb = source === 'Website';
    return (
      <span
        className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border"
        style={{
          backgroundColor: isWeb
            ? isDarkMode ? 'rgba(16, 185, 129, 0.14)' : '#ECFDF5'
            : isDarkMode ? 'rgba(59, 130, 246, 0.14)' : '#EFF6FF',
          color: isWeb
            ? isDarkMode ? '#34D399' : '#047857'
            : isDarkMode ? '#60A5FA' : '#1D4ED8',
          borderColor: isWeb
            ? isDarkMode ? 'rgba(52, 211, 153, 0.3)' : '#A7F3D0'
            : isDarkMode ? 'rgba(96, 165, 250, 0.3)' : '#BFDBFE',
        }}
      >
        {isWeb ? <Globe size={11} /> : <Smartphone size={11} />}
        {isWeb ? 'Website' : 'Mobile App'}
      </span>
    );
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
              <LifeBuoy size={24} />
            </div>
            Support Tickets & Student Queries
          </h1>
          <p className="text-sm mt-1.5" style={{ color: ui.subtext }}>
            Manage and respond to student inquiries submitted from the mobile app and website.
          </p>
        </div>

        <button
          onClick={fetchTickets}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm border cursor-pointer"
          style={{
            backgroundColor: ui.cardBg,
            borderColor: ui.border,
            color: ui.primary,
          }}
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Filters Bar */}
      <div
        className="p-4 rounded-2xl border flex flex-col md:flex-row items-center gap-3.5 shadow-sm"
        style={{ backgroundColor: ui.cardBg, borderColor: ui.border }}
      >
        {/* Search */}
        <div className="relative flex-1 w-full">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2"
            size={18}
            style={{ color: ui.subtext }}
          />
          <input
            type="text"
            placeholder="Search student name, email, subject or message..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all"
            style={{
              backgroundColor: ui.inputBg,
              borderColor: ui.border,
              color: ui.text,
            }}
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter size={16} style={{ color: ui.subtext }} className="shrink-0 hidden sm:block" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full md:w-auto px-3.5 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer"
            style={{
              backgroundColor: ui.inputBg,
              borderColor: ui.border,
              color: ui.text,
            }}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        {/* Category Filter */}
        <div className="w-full md:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full md:w-auto px-3.5 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer"
            style={{
              backgroundColor: ui.inputBg,
              borderColor: ui.border,
              color: ui.text,
            }}
          >
            <option value="All">All Categories</option>
            <option value="Course Query">Course Query</option>
            <option value="Payment & Refund">Payment & Refund</option>
            <option value="Job & Internship">Job & Internship</option>
            <option value="Certificate Issue">Certificate Issue</option>
            <option value="Technical Problem">Technical Problem</option>
            <option value="Other Query">Other Query</option>
          </select>
        </div>
      </div>

      {/* Tickets Table / Card Container */}
      <div
        className="rounded-2xl border overflow-hidden shadow-sm"
        style={{ backgroundColor: ui.cardBg, borderColor: ui.border }}
      >
        {loading ? (
          <div className="p-12 flex justify-center">
            <Loader />
          </div>
        ) : tickets.length === 0 ? (
          <div className="p-12 text-center" style={{ color: ui.subtext }}>
            <div
              className="w-16 h-16 rounded-2xl mx-auto mb-3 flex items-center justify-center border"
              style={{ backgroundColor: ui.subtleBg, borderColor: ui.border }}
            >
              <LifeBuoy size={32} style={{ color: ui.subtext }} />
            </div>
            <p className="text-lg font-bold" style={{ color: ui.text }}>
              No Support Tickets Found
            </p>
            <p className="text-sm mt-1">
              No student queries match your current filter criteria.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr
                  className="border-b text-xs font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: ui.subtleBg,
                    borderColor: ui.border,
                    color: ui.subtext,
                  }}
                >
                  <th className="p-4">Student Info</th>
                  <th className="p-4">Category & Subject</th>
                  <th className="p-4">Message</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t, index) => (
                  <tr
                    key={t._id}
                    className="transition-colors"
                    style={{
                      borderTop: index === 0 ? 'none' : `1px solid ${ui.divider}`,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = isDarkMode
                        ? 'rgba(255,255,255,0.03)'
                        : '#F8FAFC';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <td className="p-4 align-top">
                      <div className="font-bold text-sm" style={{ color: ui.text }}>
                        {t.name}
                      </div>
                      <div
                        className="text-xs font-medium flex items-center gap-1.5 mt-1"
                        style={{ color: ui.subtext }}
                      >
                        <Mail size={12} style={{ color: ui.primary }} /> {t.email}
                      </div>
                      {t.mobile && (
                        <div
                          className="text-xs font-medium flex items-center gap-1.5 mt-1"
                          style={{ color: ui.subtext }}
                        >
                          <Phone size={12} style={{ color: ui.primary }} /> {t.mobile}
                        </div>
                      )}
                    </td>

                    <td className="p-4 align-top">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        {getCategoryBadge(t.category)}
                        {getSourceBadge(t.source)}
                      </div>
                      <div
                        className="font-semibold text-sm line-clamp-2"
                        style={{ color: ui.text }}
                      >
                        {t.subject}
                      </div>
                    </td>

                    <td className="p-4 max-w-xs align-top">
                      <p
                        className="text-xs line-clamp-3 font-medium leading-relaxed"
                        style={{ color: ui.subtext }}
                      >
                        {t.message}
                      </p>
                      {t.adminReply && (
                        <div
                          className="mt-2 text-[11px] font-semibold p-2 rounded-lg border flex items-start gap-1.5"
                          style={{
                            backgroundColor: isDarkMode
                              ? 'rgba(16, 185, 129, 0.14)'
                              : '#ECFDF5',
                            color: isDarkMode ? '#34D399' : '#047857',
                            borderColor: isDarkMode
                              ? 'rgba(52, 211, 153, 0.3)'
                              : '#A7F3D0',
                          }}
                        >
                          <MessageSquare size={12} className="mt-0.5 shrink-0" />
                          <span className="line-clamp-2">Reply: {t.adminReply}</span>
                        </div>
                      )}
                    </td>

                    <td className="p-4 align-top">
                      <div className="mt-0.5">{getStatusBadge(t.status)}</div>
                    </td>

                    <td
                      className="p-4 text-xs font-medium align-top whitespace-nowrap"
                      style={{ color: ui.subtext }}
                    >
                      <div className="mt-0.5">
                        {new Date(t.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </td>

                    <td className="p-4 text-right align-top">
                      <div className="flex items-center justify-end gap-2 mt-0.5">
                        <button
                          onClick={() => handleOpenReplyModal(t)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer"
                          style={{
                            backgroundColor: isDarkMode
                              ? 'rgba(0, 75, 254, 0.18)'
                              : '#EEF4FF',
                            borderColor: isDarkMode
                              ? 'rgba(0, 75, 254, 0.35)'
                              : '#DBEAFE',
                            color: isDarkMode ? '#93C5FD' : ui.primary,
                          }}
                          title="Reply / Update Status"
                        >
                          <MessageSquare size={14} />
                          <span>Reply</span>
                        </button>
                        <button
                          onClick={() => handleDeleteTicket(t._id)}
                          className="p-2 rounded-xl border transition-all cursor-pointer"
                          style={{
                            backgroundColor: isDarkMode
                              ? 'rgba(244, 63, 94, 0.16)'
                              : '#FFF1F2',
                            borderColor: isDarkMode
                              ? 'rgba(251, 113, 133, 0.3)'
                              : '#FECDD3',
                            color: isDarkMode ? '#FB7185' : '#E11D48',
                          }}
                          title="Delete Ticket"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div
            className="p-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-sm"
            style={{
              backgroundColor: ui.subtleBg,
              borderColor: ui.border,
              color: ui.subtext,
            }}
          >
            <div className="font-medium text-xs sm:text-sm">
              Total <span className="font-bold" style={{ color: ui.text }}>{totalItems}</span> queries • Page{' '}
              <span className="font-bold" style={{ color: ui.text }}>{currentPage}</span> of {totalPages}
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border text-xs font-bold disabled:opacity-40 transition-all cursor-pointer"
                style={{
                  backgroundColor: ui.insetBg,
                  borderColor: ui.border,
                  color: ui.text,
                }}
              >
                <ChevronLeft size={14} /> Previous
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border text-xs font-bold disabled:opacity-40 transition-all cursor-pointer"
                style={{
                  backgroundColor: ui.insetBg,
                  borderColor: ui.border,
                  color: ui.text,
                }}
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Reply / Status Modal */}
      {modalOpen && selectedTicket && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl shadow-2xl border transition-all overflow-hidden"
            style={{
              backgroundColor: ui.cardBg,
              borderColor: ui.border,
              color: ui.text,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              className="p-4 sm:px-6 border-b flex items-center justify-between gap-3 shrink-0"
              style={{ borderColor: ui.border, backgroundColor: ui.cardBg }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="p-2.5 rounded-xl border shrink-0"
                  style={{
                    backgroundColor: isDarkMode ? 'rgba(0, 75, 254, 0.18)' : '#EEF4FF',
                    borderColor: isDarkMode ? 'rgba(0, 75, 254, 0.35)' : '#DBEAFE',
                    color: ui.primary,
                  }}
                >
                  <LifeBuoy size={20} />
                </div>
                <div className="min-w-0">
                  <h3
                    className="text-lg sm:text-xl font-bold truncate"
                    style={{ color: ui.text }}
                  >
                    Ticket Details & Reply
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    {getSourceBadge(selectedTicket.source)}
                    {getStatusBadge(selectedTicket.status)}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl border transition-all cursor-pointer shrink-0"
                style={{
                  backgroundColor: ui.subtleBg,
                  borderColor: ui.border,
                  color: ui.subtext,
                }}
                title="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
              {/* Ticket Info Card */}
              <div
                className="rounded-2xl border overflow-hidden"
                style={{
                  backgroundColor: ui.subtleBg,
                  borderColor: ui.border,
                }}
              >
                {/* Metadata Grid */}
                <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Student Name */}
                  <div className="flex items-start gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 mt-0.5"
                      style={{
                        backgroundColor: ui.insetBg,
                        borderColor: ui.border,
                        color: ui.primary,
                      }}
                    >
                      <User size={16} />
                    </div>
                    <div className="min-w-0">
                      <span
                        className="block text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: ui.subtext }}
                      >
                        Student Name
                      </span>
                      <p
                        className="font-bold text-sm mt-0.5 truncate"
                        style={{ color: ui.text }}
                      >
                        {selectedTicket.name}
                      </p>
                    </div>
                  </div>

                  {/* Email Address */}
                  <div className="flex items-start gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 mt-0.5"
                      style={{
                        backgroundColor: ui.insetBg,
                        borderColor: ui.border,
                        color: ui.primary,
                      }}
                    >
                      <Mail size={16} />
                    </div>
                    <div className="min-w-0">
                      <span
                        className="block text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: ui.subtext }}
                      >
                        Email Address
                      </span>
                      <p
                        className="font-semibold text-sm mt-0.5 break-all"
                        style={{ color: ui.text }}
                      >
                        {selectedTicket.email}
                      </p>
                    </div>
                  </div>

                  {/* Category */}
                  <div className="flex items-start gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 mt-0.5"
                      style={{
                        backgroundColor: ui.insetBg,
                        borderColor: ui.border,
                        color: ui.primary,
                      }}
                    >
                      <Tag size={16} />
                    </div>
                    <div>
                      <span
                        className="block text-[11px] font-bold uppercase tracking-wider mb-1"
                        style={{ color: ui.subtext }}
                      >
                        Category
                      </span>
                      {getCategoryBadge(selectedTicket.category)}
                    </div>
                  </div>

                  {/* Created Date */}
                  <div className="flex items-start gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 mt-0.5"
                      style={{
                        backgroundColor: ui.insetBg,
                        borderColor: ui.border,
                        color: ui.primary,
                      }}
                    >
                      <Calendar size={16} />
                    </div>
                    <div>
                      <span
                        className="block text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: ui.subtext }}
                      >
                        Created Date
                      </span>
                      <p
                        className="text-xs sm:text-sm font-semibold mt-0.5"
                        style={{ color: ui.text }}
                      >
                        {new Date(selectedTicket.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Mobile (optional) */}
                  {selectedTicket.mobile && (
                    <div className="flex items-start gap-3 sm:col-span-2">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 mt-0.5"
                        style={{
                          backgroundColor: ui.insetBg,
                          borderColor: ui.border,
                          color: ui.primary,
                        }}
                      >
                        <Phone size={16} />
                      </div>
                      <div>
                        <span
                          className="block text-[11px] font-bold uppercase tracking-wider"
                          style={{ color: ui.subtext }}
                        >
                          Phone Number
                        </span>
                        <p
                          className="text-sm font-semibold mt-0.5"
                          style={{ color: ui.text }}
                        >
                          {selectedTicket.mobile}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Subject */}
                <div
                  className="px-4 sm:px-5 py-3.5 border-t"
                  style={{ borderColor: ui.divider }}
                >
                  <span
                    className="block text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: ui.subtext }}
                  >
                    Subject
                  </span>
                  <p
                    className="font-bold text-base mt-1"
                    style={{ color: ui.text }}
                  >
                    {selectedTicket.subject}
                  </p>
                </div>

                {/* Query Message */}
                <div
                  className="px-4 sm:px-5 py-4 border-t"
                  style={{ borderColor: ui.divider }}
                >
                  <span
                    className="block text-[11px] font-bold uppercase tracking-wider mb-2"
                    style={{ color: ui.subtext }}
                  >
                    Query Message
                  </span>
                  <div
                    className="p-3.5 rounded-xl border text-sm font-medium whitespace-pre-wrap leading-relaxed"
                    style={{
                      backgroundColor: ui.insetBg,
                      borderColor: ui.border,
                      color: ui.text,
                    }}
                  >
                    {selectedTicket.message}
                  </div>
                </div>
              </div>

              {/* Update Status */}
              <div>
                <label
                  className="block text-xs font-bold uppercase tracking-wider mb-2"
                  style={{ color: ui.subtext }}
                >
                  Update Ticket Status
                </label>
                <select
                  value={statusText}
                  onChange={(e) => setStatusText(e.target.value)}
                  className="w-full p-3 rounded-xl border text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all cursor-pointer"
                  style={{
                    backgroundColor: ui.inputBg,
                    borderColor: ui.border,
                    color: ui.text,
                  }}
                >
                  <option value="Pending">🔴 Pending</option>
                  <option value="In Progress">🟡 In Progress</option>
                  <option value="Resolved">🟢 Resolved</option>
                  <option value="Closed">⚪ Closed</option>
                </select>
              </div>

              {/* Admin Reply Input */}
              <div>
                <label
                  className="block text-xs font-bold uppercase tracking-wider mb-2"
                  style={{ color: ui.subtext }}
                >
                  Admin Response / Resolution Note
                </label>
                <textarea
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type resolution answer or reply for the student..."
                  className="w-full p-3.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all resize-y"
                  style={{
                    backgroundColor: ui.inputBg,
                    borderColor: ui.border,
                    color: ui.text,
                  }}
                />
              </div>
            </div>

            {/* Modal Footer (Sticky) */}
            <div
              className="p-4 sm:px-6 border-t flex items-center justify-end gap-3 shrink-0"
              style={{
                backgroundColor: ui.subtleBg,
                borderColor: ui.border,
              }}
            >
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-5 py-2.5 rounded-xl text-sm font-bold border transition-all cursor-pointer"
                style={{
                  backgroundColor: ui.insetBg,
                  borderColor: ui.border,
                  color: ui.text,
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleSaveReply}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white shadow-md transition-all disabled:opacity-50 cursor-pointer hover:opacity-95"
                style={{
                  backgroundColor: ui.primary,
                }}
              >
                <Send size={15} />
                {actionLoading ? 'Saving...' : 'Save & Respond'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SupportTickets;
