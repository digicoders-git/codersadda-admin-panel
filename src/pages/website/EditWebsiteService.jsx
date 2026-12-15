import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Upload } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { getServiceById, updateService } from "../../apis/service";
import { toast } from "react-toastify";
import ModernSelect from "../../components/ModernSelect";
import RichTextEditor from "../../components/RichTextEditor";

function EditWebsiteService() {
  const { colors } = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  const imageInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    displayPlatform: "both",
    status: "Active",
  });
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("https://placehold.co/600x400?text=Service+Image");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServiceData = async () => {
      try {
        setLoading(true);
        const res = await getServiceById(id);
        if (res.success && res.service) {
          const s = res.service;
          setFormData({
            title: s.title || "",
            description: s.description || "",
            displayPlatform: s.displayPlatform || "both",
            status: s.isActive ? "Active" : "Disabled",
          });
          setPreview(s.image?.url || s.icon?.url || s.icon?.localUrl || "https://placehold.co/600x400?text=Service+Image");
        }
      } catch (err) {
        toast.error("Failed to load service data");
        navigate("/dashboard/website/services");
      } finally {
        setLoading(false);
      }
    };
    fetchServiceData();
  }, [id, navigate]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Service image size should be under 5MB");
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      toast.warning("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    const data = new FormData();
    data.append("title", formData.title);
    data.append("description", formData.description);
    data.append("displayPlatform", formData.displayPlatform || "both");
    data.append("status", formData.status);
    if (imageFile) {
      data.append("icon", imageFile);
    }

    try {
      const res = await updateService(id, data);
      if (res.success) {
        toast.success("Service updated successfully!");
        navigate("/dashboard/website/services");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update service");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="p-10 text-center">Loading service details...</div>;

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate("/dashboard/website/services")}
          className="p-2 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
          style={{ color: colors.text }}
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: colors.text }}>
            Edit Service
          </h1>
          <p className="text-sm" style={{ color: colors.textSecondary }}>
            Update service details and platform visibility
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div
          className="rounded-xl border p-6 shadow-sm space-y-4"
          style={{
            backgroundColor: colors.sidebar || colors.background,
            borderColor: colors.accent + "20",
          }}
        >
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
              Service Image
            </label>
            <div className="flex items-center gap-6">
              <div className="w-44 h-28 rounded-xl border overflow-hidden flex items-center justify-center bg-slate-50">
                <img src={preview} alt="Service Preview" className="w-full h-full object-cover" />
              </div>
              <div>
                <input
                  type="file"
                  ref={imageInputRef}
                  onChange={handleImageChange}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="px-4 py-2 rounded-lg border font-bold text-sm flex items-center gap-2 hover:bg-slate-50 cursor-pointer"
                  style={{ color: colors.primary, borderColor: colors.primary + "40" }}
                >
                  <Upload size={16} />
                  <span>Change Image</span>
                </button>
                <p className="text-[11px] mt-1.5 opacity-60" style={{ color: colors.textSecondary }}>
                  Recommended landscape image (16:9 or 3:2), max 5MB
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
              Service Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Web Development & MERN Stack Training"
              className="w-full px-4 py-2.5 rounded-lg border outline-none text-sm"
              style={{ backgroundColor: colors.background, borderColor: colors.accent + "30", color: colors.text }}
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
              Service Description *
            </label>
            <RichTextEditor
              value={formData.description}
              onChange={(content) => setFormData({ ...formData, description: content })}
              placeholder="Write detailed description of this service offering..."
              colors={colors}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                Display Platform
              </label>
              <ModernSelect
                value={formData.displayPlatform}
                onChange={(val) => setFormData({ ...formData, displayPlatform: val })}
                options={[
                  { label: "Both (App & Website)", value: "both" },
                  { label: "Website Only", value: "website" },
                  { label: "App Only", value: "app" },
                  { label: "None (Hidden)", value: "none" },
                ]}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                Status
              </label>
              <ModernSelect
                value={formData.status}
                onChange={(val) => setFormData({ ...formData, status: val })}
                options={[
                  { label: "Active", value: "Active" },
                  { label: "Disabled", value: "Disabled" },
                ]}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate("/dashboard/website/services")}
            className="px-6 py-2.5 rounded-lg border font-bold text-sm cursor-pointer"
            style={{ color: colors.textSecondary, borderColor: colors.accent + "40" }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`px-6 py-2.5 rounded-lg text-white font-bold text-sm flex items-center gap-2 shadow hover:opacity-90 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
            style={{ backgroundColor: colors.primary }}
          >
            <Save size={16} />
            <span>{isSubmitting ? "Updating..." : "Update Service"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditWebsiteService;
