import React, { useState, useEffect, useCallback } from 'react';
import {
  GraduationCap,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Clock,
  MapPin,
  Upload,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import {
  getTrainingPrograms,
  createTrainingProgram,
  updateTrainingProgram,
  toggleTrainingProgramStatus,
  deleteTrainingProgram,
} from '../../apis/trainingProgram';
import { getTrainingTypes } from '../../apis/trainingType';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import Loader from '../../components/Loader';

const INITIAL_FORM = {
  title: '',
  trainingType: '',
  duration: '',
  location: 'Online & Offline',
  price: '',
  startDate: '',
  endDate: '',
  description: '',
  technologies: 'Flutter, Android, React.js, Node.js, Python/Django, MERN Stack',
  displayOrder: '0',
  isFeatured: true,
  isActive: true,
};

function TrainingPrograms() {
  const { colors, isDarkMode } = useTheme();
  const navigate = useNavigate();
  const [trainingTypes, setTrainingTypes] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const ui = {
    cardBg: colors.sidebar || (isDarkMode ? '#00113f' : '#FFFFFF'),
    subtleBg: isDarkMode ? 'rgba(255, 255, 255, 0.04)' : '#F8FAFC',
    inputBg: isDarkMode ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC',
    border: isDarkMode ? 'rgba(148, 163, 184, 0.22)' : '#E2E8F0',
    text: colors.text || (isDarkMode ? '#FFFFFF' : '#00113f'),
    subtext: colors.textSecondary || (isDarkMode ? '#94A3B8' : '#475569'),
    primary: colors.primary || '#004bfe',
  };

  const resolveImageUrl = (img) => {
    if (!img) return '';
    const raw = img.url || img.localUrl || '';
    if (!raw) return '';
    if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
    const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3900';
    return `${base}${raw.startsWith('/') ? '' : '/'}${raw}`;
  };

  const fetchTrainingTypes = useCallback(async () => {
    try {
      const res = await getTrainingTypes();
      if (res.success) {
        setTrainingTypes(res.data || []);
      }
    } catch {
      // Keep UI usable even if training types fail transiently
    }
  }, []);

  useEffect(() => {
    fetchTrainingTypes();
  }, [fetchTrainingTypes]);

  const fetchPrograms = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getTrainingPrograms({
        search: searchQuery || undefined,
        trainingType: typeFilter !== 'all' ? typeFilter : undefined,
      });
      if (res.success) {
        setPrograms(res.data || []);
      } else {
        toast.error(res.message || 'Failed to load training programs');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error loading training programs');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, typeFilter]);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  const openAddModal = () => {
    const defaultType = trainingTypes.find((t) => t.isActive !== false) || trainingTypes[0];
    setEditingId(null);
    setForm({
      ...INITIAL_FORM,
      trainingType: defaultType?._id || '',
    });
    setImageFile(null);
    setImagePreview('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    const matchedTypeId =
      item.trainingType?._id ||
      (typeof item.trainingType === 'string' ? item.trainingType : '') ||
      trainingTypes.find((t) => t.slug === item.type)?._id ||
      '';
    setEditingId(item._id);
    setForm({
      title: item.title || '',
      trainingType: matchedTypeId,
      duration: item.duration || '',
      location: item.location || 'Online & Offline',
      price: item.price || '',
      startDate: item.startDate || '',
      endDate: item.endDate || '',
      description: item.description || '',
      technologies: Array.isArray(item.technologies)
        ? item.technologies.join(', ')
        : '',
      displayOrder: String(item.displayOrder ?? 0),
      isFeatured: Boolean(item.isFeatured),
      isActive: item.isActive !== false,
    });
    setImageFile(null);
    setImagePreview(resolveImageUrl(item.image));
    setModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.trainingType) {
      toast.error('Please select a Training Type (create one in Training Types first)');
      return;
    }
    if (!form.title.trim() || !form.duration.trim() || !form.description.trim()) {
      toast.error('Title, Duration and Description are required');
      return;
    }

    try {
      setSaving(true);
      const fd = new FormData();
      fd.append('title', form.title.trim());
      fd.append('trainingType', form.trainingType);
      fd.append('duration', form.duration.trim());
      fd.append('location', form.location.trim() || 'Online & Offline');
      fd.append('price', form.price.trim());
      fd.append('startDate', form.startDate.trim());
      fd.append('endDate', form.endDate.trim());
      fd.append('description', form.description.trim());
      fd.append('technologies', form.technologies);
      fd.append('displayOrder', form.displayOrder || '0');
      fd.append('isFeatured', String(form.isFeatured));
      fd.append('isActive', String(form.isActive));
      if (imageFile) {
        fd.append('image', imageFile);
      }

      const res = editingId
        ? await updateTrainingProgram(editingId, fd)
        : await createTrainingProgram(fd);

      if (res.success) {
        toast.success(
          editingId
            ? 'Training program updated!'
            : 'Training program created!'
        );
        setModalOpen(false);
        fetchPrograms();
      } else {
        toast.error(res.message || 'Operation failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save training program');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const res = await toggleTrainingProgramStatus(id);
      if (res.success) {
        toast.success(res.message || 'Status updated');
        fetchPrograms();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Delete Training Program?',
      text: 'This training program will be removed from the app.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, delete it!',
    });

    if (result.isConfirmed) {
      try {
        const res = await deleteTrainingProgram(id);
        if (res.success) {
          toast.success('Training program deleted');
          fetchPrograms();
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete');
      }
    }
  };

  const getTypeLabel = (item) =>
    item?.trainingType?.name ||
    item?.typeName ||
    trainingTypes.find((t) => t._id === item?.trainingType || t.slug === item?.type)?.name ||
    'Custom Program';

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
              <GraduationCap size={24} />
            </div>
            Training Programs
          </h1>
          <p className="text-sm mt-1.5" style={{ color: ui.subtext }}>
            Manage Summer Training, Winter Training, and Internship programs shown in the mobile app.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              fetchTrainingTypes();
              fetchPrograms();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition-all cursor-pointer"
            style={{
              backgroundColor: ui.cardBg,
              borderColor: ui.border,
              color: ui.text,
            }}
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-md transition-all cursor-pointer hover:opacity-95"
            style={{ backgroundColor: ui.primary }}
          >
            <Plus size={17} /> Add Program
          </button>
        </div>
      </div>

      {/* Filters */}
      <div
        className="p-4 rounded-2xl border flex flex-col sm:flex-row items-center gap-3.5 shadow-sm"
        style={{ backgroundColor: ui.cardBg, borderColor: ui.border }}
      >
        <div className="relative flex-1 w-full">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2"
            size={18}
            style={{ color: ui.subtext }}
          />
          <input
            type="text"
            placeholder="Search training title, duration or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none"
            style={{
              backgroundColor: ui.inputBg,
              borderColor: ui.border,
              color: ui.text,
            }}
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none cursor-pointer"
          style={{
            backgroundColor: ui.inputBg,
            borderColor: ui.border,
            color: ui.text,
          }}
        >
          <option value="all">All Program Types</option>
          {trainingTypes.map((opt) => (
            <option key={opt._id} value={opt._id}>
              {opt.name}
            </option>
          ))}
        </select>
      </div>

      {/* Content */}
      {loading ? (
        <div
          className="p-12 rounded-2xl border flex justify-center"
          style={{ backgroundColor: ui.cardBg, borderColor: ui.border }}
        >
          <Loader />
        </div>
      ) : programs.length === 0 ? (
        <div
          className="p-12 rounded-2xl border text-center"
          style={{ backgroundColor: ui.cardBg, borderColor: ui.border, color: ui.subtext }}
        >
          <GraduationCap size={44} className="mx-auto mb-3 opacity-40" />
          <p className="text-lg font-bold" style={{ color: ui.text }}>
            No Training Programs Found
          </p>
          <p className="text-sm mt-1 mb-4">
            Click &quot;Add Program&quot; to publish Summer Training, Winter Training, or Internship programs.
          </p>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white cursor-pointer"
            style={{ backgroundColor: ui.primary }}
          >
            <Plus size={16} /> Add First Program
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {programs.map((item) => {
            const imgUrl = resolveImageUrl(item.image);
            return (
              <div
                key={item._id}
                className="rounded-2xl border shadow-sm overflow-hidden flex flex-col transition-all"
                style={{ backgroundColor: ui.cardBg, borderColor: ui.border }}
              >
                {/* Banner / Image */}
                <div
                  className="h-40 relative flex items-center justify-center overflow-hidden"
                  style={{ backgroundColor: ui.subtleBg }}
                >
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <GraduationCap
                      size={44}
                      style={{ color: ui.primary, opacity: 0.35 }}
                    />
                  )}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold"
                      style={{
                        backgroundColor: isDarkMode ? 'rgba(0,0,0,0.75)' : '#FFFFFF',
                        color: ui.primary,
                      }}
                    >
                      {getTypeLabel(item)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(item._id)}
                    className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer border"
                    style={{
                      backgroundColor: item.isActive ? '#ECFDF5' : '#FFF1F2',
                      color: item.isActive ? '#047857' : '#BE123C',
                      borderColor: item.isActive ? '#A7F3D0' : '#FECDD3',
                    }}
                    title="Toggle Active Status"
                  >
                    {item.isActive ? (
                      <>
                        <CheckCircle2 size={12} /> Active
                      </>
                    ) : (
                      <>
                        <XCircle size={12} /> Inactive
                      </>
                    )}
                  </button>
                </div>

                {/* Body */}
                <div className="p-4 flex-1 flex flex-col space-y-3">
                  <div>
                    <h3
                      className="font-bold text-base line-clamp-1"
                      style={{ color: ui.text }}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="text-xs mt-1 line-clamp-2 leading-relaxed"
                      style={{ color: ui.subtext }}
                    >
                      {item.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold" style={{ color: ui.subtext }}>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={13} style={{ color: ui.primary }} /> {item.duration}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={13} style={{ color: ui.primary }} /> {item.location || 'Online & Offline'}
                    </span>
                    {item.price && (
                      <span
                        className="px-2 py-0.5 rounded-md font-bold"
                        style={{
                          backgroundColor: isDarkMode ? 'rgba(16,185,129,0.16)' : '#ECFDF5',
                          color: isDarkMode ? '#34D399' : '#047857',
                        }}
                      >
                        {item.price}
                      </span>
                    )}
                  </div>

                  {Array.isArray(item.technologies) && item.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {item.technologies.slice(0, 4).map((tech, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] font-semibold px-2 py-0.5 rounded-md border"
                          style={{
                            backgroundColor: ui.subtleBg,
                            borderColor: ui.border,
                            color: ui.subtext,
                          }}
                        >
                          {tech}
                        </span>
                      ))}
                      {item.technologies.length > 4 && (
                        <span className="text-[11px] font-semibold" style={{ color: ui.subtext }}>
                          +{item.technologies.length - 4} more
                        </span>
                      )}
                    </div>
                  )}

                  <div
                    className="pt-3 mt-auto border-t flex items-center justify-between gap-2"
                    style={{ borderColor: ui.border }}
                  >
                    <span className="text-[11px] font-semibold" style={{ color: ui.subtext }}>
                      Order: {item.displayOrder ?? 0}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer"
                        style={{
                          backgroundColor: isDarkMode ? 'rgba(0,75,254,0.18)' : '#EEF4FF',
                          borderColor: isDarkMode ? 'rgba(0,75,254,0.35)' : '#DBEAFE',
                          color: isDarkMode ? '#93C5FD' : ui.primary,
                        }}
                      >
                        <Edit2 size={13} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="p-2 rounded-xl border cursor-pointer"
                        style={{
                          backgroundColor: isDarkMode ? 'rgba(244,63,94,0.16)' : '#FFF1F2',
                          borderColor: isDarkMode ? 'rgba(251,113,133,0.3)' : '#FECDD3',
                          color: isDarkMode ? '#FB7185' : '#E11D48',
                        }}
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl shadow-2xl border overflow-hidden"
            style={{
              backgroundColor: ui.cardBg,
              borderColor: ui.border,
              color: ui.text,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              className="p-4 sm:px-6 border-b flex items-center justify-between shrink-0"
              style={{ borderColor: ui.border }}
            >
              <h3 className="text-lg font-bold flex items-center gap-2.5" style={{ color: ui.text }}>
                <GraduationCap size={20} style={{ color: ui.primary }} />
                {editingId ? 'Edit Training Program' : 'Add Training Program'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl border cursor-pointer"
                style={{ backgroundColor: ui.subtleBg, borderColor: ui.border, color: ui.subtext }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1.5" style={{ color: ui.subtext }}>
                    Program Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Ex: Summer Training Program"
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none"
                    style={{ backgroundColor: ui.inputBg, borderColor: ui.border, color: ui.text }}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold uppercase" style={{ color: ui.subtext }}>
                      Training Type *
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setModalOpen(false);
                        navigate('/dashboard/training-types');
                      }}
                      className="text-xs font-bold hover:underline"
                      style={{ color: ui.primary }}
                    >
                      + Manage Types
                    </button>
                  </div>
                  {trainingTypes.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setModalOpen(false);
                        navigate('/dashboard/training-types');
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-dashed text-sm font-semibold text-left"
                      style={{ backgroundColor: ui.inputBg, borderColor: ui.primary, color: ui.primary }}
                    >
                      No training types found — click here to create one first
                    </button>
                  ) : (
                    <select
                      value={form.trainingType}
                      onChange={(e) => setForm({ ...form, trainingType: e.target.value })}
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none cursor-pointer"
                      style={{ backgroundColor: ui.inputBg, borderColor: ui.border, color: ui.text }}
                    >
                      <option value="">Select Training Type</option>
                      {trainingTypes.map((opt) => (
                        <option key={opt._id} value={opt._id}>
                          {opt.name}{opt.isActive === false ? ' (Inactive)' : ''}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1.5" style={{ color: ui.subtext }}>
                    Duration *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    placeholder="Ex: 45 Days / 6 Months"
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none"
                    style={{ backgroundColor: ui.inputBg, borderColor: ui.border, color: ui.text }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1.5" style={{ color: ui.subtext }}>
                    Mode / Location
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Ex: Online & Offline"
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none"
                    style={{ backgroundColor: ui.inputBg, borderColor: ui.border, color: ui.text }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1.5" style={{ color: ui.subtext }}>
                    Fee / Price
                  </label>
                  <input
                    type="text"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="Ex: ₹4,999"
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none"
                    style={{ backgroundColor: ui.inputBg, borderColor: ui.border, color: ui.text }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1.5" style={{ color: ui.subtext }}>
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                    placeholder="0"
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none"
                    style={{ backgroundColor: ui.inputBg, borderColor: ui.border, color: ui.text }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1.5" style={{ color: ui.subtext }}>
                    Start Date
                  </label>
                  <input
                    type="text"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    placeholder="Ex: June 1, 2026"
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none"
                    style={{ backgroundColor: ui.inputBg, borderColor: ui.border, color: ui.text }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1.5" style={{ color: ui.subtext }}>
                    End Date
                  </label>
                  <input
                    type="text"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    placeholder="Ex: July 15, 2026"
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none"
                    style={{ backgroundColor: ui.inputBg, borderColor: ui.border, color: ui.text }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1.5" style={{ color: ui.subtext }}>
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the training program, projects, and outcomes..."
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none resize-y"
                  style={{ backgroundColor: ui.inputBg, borderColor: ui.border, color: ui.text }}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1.5" style={{ color: ui.subtext }}>
                  Technologies (Comma Separated)
                </label>
                <input
                  type="text"
                  value={form.technologies}
                  onChange={(e) => setForm({ ...form, technologies: e.target.value })}
                  placeholder="Flutter, Android, React.js, Node.js, Python/Django"
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none"
                  style={{ backgroundColor: ui.inputBg, borderColor: ui.border, color: ui.text }}
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-xs font-bold uppercase mb-1.5" style={{ color: ui.subtext }}>
                  Thumbnail / Banner Image
                </label>
                <label
                  className="flex items-center gap-4 p-3 rounded-xl border border-dashed cursor-pointer"
                  style={{ backgroundColor: ui.subtleBg, borderColor: ui.border }}
                >
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-16 h-12 rounded-lg object-cover border"
                      style={{ borderColor: ui.border }}
                    />
                  ) : (
                    <div
                      className="w-16 h-12 rounded-lg flex items-center justify-center border"
                      style={{ backgroundColor: ui.cardBg, borderColor: ui.border }}
                    >
                      <Upload size={18} style={{ color: ui.primary }} />
                    </div>
                  )}
                  <div className="text-xs">
                    <div className="font-bold" style={{ color: ui.text }}>
                      {imageFile ? imageFile.name : 'Click to upload program thumbnail'}
                    </div>
                    <div style={{ color: ui.subtext }}>PNG, JPG or WEBP</div>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  Active (Show in App)
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Featured
                </label>
              </div>

              {/* Modal Footer */}
              <div
                className="pt-4 border-t flex items-center justify-end gap-3"
                style={{ borderColor: ui.border }}
              >
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold border cursor-pointer"
                  style={{ backgroundColor: ui.subtleBg, borderColor: ui.border, color: ui.text }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold text-white cursor-pointer disabled:opacity-60"
                  style={{ backgroundColor: ui.primary }}
                >
                  {saving ? 'Saving...' : editingId ? 'Update Program' : 'Create Program'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default TrainingPrograms;
