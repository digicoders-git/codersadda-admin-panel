import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Globe,
  Image as ImageIcon,
  Mail,
  Phone,
  Trash2,
  Upload,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { createJob } from "../../apis/job";
import { toast } from "react-toastify";
import ModernSelect from "../../components/ModernSelect";
import Loader from "../../components/Loader";
import LocationAutocomplete from "../../components/LocationAutocomplete";

function AddJob() {
  const { colors } = useTheme();
  const navigate = useNavigate();

  const initialFormState = {
    jobTitle: "",
    jobCategory: "Senior Developer",
    location: "",
    workType: "Work From Office",
    requiredExperience: "Fresher",
    salaryPackage: "",
    numberOfOpenings: "",
    requiredSkills: "",
    companyName: "",
    contactEmail: "",
    companyMobile: "",
    companyWebsite: "",
    fullAddress: "",
    jobDescription: "",
    jobStatus: "Active",
    price: 0,
    priceType: "free",
  };

  const [formData, setFormData] = useState(initialFormState);
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState("");
  const bannerInputRef = useRef(null);
  const [actionLoading, setActionLoading] = useState(false);

  const handleBannerChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Banner image size should be under 5MB");
      return;
    }
    setBannerFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setBannerPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.jobTitle || !formData.companyName) {
      toast.warning("Please fill in basic job details");
      return;
    }
    try {
      setActionLoading(true);
      const payload = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        payload.append(key, value ?? "");
      });
      if (bannerFile) {
        payload.append("image", bannerFile);
      }
      const res = await createJob(payload);
      if (res.success) {
        toast.success("Job opportunity published!");
        navigate("/dashboard/jobs");
      }
    } catch (err) {
      toast.error("All filled are required");
    } finally {
      setActionLoading(false);
    }
  };

  const labelStyle = {
    color: colors.textSecondary,
    fontSize: "12px",
    fontWeight: "600",
    marginBottom: "8px",
    display: "block",
  };
  const inputStyle = {
    backgroundColor: colors.background,
    borderColor: colors.accent + "30",
    color: colors.text,
  };

  return (
    <div className="w-full mx-auto pb-20 pt-4 px-4 h-full overflow-auto">
      {/* {actionLoading && <Loader size={128} fullPage={true} />} */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg transition-all cursor-pointer border"
          style={{
            color: colors.text,
            backgroundColor: colors.sidebar || colors.background,
            borderColor: colors.accent + "20",
          }}
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold" style={{ color: colors.text }}>
          Post New Job
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="max-w-full space-y-6">
        {/* Job Info */}
        <div
          className="p-6 rounded-lg border shadow-sm"
          style={{
            backgroundColor: colors.sidebar || colors.background,
            borderColor: colors.accent + "20",
          }}
        >
          <h2
            className="text-lg font-bold mb-6 flex items-center gap-2"
            style={{ color: colors.text }}
          >
            <Briefcase
              size={18}
              className="text-primary"
              style={{ color: colors.primary }}
            />{" "}
            Job Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label style={labelStyle}>Job Title</label>
              <input
                type="text"
                required
                value={formData.jobTitle}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    jobTitle: e.target.value.replace(/[^a-zA-Z\s]/g, ""),
                  })
                }
                placeholder="Ex: Senior Flutter Developer"
                className="w-full px-4 py-2 rounded-md border outline-none text-sm"
                style={inputStyle}
              />
            </div>
            <div className="space-y-1">
              <label style={labelStyle}>Category / Role</label>
              <input
                type="text"
                required
                value={formData.jobCategory}
                onChange={(e) =>
                  setFormData({ ...formData, jobCategory: e.target.value })
                }
                placeholder="Ex: Senior Developer"
                className="w-full px-4 py-2 rounded-md border outline-none text-sm"
                style={inputStyle}
              />
            </div>
            <div className="space-y-1">
              <label style={labelStyle}>Location</label>
              <LocationAutocomplete
                required
                mode="city"
                value={formData.location}
                onChange={(val) => setFormData({ ...formData, location: val })}
                placeholder="Ex: Lucknow, Noida"
                className="w-full py-2 rounded-md border outline-none text-sm"
                inputStyle={inputStyle}
              />
            </div>
            <div className="space-y-1">
              <label style={labelStyle}>Salary / Package (LPA)</label>
              <input
                type="number"
                required
                min="0"
                value={formData.salaryPackage}
                onChange={(e) => {
                  const val = e.target.value ? Math.max(0, e.target.value) : "";
                  setFormData({ ...formData, salaryPackage: val });
                }}
                placeholder="Ex: 12-18 LPA"
                className="w-full px-4 py-2 rounded-md border outline-none text-sm"
                style={inputStyle}
              />
            </div>
            <div className="space-y-1">
              <label style={labelStyle}>Required Experience</label>
              <ModernSelect
                options={[
                  { value: "Fresher", label: "Fresher" },
                  { value: "1-2 Years", label: "1-2 Years" },
                  { value: "3-5 Years", label: "3-5 Years" },
                  { value: "5+ Years", label: "5+ Years" },
                ]}
                value={formData.requiredExperience}
                onChange={(value) =>
                  setFormData({ ...formData, requiredExperience: value })
                }
                placeholder="Select Experience"
              />
            </div>
            <div className="space-y-1">
              <label style={labelStyle}>Work Type</label>
              <ModernSelect
                options={[
                  { value: "Work From Office", label: "Work From Office" },
                  { value: "Work From Home", label: "Work From Home" },
                  { value: "Hybrid", label: "Hybrid" },
                ]}
                value={formData.workType}
                onChange={(value) =>
                  setFormData({ ...formData, workType: value })
                }
                placeholder="Select Work Type"
              />
            </div>
            <div className="space-y-1">
              <label style={labelStyle}>Number of Openings</label>
              <input
                type="number"
                required
                min="1"
                step="1"
                value={formData.numberOfOpenings}
                onChange={(e) => {
                  const val = e.target.value
                    ? Math.max(1, parseInt(e.target.value))
                    : "";
                  setFormData({ ...formData, numberOfOpenings: val });
                }}
                placeholder="Ex: 5"
                className="w-full px-4 py-2 rounded-md border outline-none text-sm"
                style={inputStyle}
              />
            </div>
            <div className="space-y-1">
              <label style={labelStyle}>
                Required Skills (Comma separated)
              </label>
              <input
                type="text"
                value={formData.requiredSkills}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    requiredSkills: e.target.value.replace(/[^a-zA-Z\s,]/g, ""),
                  })
                }
                placeholder="Ex: Flutter, Dart, Firebase"
                className="w-full px-4 py-2 rounded-md border outline-none text-sm"
                style={inputStyle}
              />
            </div>
          </div>

          <div className="mt-4 space-y-1">
            <label style={labelStyle}>Job Description</label>
            <textarea
              rows="5"
              value={formData.jobDescription}
              onChange={(e) =>
                setFormData({ ...formData, jobDescription: e.target.value })
              }
              placeholder="Detail the responsibilities and requirements..."
              className="w-full px-4 py-3 rounded-md border outline-none resize-none text-sm"
              style={inputStyle}
            ></textarea>
          </div>
        </div>

        {/* Company Details */}
        <div
          className="p-6 rounded-lg border shadow-sm"
          style={{
            backgroundColor: colors.sidebar || colors.background,
            borderColor: colors.accent + "20",
          }}
        >
          <h2
            className="text-lg font-bold mb-6 flex items-center gap-2"
            style={{ color: colors.text }}
          >
            <Building2
              size={18}
              className="text-primary"
              style={{ color: colors.primary }}
            />{" "}
            Company Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label style={labelStyle}>Company Name</label>
              <div className="relative">
                <Building2
                  className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30"
                  size={16}
                />
                <input
                  type="text"
                  required
                  value={formData.companyName}
                  onChange={(e) =>
                    setFormData({ ...formData, companyName: e.target.value })
                  }
                  placeholder="Ex: Tech Solutions Pvt Ltd"
                  className="w-full pl-10 pr-4 py-2 rounded-md border outline-none text-sm"
                  style={inputStyle}
                />
              </div>
            </div>
            <div className="space-y-1">
              <label style={labelStyle}>Contact Email</label>
              <div className="relative">
                <Mail
                  className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30"
                  size={16}
                />
                <input
                  type="email"
                  required
                  value={formData.contactEmail}
                  onChange={(e) =>
                    setFormData({ ...formData, contactEmail: e.target.value })
                  }
                  placeholder="Ex: hr@techsolutions.com"
                  className="w-full pl-10 pr-4 py-2 rounded-md border outline-none text-sm"
                  style={inputStyle}
                />
              </div>
            </div>
            <div className="space-y-1">
              <label style={labelStyle}>Contact Mobile</label>
              <div className="relative">
                <Phone
                  className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30"
                  size={16}
                />
                <input
                  type="tel"
                  value={formData.companyMobile}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      companyMobile: e.target.value
                        .replace(/[^0-9]/g, "")
                        .slice(0, 10),
                    })
                  }
                  placeholder="Ex: +91 9988776655"
                  className="w-full pl-10 pr-4 py-2 rounded-md border outline-none text-sm"
                  style={inputStyle}
                />
              </div>
            </div>
            <div className="space-y-1">
              <label style={labelStyle}>Company Website</label>
              <div className="relative">
                <Globe
                  className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30"
                  size={16}
                />
                <input
                  type="url"
                  value={formData.companyWebsite}
                  onChange={(e) =>
                    setFormData({ ...formData, companyWebsite: e.target.value })
                  }
                  placeholder="Ex: https://techsolutions.com"
                  className="w-full pl-10 pr-4 py-2 rounded-md border outline-none text-sm"
                  style={inputStyle}
                />
              </div>
            </div>
          </div>

          {/* Full Address Field */}
          <div className="mt-4 space-y-1">
            <label style={labelStyle}>Full Address</label>
            <LocationAutocomplete
              multiline
              rows={3}
              showIcon
              mode="address"
              value={formData.fullAddress}
              onChange={(val) =>
                setFormData({ ...formData, fullAddress: val })
              }
              placeholder="Enter complete company address..."
              className="w-full py-3 rounded-md border outline-none resize-none text-sm"
              inputStyle={inputStyle}
            />
          </div>
        </div>

        {/* Pricing & Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            className="p-6 rounded border shadow-sm space-y-4"
            style={{
              backgroundColor: colors.sidebar || colors.background,
              borderColor: colors.accent + "20",
            }}
          >
            <h3
              className="text-sm font-bold uppercase tracking-wider opacity-60"
              style={{ color: colors.text }}
            >
              Pricing Model
            </h3>
            <div className="flex gap-4 mb-4">
              {["free", "paid"].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData({ ...formData, priceType: type })}
                  className="flex-1 py-2.5 rounded border text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
                  style={{
                    backgroundColor:
                      formData.priceType === type
                        ? colors.primary
                        : "transparent",
                    color:
                      formData.priceType === type
                        ? colors.background
                        : colors.text,
                    borderColor:
                      formData.priceType === type
                        ? colors.primary
                        : colors.accent + "20",
                  }}
                >
                  {type}
                </button>
              ))}
            </div>
            {formData.priceType === "paid" && (
              <div className="space-y-1">
                <label style={labelStyle}>Unlock Price (₹)</label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => {
                    const val = e.target.value
                      ? Math.max(0, e.target.value)
                      : "";
                    setFormData({ ...formData, price: val });
                  }}
                  placeholder="Ex: 99"
                  className="w-full px-4 py-2 rounded-md border outline-none text-sm font-bold"
                  style={inputStyle}
                />
              </div>
            )}
          </div>

          <div
            className="p-6 rounded border shadow-sm space-y-4"
            style={{
              backgroundColor: colors.sidebar || colors.background,
              borderColor: colors.accent + "20",
            }}
          >
            <h3
              className="text-sm font-bold uppercase tracking-wider opacity-60 flex items-center gap-2"
              style={{ color: colors.text }}
            >
              <ImageIcon size={16} /> Job Banner Image
            </h3>
            <input
              type="file"
              ref={bannerInputRef}
              onChange={handleBannerChange}
              accept="image/*"
              className="hidden"
            />
            {bannerPreview ? (
              <div className="space-y-3">
                <div className="w-full h-36 rounded-lg border overflow-hidden bg-slate-50">
                  <img
                    src={bannerPreview}
                    alt="Job Banner Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => bannerInputRef.current?.click()}
                    className="flex-1 py-2 rounded border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{ color: colors.primary, borderColor: colors.primary + "40" }}
                  >
                    <Upload size={14} /> Change Banner
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBannerFile(null);
                      setBannerPreview("");
                    }}
                    className="px-3 py-2 rounded border text-xs font-bold text-red-500 border-red-200 flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => bannerInputRef.current?.click()}
                className="w-full py-6 rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
                style={{ borderColor: colors.accent + "30", color: colors.textSecondary }}
              >
                <Upload size={22} style={{ color: colors.primary }} />
                <span className="text-xs font-bold" style={{ color: colors.text }}>
                  Upload Job Banner
                </span>
                <span className="text-[11px] opacity-70">
                  Recommended 16:9 image, max 5MB
                </span>
              </button>
            )}
          </div>

          <div
            className="p-6 rounded border shadow-sm space-y-4"
            style={{
              backgroundColor: colors.sidebar || colors.background,
              borderColor: colors.accent + "20",
            }}
          >
            <h3
              className="text-sm font-bold uppercase tracking-wider opacity-60"
              style={{ color: colors.text }}
            >
              Job Status
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {["Active", "Disabled"].map((stat) => (
                <button
                  key={stat}
                  type="button"
                  onClick={() => setFormData({ ...formData, jobStatus: stat })}
                  className="py-2.5 rounded border text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
                  style={{
                    backgroundColor:
                      formData.jobStatus === stat
                        ? colors.primary
                        : "transparent",
                    color:
                      formData.jobStatus === stat
                        ? colors.background
                        : colors.text,
                    borderColor:
                      formData.jobStatus === stat
                        ? colors.primary
                        : colors.accent + "20",
                  }}
                >
                  {stat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <button
            type="submit"
            disabled={actionLoading}
            className="flex-1 py-4 rounded font-black text-xs uppercase tracking-widest shadow-lg active:scale-95 transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-70"
            style={{
              backgroundColor: colors.primary,
              color: colors.background,
            }}
          >
            {actionLoading ? (
              <Loader size={18} variant="button" />
            ) : (
              "Confirm & Post"
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate("/dashboard/jobs")}
            className="flex-1 py-4 rounded font-black text-xs uppercase tracking-widest border opacity-60 hover:opacity-100 transition-all cursor-pointer"
            style={{ color: colors.text, borderColor: colors.accent + "30" }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddJob;
