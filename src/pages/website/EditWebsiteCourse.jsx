import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Upload, X } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import {
  getCourseById,
  updateCourse as apiUpdateCourse,
} from "../../apis/course";
import { getCourseCategories } from "../../apis/courseCategory";
import { getInstructors } from "../../apis/instructor";
import { toast } from "react-toastify";
import ModernSelect from "../../components/ModernSelect";

function EditWebsiteCourse() {
  const { colors } = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  const imageInputRef = useRef(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    image: "",
    courseType: "Beginner",
    title: "",
    technology: "",
    progress: "",
    instructor: "",
    instructorImage: "",
    status: "Active",
    badge: "normal",
  });
  const [imageFile, setImageFile] = useState(null);
  const [instructorImageFile, setInstructorImageFile] = useState(null);

  const [categories, setCategories] = useState([]);
  const [instructors, setInstructors] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [courseRes, catRes, instRes] = await Promise.all([
          getCourseById(id),
          getCourseCategories(),
          getInstructors(),
        ]);

        if (catRes.success) setCategories(catRes.data);
        if (instRes.success) setInstructors(instRes.data);

        if (courseRes.success && courseRes.data) {
          const course = courseRes.data;
          setFormData({
            ...course,
            image: course.thumbnail?.url || course.thumbnail?.localUrl || course.image || "",
            instructorImage:
              course.instructor?.profilePicture?.url ||
              course.instructor?.profilePicture?.localUrl ||
              course.instructorImage ||
              "",
            category: course.category?._id || course.category || "",
            instructor: course.instructor?._id || course.instructor || "",
          });
        } else {
          toast.error("Course not found");
          navigate("/dashboard/website/courses");
        }
      } catch (error) {
        toast.error("Failed to fetch course details");
        navigate("/dashboard/website/courses");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, navigate]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Image size should be under 2MB");
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInstructorImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1 * 1024 * 1024) {
        toast.error("Instructor image size should be under 1MB");
        return;
      }
      setInstructorImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, instructorImage: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.category || !formData.instructor) {
      toast.warning("Please fill in all required fields (Title, Category, Instructor)");
      return;
    }

    const data = new FormData();
    data.append("title", formData.title);
    data.append("technology", formData.technology || "");
    data.append("category", formData.category);
    data.append("courseType", formData.courseType);
    data.append("progress", formData.progress);
    data.append("instructor", formData.instructor);
    data.append("status", formData.status);
    data.append("badge", formData.badge);

    // Only append files if they were newly selected
    if (imageFile) {
      data.append("image", imageFile);
    }
    if (instructorImageFile) {
      data.append("instructorImage", instructorImageFile);
    }

    try {
      const res = await apiUpdateCourse(id, data);
      if (res.success) {
        toast.success("Course updated successfully!");
        navigate("/dashboard/website/courses");
      }
    } catch (err) {
      console.error("Update error:", err);
      toast.error(err.response?.data?.message || err.message || "Failed to update course");
    }
  };

  const labelStyle = {
    color: colors.textSecondary,
    fontSize: "12px",
    fontWeight: "600",
    marginBottom: "8px",
    display: "block",
  };

  if (loading) return <div className="p-10 text-center">Loading...</div>;

  return (
    <div className="w-full mx-auto pb-20 pt-4 px-4 h-full overflow-auto">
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
          Edit Website Course
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
        {/* Basic Information */}
        <div
          className="p-6 rounded-lg border shadow-sm"
          style={{
            backgroundColor: colors.sidebar || colors.background,
            borderColor: colors.accent + "20",
          }}
        >
          <h2
            className="text-lg font-bold mb-6"
            style={{ color: colors.primary }}
          >
            Course Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-1">
                <label style={labelStyle}>Course Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="Enter course title"
                  className="w-full px-4 py-2 rounded-md border outline-none transition-all text-sm"
                  style={{
                    backgroundColor: colors.background,
                    borderColor: colors.accent + "30",
                    color: colors.text,
                  }}
                />
              </div>

              <div className="space-y-1">
                <label style={labelStyle}>Category *</label>
                <ModernSelect
                  options={categories.map(c => ({ value: c._id, label: c.name }))}
                  value={formData.category}
                  onChange={(value) => setFormData({ ...formData, category: value })}
                  placeholder="Select Category"
                />
              </div>

              <div className="space-y-1">
                <label style={labelStyle}>Technology Stack (Ex: React, Node.js)</label>
                <input
                  type="text"
                  value={formData.technology || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, technology: e.target.value })
                  }
                  placeholder="Ex: React, Node.js"
                  className="w-full px-4 py-2 rounded-md border outline-none text-sm"
                  style={{
                    backgroundColor: colors.background,
                    borderColor: colors.accent + "30",
                    color: colors.text,
                  }}
                />
              </div>

              <div className="space-y-1">
                <label style={labelStyle}>Course Type</label>
                <ModernSelect
                  options={[
                    { value: "Beginner", label: "Beginner" },
                    { value: "Intermediate", label: "Intermediate" },
                    { value: "Advance", label: "Advance" },
                  ]}
                  value={formData.courseType}
                  onChange={(value) =>
                    setFormData({ ...formData, courseType: value })
                  }
                  placeholder="Select Course Type"
                />
              </div>

              <div className="space-y-1">
                <label style={labelStyle}>Progress (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.progress ?? ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      progress: e.target.value !== "" ? parseInt(e.target.value) : "",
                    })
                  }
                  placeholder="0-100"
                  className="w-full px-4 py-2 rounded-md border outline-none text-sm"
                  style={{
                    backgroundColor: colors.background,
                    borderColor: colors.accent + "30",
                    color: colors.text,
                  }}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label style={labelStyle}>Instructor Name *</label>
                <ModernSelect
                  options={instructors.map(inst => ({ value: inst._id, label: inst.fullName }))}
                  value={formData.instructor}
                  onChange={(value) => setFormData({ ...formData, instructor: value })}
                  placeholder="Select Instructor"
                />
              </div>

              <div className="space-y-1">
                <label style={labelStyle}>Badge</label>
                <ModernSelect
                  options={[
                    { value: "normal", label: "Normal" },
                    { value: "popular", label: "Popular" },
                    { value: "trending", label: "Trending" },
                    { value: "top", label: "Top" },
                  ]}
                  value={formData.badge}
                  onChange={(value) =>
                    setFormData({ ...formData, badge: value })
                  }
                  placeholder="Select Badge"
                />
              </div>

              <div className="space-y-1">
                <label style={labelStyle}>Status</label>
                <ModernSelect
                  options={[
                    { value: "Active", label: "Active" },
                    { value: "Disabled", label: "Disabled" },
                  ]}
                  value={formData.status || "Active"}
                  onChange={(value) =>
                    setFormData({ ...formData, status: value })
                  }
                  placeholder="Select Status"
                />
              </div>

              <div className="space-y-1">
                <label style={labelStyle}>Instructor Image</label>
                <div className="flex items-center gap-4">
                  <img
                    src={formData.instructorImage || "https://placehold.co/64x64?text=User"}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "https://placehold.co/64x64?text=User";
                    }}
                    alt="Instructor"
                    className="w-16 h-16 rounded-full object-cover border"
                    style={{ borderColor: colors.accent + "30" }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById("instructorImageInput").click()
                    }
                    className="px-4 py-2 rounded-lg border text-sm font-semibold transition-all cursor-pointer"
                    style={{
                      backgroundColor: colors.background,
                      borderColor: colors.accent + "30",
                      color: colors.text,
                    }}
                  >
                    Change Image
                  </button>
                  <input
                    id="instructorImageInput"
                    type="file"
                    accept="image/*"
                    onChange={handleInstructorImageChange}
                    className="hidden"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Course Image */}
        <div
          className="p-6 rounded-lg border shadow-sm"
          style={{
            backgroundColor: colors.sidebar || colors.background,
            borderColor: colors.accent + "20",
          }}
        >
          <h2
            className="text-lg font-bold mb-6"
            style={{ color: colors.primary }}
          >
            Course Image
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div>
              <img
                src={formData.image || "https://placehold.co/300x200?text=No+Thumbnail"}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "https://placehold.co/300x200?text=No+Thumbnail";
                }}
                alt="Course"
                className="w-full h-48 object-cover rounded-lg border"
                style={{ borderColor: colors.accent + "30" }}
              />
            </div>
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => imageInputRef.current.click()}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg border-2 border-dashed transition-all cursor-pointer"
                style={{
                  borderColor: colors.accent + "40",
                  backgroundColor: colors.background,
                  color: colors.text,
                }}
              >
                <Upload size={20} />
                Upload New Image
              </button>
              <input
                type="file"
                ref={imageInputRef}
                onChange={handleImageChange}
                accept="image/*"
                className="hidden"
              />
              <p className="text-xs" style={{ color: colors.textSecondary }}>
                Recommended: 300x200px, Max size: 2MB
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <button
            type="submit"
            className="flex-1 flex items-center justify-center gap-2 py-4 rounded font-black text-xs uppercase tracking-widest shadow-lg active:scale-95 transition-all cursor-pointer"
            style={{
              backgroundColor: colors.primary,
              color: colors.background,
            }}
          >
            <Save size={18} />
            Update Course
          </button>
          <button
            type="button"
            onClick={() => navigate("/dashboard/website/courses")}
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

export default EditWebsiteCourse;
