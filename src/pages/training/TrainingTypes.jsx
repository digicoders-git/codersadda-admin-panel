import React, { useState, useEffect, useCallback } from 'react';
import {
  Tags,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import {
  getTrainingTypes,
  createTrainingType,
  updateTrainingType,
  toggleTrainingTypeStatus,
  deleteTrainingType,
} from '../../apis/trainingType';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import Loader from '../../components/Loader';

const INITIAL_FORM = {
  name: '',
  description: '',
  displayOrder: '0',
  isActive: true,
};

function TrainingTypes() {
  const { colors, isDarkMode } = useTheme();
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const ui = {
    cardBg: colors.sidebar || (isDarkMode ? '#00113f' : '#FFFFFF'),
    subtleBg: isDarkMode ? 'rgba(255, 255, 255, 0.04)' : '#F8FAFC',
    inputBg: isDarkMode ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC',
    border: isDarkMode ? 'rgba(148, 163, 184, 0.22)' : '#E2E8F0',
    text: colors.text || (isDarkMode ? '#FFFFFF' : '#00113f'),
    subtext: colors.textSecondary || (isDarkMode ? '#94A3B8' : '#475569'),
    primary: colors.primary || '#004bfe',
  };

  const fetchTypes = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getTrainingTypes({
        search: searchQuery || undefined,
      });
      if (res.success) {
        setTypes(res.data || []);
      } else {
        toast.error(res.message || 'Failed to load training types');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error loading training types');
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    fetchTypes();
  }, [fetchTypes]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Please enter a training type name');
      return;
    }

    try {
      setSaving(true);
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        displayOrder: Number(form.displayOrder) || 0,
        isActive: form.isActive,
      };
      const res = editingId
        ? await updateTrainingType(editingId, payload)
        : await createTrainingType(payload);

      if (res.success) {
        toast.success(
          editingId ? 'Training type updated!' : 'Training type created!'
        );
        setEditingId(null);
        setForm(INITIAL_FORM);
        fetchTypes();
      } else {
        toast.error(res.message || 'Operation failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save training type');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name || '',
      description: item.description || '',
      displayOrder: String(item.displayOrder ?? 0),
      isActive: item.isActive !== false,
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
  };

  const handleToggle = async (id) => {
    try {
      const res = await toggleTrainingTypeStatus(id);
      if (res.success) {
        toast.success(res.message || 'Status updated');
        fetchTypes();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to toggle status');
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Delete Training Type?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, delete it!',
    });

    if (result.isConfirmed) {
      try {
        const res = await deleteTrainingType(id);
        if (res.success) {
          toast.success('Training type deleted');
          fetchTypes();
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete');
      }
    }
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
              <Tags size={24} />
            </div>
            Training Types
          </h1>
          <p className="text-sm mt-1.5" style={{ color: ui.subtext }}>
            Create custom Training Types (e.g. Summer Training, Winter Training, Internship, Industrial) to select while adding Training Programs.
          </p>
        </div>

        <button
          onClick={fetchTypes}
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

      {/* Add / Edit Form + List Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="p-5 rounded-2xl border shadow-sm space-y-4"
          style={{ backgroundColor: ui.cardBg, borderColor: ui.border }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold" style={{ color: ui.text }}>
              {editingId ? 'Edit Training Type' : 'Create Training Type'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="p-1.5 rounded-lg border cursor-pointer"
                style={{ backgroundColor: ui.subtleBg, borderColor: ui.border, color: ui.subtext }}
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1.5" style={{ color: ui.subtext }}>
              Type Name *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ex: Summer Training"
              className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none"
              style={{ backgroundColor: ui.inputBg, borderColor: ui.border, color: ui.text }}
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1.5" style={{ color: ui.subtext }}>
              Display Order (Index)
            </label>
            <input
              type="number"
              min="0"
              value={form.displayOrder}
              onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
              placeholder="Ex: 1 (1 shows first)"
              className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none"
              style={{ backgroundColor: ui.inputBg, borderColor: ui.border, color: ui.text }}
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1.5" style={{ color: ui.subtext }}>
              Description (Optional)
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short note about this training type..."
              className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none resize-y"
              style={{ backgroundColor: ui.inputBg, borderColor: ui.border, color: ui.text }}
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer" style={{ color: ui.text }}>
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active (Available in Dropdown)
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white cursor-pointer disabled:opacity-60"
            style={{ backgroundColor: ui.primary }}
          >
            <Plus size={16} />
            {saving ? 'Saving...' : editingId ? 'Update Training Type' : 'Add Training Type'}
          </button>
        </form>

        {/* Types List */}
        <div
          className="lg:col-span-2 rounded-2xl border shadow-sm overflow-hidden"
          style={{ backgroundColor: ui.cardBg, borderColor: ui.border }}
        >
          <div className="p-4 border-b flex items-center gap-3" style={{ borderColor: ui.border }}>
            <div className="relative flex-1">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2"
                size={17}
                style={{ color: ui.subtext }}
              />
              <input
                type="text"
                placeholder="Search training types..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border text-sm font-medium focus:outline-none"
                style={{ backgroundColor: ui.inputBg, borderColor: ui.border, color: ui.text }}
              />
            </div>
          </div>

          {loading ? (
            <div className="p-10 flex justify-center">
              <Loader />
            </div>
          ) : types.length === 0 ? (
            <div className="p-10 text-center" style={{ color: ui.subtext }}>
              <Tags size={38} className="mx-auto mb-2 opacity-40" />
              <p className="text-base font-bold" style={{ color: ui.text }}>
                No Training Types Yet
              </p>
              <p className="text-xs mt-1">
                Create your first training type using the form on the left.
              </p>
            </div>
          ) : (
            <div className="divide-y" style={{ borderColor: ui.border }}>
              {types.map((item) => (
                <div
                  key={item._id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm" style={{ color: ui.text }}>
                        {item.name}
                      </span>
                      <span
                        className="text-[11px] font-bold px-2 py-0.5 rounded-md border"
                        style={{
                          backgroundColor: isDarkMode ? 'rgba(0,75,254,0.16)' : '#EEF4FF',
                          borderColor: isDarkMode ? 'rgba(0,75,254,0.35)' : '#DBEAFE',
                          color: isDarkMode ? '#93C5FD' : ui.primary,
                        }}
                      >
                        Index: {item.displayOrder ?? 0}
                      </span>
                      <span
                        className="text-[11px] font-mono px-2 py-0.5 rounded-md border"
                        style={{
                          backgroundColor: ui.subtleBg,
                          borderColor: ui.border,
                          color: ui.subtext,
                        }}
                      >
                        {item.slug}
                      </span>
                    </div>
                    {item.description && (
                      <p className="text-xs mt-1" style={{ color: ui.subtext }}>
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggle(item._id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer"
                      style={{
                        backgroundColor: item.isActive ? '#ECFDF5' : '#FFF1F2',
                        color: item.isActive ? '#047857' : '#BE123C',
                        borderColor: item.isActive ? '#A7F3D0' : '#FECDD3',
                      }}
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
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      className="p-2 rounded-xl border cursor-pointer"
                      style={{
                        backgroundColor: isDarkMode ? 'rgba(0,75,254,0.18)' : '#EEF4FF',
                        borderColor: isDarkMode ? 'rgba(0,75,254,0.35)' : '#DBEAFE',
                        color: isDarkMode ? '#93C5FD' : ui.primary,
                      }}
                      title="Edit"
                    >
                      <Edit2 size={14} />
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
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TrainingTypes;
