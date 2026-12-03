/**
 * Resolves media URLs (images, videos, thumbnails) to full accessible URLs
 * based on VITE_API_BASE_URL in .env.
 */
export const getMediaUrl = (url) => {
  if (!url) return "";
  if (typeof url === "object") {
    url = url.url || url.localUrl || "";
  }
  if (typeof url !== "string") return "";

  const trimmed = url.trim();
  if (!trimmed) return "";

  // Preserve browser-local previews and data URIs
  if (trimmed.startsWith("blob:") || trimmed.startsWith("data:")) {
    return trimmed;
  }

  const baseUrl = (
    import.meta.env.VITE_API_BASE_URL || "http://localhost:3900"
  ).replace(/\/+$/, "");

  // Route any /uploads/ path through the active backend URL from .env
  if (trimmed.includes("/uploads/")) {
    const relativePath = trimmed.substring(trimmed.indexOf("/uploads/"));
    return `${baseUrl}${relativePath}`;
  }

  // Already a full external URL (e.g., Cloudinary, YouTube, Unsplash)
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  // Relative path (e.g. courses/thumbnails/...)
  return trimmed.startsWith("/") ? `${baseUrl}${trimmed}` : `${baseUrl}/${trimmed}`;
};

export default getMediaUrl;
