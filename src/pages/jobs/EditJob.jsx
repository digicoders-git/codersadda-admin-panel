import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Building2, Briefcase, Image as ImageIcon, Upload, Trash2 } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { getJobById, updateJob as apiUpdateJob } from "../../apis/job";
import { toast } from "react-toastify";
import Loader from "../../components/Loader";
import LocationAutocomplete from "../../components/LocationAutocomplete";

function EditJob() {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState("");
  const [removeBanner, setRemoveBanner] = useState(false);
  const bannerInputRef = useRef(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        const res = await getJobById(id);
        if (res.success && res.data) {
          setFormData(res.data);
          setBannerPreview(
            res.data.bannerImage?.url || res.data.bannerImage?.localUrl || ""
          );
        } else {
          toast.error("Job not found");
          navigate("/dashboard/jobs");
        }
      } catch (error) {
        toast.error("Failed to fetch job details");
        navigate("/dashboard/jobs");
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id, navigate]);

  const handleBannerChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Banner image size should be under 5MB");
      return;
    }
    setBannerFile(file);
    setRemoveBanner(false);
    const reader = new FileReader();
    reader.onloadend = () => setBannerPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      const payload = new FormData();
      const skipKeys = new Set(["_id", "bannerImage", "createdAt", "updatedAt", "__v"]);
      Object.entries(formData).forEach(([key, value]) => {
        if (skipKeys.has(key)) return;
        if (Array.isArray(value)) {
          payload.append(key, value.join(", "));
        } else if (value !== undefined && value !== null) {
          payload.append(key, value);
        }
      });
      if (bannerFile) {
        payload.append("image", bannerFile);
      } else if (removeBanner) {
        payload.append("removeBanner", "true");
      }
      const res = await apiUpdateJob(id, payload);
      if (res.success) {
        toast.success("Job details updated successfully");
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
          Edit Job Posting
        </h1>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-20">
          <Loader size={80} />
        </div>
      ) : formData ? (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          <div className="lg:col-span-2 space-y-6">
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
                Update Job Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label style={labelStyle}>Job Title</label>
                  <input
                    type="text"
                    required
                    value={formData.jobTitle || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        jobTitle: e.target.value.replace(/[^a-zA-Z\s]/g, ""),
                      })
                    }
                    className="w-full px-4 py-2 rounded-md border outline-none text-sm"
                    style={inputStyle}
                  />
                </div>
                <div className="space-y-1">
                  <label style={labelStyle}>Category / Role</label>
                  <input
                    type="text"
                    required
                    value={formData.jobCategory || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, jobCategory: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-md border outline-none text-sm"
                    style={inputStyle}
                  />
                </div>
                <div className="space-y-1">
                  <label style={labelStyle}>Location</label>
                  <LocationAutocomplete
                    required
                    mode="city"
                    value={formData.location || ""}
                    onChange={(val) =>
                      setFormData({ ...formData, location: val })
                    }
                    placeholder="Ex: Lucknow, Noida"
                    className="w-full py-2 rounded-md border outline-none text-sm"
                    inputStyle={inputStyle}
                  />
                </div>
                <div className="space-y-1">
                  <label style={labelStyle}>Salary / Package</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.salaryPackage || ""}
                    onChange={(e) => {
                      const val = e.target.value
                        ? Math.max(0, e.target.value)
                        : "";
                      setFormData({
                        ...formData,
                        salaryPackage: val,
                      });
                    }}
                    className="w-full px-4 py-2 rounded-md border outline-none text-sm"
                    style={inputStyle}
                  />
                </div>
                <div className="space-y-1">
                  <label style={labelStyle}>Experience</label>
                  <select
                    value={formData.requiredExperience || "Fresher"}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        requiredExperience: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-md border outline-none cursor-pointer text-sm"
                    style={inputStyle}
                  >
                    <option value="Fresher">Fresher</option>
                    <option value="1-2 Years">1-2 Years</option>
                    <option value="3-5 Years">3-5 Years</option>
                    <option value="5+ Years">5+ Years</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label style={labelStyle}>Work Type</label>
                  <select
                    value={formData.workType || "Work From Office"}
                    onChange={(e) =>
                      setFormData({ ...formData, workType: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-md border outline-none cursor-pointer text-sm"
                    style={inputStyle}
                  >
                    <option value="Work From Office">Work From Office</option>
                    <option value="Work From Home">Work From Home</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label style={labelStyle}>Openings</label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="1"
                    value={formData.numberOfOpenings || ""}
                    onChange={(e) => {
                      const val = e.target.value
                        ? Math.max(1, parseInt(e.target.value))
                        : "";
                      setFormData({
                        ...formData,
                        numberOfOpenings: val,
                      });
                    }}
                    className="w-full px-4 py-2 rounded-md border outline-none text-sm"
                    style={inputStyle}
                  />
                </div>
                <div className="space-y-1">
                  <label style={labelStyle}>Skills</label>
                  <input
                    type="text"
                    value={formData.requiredSkills || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        requiredSkills: e.target.value.replace(
                          /[^a-zA-Z\s,]/g,
                          "",
                        ),
                      })
                    }
                    className="w-full px-4 py-2 rounded-md border outline-none text-sm"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="mt-4 space-y-1">
                <label style={labelStyle}>Description</label>
                <textarea
                  rows="5"
                  value={formData.jobDescription || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, jobDescription: e.target.value })
                  }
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
                Company Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label style={labelStyle}>Company Name</label>
                  <input
                    type="text"
                    required
                    value={formData.companyName || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, companyName: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-md border outline-none text-sm"
                    style={inputStyle}
                  />
                </div>
                <div className="space-y-1">
                  <label style={labelStyle}>Email</label>
                  <input
                    type="email"
                    required
                    value={formData.contactEmail || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, contactEmail: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-md border outline-none text-sm"
                    style={inputStyle}
                  />
                </div>
                <div className="space-y-1">
                  <label style={labelStyle}>Mobile</label>
                  <input
                    type="text"
                    value={formData.companyMobile || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        companyMobile: e.target.value
                          .replace(/[^0-9]/g, "")
                          .slice(0, 10),
                      })
                    }
                    className="w-full px-4 py-2 rounded-md border outline-none text-sm"
                    style={inputStyle}
                  />
                </div>
                <div className="space-y-1">
                  <label style={labelStyle}>Website</label>
                  <input
                    type="url"
                    value={formData.companyWebsite || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        companyWebsite: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-md border outline-none text-sm"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="mt-4 space-y-1">
                <label style={labelStyle}>Address</label>
                <LocationAutocomplete
                  multiline
                  rows={3}
                  showIcon
                  mode="address"
                  value={formData.fullAddress || ""}
                  onChange={(val) =>
                    setFormData({ ...formData, fullAddress: val })
                  }
                  placeholder="Enter complete company address..."
                  className="w-full py-3 rounded-md border outline-none resize-none text-sm"
                  inputStyle={inputStyle}
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div
              className="p-6 rounded-lg border shadow-sm"
              style={{
                backgroundColor: colors.sidebar || colors.background,
                borderColor: colors.accent + "20",
              }}
            >
              <h3
                className="text-sm font-bold mb-4"
                style={{ color: colors.text }}
              >
                Job Status
              </h3>
              <div className="flex gap-4 mb-6">
                {["Active", "Disabled"].map((stat) => (
                  <button
                    key={stat}
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, jobStatus: stat })
                    }
                    className="flex-1 py-2 rounded border text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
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

              <h3
                className="text-sm font-bold mb-4"
                style={{ color: colors.text }}
              >
                Pricing Model
              </h3>
              <div className="flex gap-4 mb-4">
                {["free", "paid"].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, priceType: type })
                    }
                    className="flex-1 py-2 rounded border text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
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
                <div className="space-y-1 mb-6">
                  <label style={labelStyle}>Unlock Price (₹)</label>
                  <input
                    type="number"
                    value={formData.price || 0}
                    onChange={(e) => {
                      const val = e.target.value
                        ? Math.max(0, e.target.value)
                        : "";
                      setFormData({ ...formData, price: val });
                    }}
                    className="w-full px-4 py-2 rounded-md border outline-none text-sm font-bold"
                    style={inputStyle}
                  />
                </div>
              )}

              <div className="mb-6 space-y-3">
                <label style={labelStyle}>
                  <span className="inline-flex items-center gap-1.5">
                    <ImageIcon size={14} /> Job Banner Image
                  </span>
                </label>
                <input
                  type="file"
                  ref={bannerInputRef}
                  onChange={handleBannerChange}
                  accept="image/*"
                  className="hidden"
                />
                {bannerPreview ? (
                  <div className="space-y-2.5">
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
                        <Upload size={14} /> Change
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBannerFile(null);
                          setBannerPreview("");
                          setRemoveBanner(true);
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
                    className="w-full py-5 rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:opacity-80 transition-opacity"
                    style={{ borderColor: colors.accent + "30", color: colors.textSecondary }}
                  >
                    <Upload size={20} style={{ color: colors.primary }} />
                    <span className="text-xs font-bold" style={{ color: colors.text }}>
                      Upload Job Banner
                    </span>
                    <span className="text-[11px] opacity-70">
                      Recommended 16:9 image, max 5MB
                    </span>
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full py-3 rounded-md font-bold transition-all shadow-md text-sm uppercase tracking-wider active:scale-[0.98] cursor-pointer mb-3 flex items-center justify-center gap-2 disabled:opacity-70"
                style={{
                  backgroundColor: colors.primary,
                  color: colors.background,
                }}
              >
                {actionLoading ? (
                  <Loader size={18} variant="button" />
                ) : (
                  <>
                    <Save size={18} /> Save Changes
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate("/dashboard/jobs")}
                className="w-full py-3 rounded-md font-bold transition-all border text-xs uppercase tracking-wider opacity-60 hover:opacity-100 cursor-pointer"
                style={{
                  color: colors.text,
                  borderColor: colors.accent + "30",
                }}
              >
                Discard Changes
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="text-center p-20 opacity-40">Job not found</div>
      )}
    </div>
  );
}

export default EditJob;
