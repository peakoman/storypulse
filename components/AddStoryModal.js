'use client';

import { useState } from 'react';

const EMOJI_OPTIONS = ['📰', '⚖️', '🌍', '💻', '📈', '⚽', '🎬', '🏛️', '🔬', '🎵', '🏥', '🚀'];
const CATEGORY_OPTIONS = ['World News', 'Technology', 'Finance', 'Sports', 'Politics', 'Entertainment', 'Science', 'Health'];

export default function AddStoryModal({ isOpen, onClose, onAdd }) {
  const [title, setTitle] = useState('');
  const [keywords, setKeywords] = useState('');
  const [category, setCategory] = useState('World News');
  const [emoji, setEmoji] = useState('📰');
  const [step, setStep] = useState(1); // 1: details, 2: confirm
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim() || !keywords.trim()) return;
    setLoading(true);

    const newStory = {
      title: title.trim(),
      keywords: keywords.trim(),
      category,
      emoji,
    };

    await new Promise(r => setTimeout(r, 800)); // Simulate processing
    onAdd(newStory);
    setLoading(false);
    onClose();
    // Reset
    setTitle('');
    setKeywords('');
    setCategory('World News');
    setEmoji('📰');
    setStep(1);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full md:max-w-md bg-white rounded-t-3xl md:rounded-2xl shadow-2xl p-6 pb-8 md:pb-6">
        {/* Handle */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-gray-200 md:hidden" />

        <div className="flex items-center justify-between mb-5 mt-2">
          <h2 className="text-lg font-bold text-gray-900">Track a New Story</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          {/* Emoji picker */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">Icon</label>
            <div className="flex flex-wrap gap-2">
              {EMOJI_OPTIONS.map(e => (
                <button
                  key={e}
                  onClick={() => setEmoji(e)}
                  className={`w-9 h-9 rounded-xl text-lg transition-all ${
                    emoji === e
                      ? 'bg-blue-100 ring-2 ring-blue-400 scale-110'
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Story Title</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Jeeno Thitikul — 2026 LPGA Season"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-900 placeholder:text-gray-400"
            />
          </div>

          {/* Keywords */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Search Keywords</label>
            <input
              type="text"
              value={keywords}
              onChange={e => setKeywords(e.target.value)}
              placeholder="e.g. Jeeno Thitikul LPGA golf"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-900 placeholder:text-gray-400"
            />
            <p className="text-xs text-gray-400 mt-1.5">
              These keywords will be searched across 100+ news sources worldwide
            </p>
          </div>

          {/* Category */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Category</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_OPTIONS.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    category === cat
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={!title.trim() || !keywords.trim() || loading}
            className="w-full py-3.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Fetching news...
              </>
            ) : (
              '📡 Start Tracking'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
