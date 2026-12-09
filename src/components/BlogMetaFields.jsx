import React, { useState } from "react";
import { Link2, RefreshCw, Hash, X, Plus } from "lucide-react";
import { slugifyText } from "../utils/slugify";

/**
 * Shared Slug and Tags inputs for AddWebsiteBlog and EditWebsiteBlog.
 */
export default function BlogMetaFields({
  title,
  slug,
  onSlugChange,
  tags = [],
  onTagsChange,
  colors,
  labelStyle,
}) {
  const [tagDraft, setTagDraft] = useState("");

  const commitTags = (raw) => {
    const parts = String(raw || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    const existingKeys = new Set(tags.map((t) => t.toLowerCase()));
    const next = [...tags];
    for (const part of parts) {
      if (!existingKeys.has(part.toLowerCase())) {
        existingKeys.add(part.toLowerCase());
        next.push(part);
      }
    }
    onTagsChange(next);
    setTagDraft("");
  };

  const handleTagKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commitTags(tagDraft);
    } else if (e.key === "Backspace" && !tagDraft && tags.length > 0) {
      onTagsChange(tags.slice(0, -1));
    }
  };

  const removeTag = (index) => {
    onTagsChange(tags.filter((_, i) => i !== index));
  };

  const previewSlug = slug ? slugifyText(slug) : slugifyText(title);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
      {/* Slug Input */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <label style={labelStyle}>Blog Slug (URL)</label>
          <button
            type="button"
            onClick={() => onSlugChange(slugifyText(title), true)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold mb-2 cursor-pointer hover:underline"
            style={{ color: colors.primary }}
            title="Regenerate slug from title"
          >
            <RefreshCw size={11} /> Generate from title
          </button>
        </div>
        <div className="relative">
          <Link2
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: colors.textSecondary }}
          />
          <input
            type="text"
            value={slug}
            onChange={(e) =>
              onSlugChange(
                e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9\s-]/g, "")
                  .replace(/\s+/g, "-"),
                false
              )
            }
            onBlur={() => {
              if (slug) onSlugChange(slugifyText(slug), false);
            }}
            placeholder="e.g. full-stack-web-roadmap-2026"
            className="w-full pl-9 pr-4 py-2 rounded-md border outline-none transition-all text-sm"
            style={{
              backgroundColor: colors.background,
              borderColor: colors.accent + "30",
              color: colors.text,
            }}
          />
        </div>
        <p className="text-[11px] truncate" style={{ color: colors.textSecondary }}>
          URL Preview:{" "}
          <span className="font-mono font-semibold" style={{ color: colors.primary }}>
            /blog/{previewSlug || "your-blog-slug"}
          </span>
        </p>
      </div>

      {/* Tags Input */}
      <div className="space-y-1">
        <label style={labelStyle}>Blog Tags</label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Hash
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: colors.textSecondary }}
            />
            <input
              type="text"
              value={tagDraft}
              onChange={(e) => setTagDraft(e.target.value)}
              onKeyDown={handleTagKeyDown}
              onBlur={() => {
                if (tagDraft.trim()) commitTags(tagDraft);
              }}
              placeholder="Type tag & press Enter (e.g. React, MERN)"
              className="w-full pl-9 pr-4 py-2 rounded-md border outline-none transition-all text-sm"
              style={{
                backgroundColor: colors.background,
                borderColor: colors.accent + "30",
                color: colors.text,
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => commitTags(tagDraft)}
            className="px-3 py-2 rounded-md text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0 transition-all hover:opacity-90"
            style={{
              backgroundColor: colors.primary,
              color: colors.background,
            }}
          >
            <Plus size={14} /> Add
          </button>
        </div>

        {tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 pt-1.5">
            {tags.map((tag, index) => (
              <span
                key={`${tag}-${index}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border"
                style={{
                  backgroundColor: colors.primary + "12",
                  color: colors.primary,
                  borderColor: colors.primary + "25",
                }}
              >
                <span>#{tag}</span>
                <button
                  type="button"
                  onClick={() => removeTag(index)}
                  className="hover:opacity-70 cursor-pointer"
                  aria-label={`Remove ${tag}`}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-[11px]" style={{ color: colors.textSecondary }}>
            Separate multiple tags with Enter or comma (e.g. React, Node.js, Placement).
          </p>
        )}
      </div>
    </div>
  );
}
