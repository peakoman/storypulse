'use client';

import { useState } from 'react';
import Link from 'next/link';
import StoryCard from '../components/StoryCard';
import AddStoryModal from '../components/AddStoryModal';
import { useStories } from '../lib/useStories';
import { TRENDING_STORIES } from '../lib/mockData';

export default function FeedPage() {
  const { trackedIds, trackedStories, isTracked, toggleTrack, addCustomStory, hydrated } = useStories();
  const [showModal, setShowModal] = useState(false);

  const handleAdd = (storyData) => {
    addCustomStory(storyData);
  };

  if (!hydrated) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 rounded-full border-2 border-blue-200 border-t-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">📡</span>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">StoryPulse</h1>
          </div>
          <p className="text-sm text-gray-500 mt-0.5">
            {trackedStories.length === 0
              ? 'Follow stories to build your feed'
              : `${trackedStories.length} ${trackedStories.length === 1 ? 'story' : 'stories'} tracked`}
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-full text-sm font-semibold hover:bg-blue-700 active:scale-95 transition-all shadow-sm"
        >
          <span className="text-base leading-none">+</span>
          Track Story
        </button>
      </div>

      {/* Empty state */}
      {trackedStories.length === 0 && (
        <div className="text-center py-12 px-4">
          <div className="text-5xl mb-4">🔍</div>
          <h2 className="text-lg font-bold text-gray-800 mb-2">Your feed is empty</h2>
          <p className="text-gray-500 text-sm mb-6">
            Start following stories you care about. They will update automatically as news develops.
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => setShowModal(true)}
              className="py-3 px-6 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors"
            >
              + Track Your First Story
            </button>
            <Link
              href="/discover"
              className="py-3 px-6 bg-white text-gray-700 rounded-xl font-semibold text-sm border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              Browse Trending Stories
            </Link>
          </div>

          {/* Suggest popular stories */}
          <div className="mt-8 text-left">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Popular right now</p>
            <div className="flex flex-col gap-2">
              {TRENDING_STORIES.slice(0, 3).map(story => (
                <button
                  key={story.id}
                  onClick={() => toggleTrack(story.id)}
                  className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-all text-left"
                >
                  <span className="text-xl">{story.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 line-clamp-1">{story.title}</p>
                    <p className="text-xs text-gray-400">{story.followers.toLocaleString()} following</p>
                  </div>
                  <span className="text-xs text-blue-600 font-semibold flex-shrink-0">+ Follow</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tracked stories feed */}
      {trackedStories.length > 0 && (
        <div className="flex flex-col gap-3">
          {trackedStories.map(story => (
            <StoryCard
              key={story.id}
              story={story}
              isTracked={isTracked(story.id)}
              onToggleTrack={toggleTrack}
            />
          ))}

          {/* Discover more CTA */}
          <Link
            href="/discover"
            className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors text-sm font-medium"
          >
            <span>+</span> Discover more stories
          </Link>
        </div>
      )}

      <AddStoryModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onAdd={handleAdd}
      />
    </div>
  );
}
