'use client';

import { useState } from 'react';
import StoryCard from '../../components/StoryCard';
import AddStoryModal from '../../components/AddStoryModal';
import { useStories, formatFollowers } from '../../lib/useStories';
import { TRENDING_STORIES, CATEGORIES } from '../../lib/mockData';

export default function DiscoverPage() {
  const { isTracked, toggleTrack, addCustomStory } = useStories();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showModal, setShowModal] = useState(false);

  const filtered = TRENDING_STORIES.filter(story => {
    const matchesSearch = !query || story.title.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || story.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const sortedByFollowers = [...TRENDING_STORIES].sort((a, b) => b.followers - a.followers);
  const topStories = sortedByFollowers.slice(0, 3);

  return (
    <div className="max-w-lg mx-auto px-4 py-4">
      {/* Header */}
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-900">Discover</h1>
        <p className="text-sm text-gray-500 mt-0.5">Find stories to follow</p>
      </div>

      {/* Search bar */}
      <div className="relative mb-4">
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search stories..."
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-900 placeholder:text-gray-400"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {/* Track custom story button */}
      <button
        onClick={() => setShowModal(true)}
        className="w-full flex items-center gap-3 p-4 bg-blue-50 border-2 border-dashed border-blue-200 rounded-xl mb-5 hover:bg-blue-100 hover:border-blue-300 transition-colors"
      >
        <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 text-lg">
          📡
        </div>
        <div className="text-left">
          <p className="text-sm font-semibold text-blue-700">Track a custom story</p>
          <p className="text-xs text-blue-500">Any topic, any language, worldwide coverage</p>
        </div>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="ml-auto text-blue-400 flex-shrink-0">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      {/* Category filters */}
      <div className="flex gap-2 overflow-x-auto pb-1 mb-4 scrollbar-hide">
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              selectedCategory === cat.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-200'
            }`}
          >
            <span>{cat.emoji}</span>
            {cat.label}
          </button>
        ))}
      </div>

      {/* Trending section — only shown when no filter/search */}
      {!query && selectedCategory === 'all' && (
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-base">🔥</span>
            <h2 className="text-sm font-bold text-gray-900">Trending Now</h2>
          </div>
          <div className="flex flex-col gap-2">
            {topStories.map((story, i) => (
              <div key={story.id} className="flex items-center gap-3 bg-white rounded-xl border border-gray-100 p-3 hover:border-blue-100 transition-colors">
                <span className="text-2xl font-black text-gray-100 w-7 text-center flex-shrink-0">
                  {i + 1}
                </span>
                <span className="text-xl flex-shrink-0">{story.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 line-clamp-1">{story.title}</p>
                  <p className="text-xs text-gray-400">{formatFollowers(story.followers)} following</p>
                </div>
                <button
                  onClick={() => toggleTrack(story.id)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    isTracked(story.id)
                      ? 'bg-gray-100 text-gray-500'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {isTracked(story.id) ? '✓' : '+'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All stories grid */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h2 className="text-sm font-bold text-gray-900">
            {query ? `Results for "${query}"` : selectedCategory !== 'all' ? selectedCategory : 'All Stories'}
          </h2>
          <span className="text-xs text-gray-400">({filtered.length})</span>
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-10">
            <p className="text-3xl mb-3">🔍</p>
            <p className="text-sm text-gray-500 mb-4">No stories found for "{query}"</p>
            <button
              onClick={() => {
                setShowModal(true);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              Track this topic →
            </button>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {filtered.map(story => (
            <StoryCard
              key={story.id}
              story={story}
              isTracked={isTracked(story.id)}
              onToggleTrack={toggleTrack}
            />
          ))}
        </div>
      </div>

      <AddStoryModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onAdd={(storyData) => addCustomStory(storyData)}
      />
    </div>
  );
}
