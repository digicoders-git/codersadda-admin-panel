import React from "react";
import { Editor } from "@tinymce/tinymce-react";
import { toast } from "react-toastify";
import { uploadBlogInlineImage } from "../apis/blog";

// Bundle TinyMCE core, theme, icons, model, and plugins locally (no Cloud API key required)
import "tinymce/tinymce";
import "tinymce/models/dom/model";
import "tinymce/themes/silver";
import "tinymce/icons/default";

import "tinymce/plugins/advlist";
import "tinymce/plugins/autolink";
import "tinymce/plugins/lists";
import "tinymce/plugins/link";
import "tinymce/plugins/image";
import "tinymce/plugins/charmap";
import "tinymce/plugins/preview";
import "tinymce/plugins/anchor";
import "tinymce/plugins/searchreplace";
import "tinymce/plugins/visualblocks";
import "tinymce/plugins/code";
import "tinymce/plugins/codesample";
import "tinymce/plugins/fullscreen";
import "tinymce/plugins/insertdatetime";
import "tinymce/plugins/media";
import "tinymce/plugins/table";
import "tinymce/plugins/wordcount";

import "tinymce/skins/ui/oxide/skin.min.css";
import contentUiCss from "tinymce/skins/ui/oxide/content.min.css?inline";
import contentCss from "tinymce/skins/content/default/content.min.css?inline";

/**
 * Self-hosted TinyMCE rich-text editor shared across Website Blog & Service forms.
 */
export default function RichTextEditor({ value, onChange, placeholder, colors }) {
  const handleImagePicker = (callback, _value, meta) => {
    if (meta.filetype !== "image") return;
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const res = await uploadBlogInlineImage(file);
        const imageUrl = res?.location || res?.url;
        if (imageUrl) {
          callback(imageUrl, { alt: file.name });
        } else {
          toast.error("Failed to upload image");
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to upload image");
      }
    };
    input.click();
  };

  const handleTinyImageUpload = async (blobInfo) => {
    const file = new File([blobInfo.blob()], blobInfo.filename(), {
      type: blobInfo.blob().type || "image/png",
    });
    const res = await uploadBlogInlineImage(file);
    const imageUrl = res?.location || res?.url;
    if (!imageUrl) {
      throw new Error("Image upload failed");
    }
    return imageUrl;
  };

  return (
    <div
      className="w-full rounded-md overflow-hidden border"
      style={{ borderColor: (colors?.accent || "#004bfe") + "30" }}
    >
      <Editor
        licenseKey="gpl"
        value={value || ""}
        onEditorChange={(content) => onChange(content)}
        init={{
          skin: false,
          content_css: false,
          branding: false,
          promotion: false,
          width: "100%",
          height: 380,
          menubar: "file edit view insert format tools table",
          placeholder: placeholder || "Write article content here...",
          plugins:
            "advlist autolink lists link image charmap preview anchor searchreplace visualblocks code codesample fullscreen insertdatetime media table wordcount",
          toolbar:
            "undo redo | blocks fontfamily fontsize | bold italic underline strikethrough | forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image media table codesample | removeformat code fullscreen",
          toolbar_mode: "wrap",
          image_title: true,
          automatic_uploads: true,
          images_upload_handler: handleTinyImageUpload,
          file_picker_types: "image",
          file_picker_callback: handleImagePicker,
          content_style: [
            contentUiCss,
            contentCss,
            "body { font-family: 'Roboto', system-ui, -apple-system, sans-serif; font-size: 14px; line-height: 1.6; color: #0f172a; background-color: #ffffff; padding: 12px 16px; }",
            "p { margin: 0 0 6px 0; }",
            "p:last-child { margin-bottom: 0; }",
            "h1, h2, h3, h4 { margin: 12px 0 6px 0; }",
            "ul, ol { margin: 4px 0 8px 0; padding-left: 20px; }",
            "img { max-width: 100%; height: auto; border-radius: 6px; }",
            "pre { background: #0f172a; color: #f8fafc; padding: 12px; border-radius: 6px; overflow-x: auto; }",
          ].join("\n"),
        }}
      />
    </div>
  );
}
