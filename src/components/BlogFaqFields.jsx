import React from "react";
import { Plus, Trash2, HelpCircle } from "lucide-react";

/**
 * Shared Dynamic FAQ builder used in AddWebsiteBlog and EditWebsiteBlog.
 */
export default function BlogFaqFields({ faqs = [], onFaqsChange, colors, labelStyle }) {
  const handleAddFaq = () => {
    onFaqsChange([...faqs, { question: "", answer: "" }]);
  };

  const handleUpdateFaq = (index, field, val) => {
    const updated = faqs.map((item, idx) =>
      idx === index ? { ...item, [field]: val } : item
    );
    onFaqsChange(updated);
  };

  const handleRemoveFaq = (index) => {
    onFaqsChange(faqs.filter((_, idx) => idx !== index));
  };

  return (
    <div
      className="p-6 rounded-lg border shadow-sm space-y-4"
      style={{
        backgroundColor: colors.sidebar || colors.background,
        borderColor: colors.accent + "20",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <HelpCircle size={18} style={{ color: colors.primary }} />
          <div>
            <h2 className="text-lg font-bold" style={{ color: colors.primary }}>
              Frequently Asked Questions (FAQs)
            </h2>
            <p className="text-xs" style={{ color: colors.textSecondary }}>
              Add dynamic Q&amp;A items that appear at the bottom of this blog post
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleAddFaq}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-bold cursor-pointer transition-all hover:opacity-90"
          style={{
            backgroundColor: colors.primary,
            color: colors.background,
          }}
        >
          <Plus size={14} /> Add FAQ
        </button>
      </div>

      {faqs.length === 0 ? (
        <div
          className="p-5 rounded-md border border-dashed text-center text-xs"
          style={{
            borderColor: colors.accent + "30",
            color: colors.textSecondary,
            backgroundColor: colors.background,
          }}
        >
          No FAQs added yet. Click <strong>&ldquo;Add FAQ&rdquo;</strong> to add questions and answers for this blog.
        </div>
      ) : (
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="p-4 rounded-md border space-y-3"
              style={{
                backgroundColor: colors.background,
                borderColor: colors.accent + "25",
              }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: colors.primary }}
                >
                  FAQ #{index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveFaq(index)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                >
                  <Trash2 size={14} /> Remove
                </button>
              </div>

              <div>
                <label style={labelStyle}>Question *</label>
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) =>
                    handleUpdateFaq(index, "question", e.target.value)
                  }
                  placeholder={`e.g. Q ${index + 1}. How long does it take to build real projects?`}
                  className="w-full px-3.5 py-2 rounded-md border outline-none text-sm"
                  style={{
                    backgroundColor: colors.sidebar || colors.background,
                    borderColor: colors.accent + "30",
                    color: colors.text,
                  }}
                />
              </div>

              <div>
                <label style={labelStyle}>Answer *</label>
                <textarea
                  rows={3}
                  value={faq.answer}
                  onChange={(e) =>
                    handleUpdateFaq(index, "answer", e.target.value)
                  }
                  placeholder="Write a clear, helpful answer..."
                  className="w-full px-3.5 py-2 rounded-md border outline-none text-sm resize-y"
                  style={{
                    backgroundColor: colors.sidebar || colors.background,
                    borderColor: colors.accent + "30",
                    color: colors.text,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
