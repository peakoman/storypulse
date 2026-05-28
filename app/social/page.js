'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useStories, formatFollowers } from '../../lib/useStories';
import { TRENDING_STORIES, MOCK_FRIENDS } from '../../lib/mockData';

function FriendCard({ friend }) {
  const friendStories = TRENDING_STORIES.filter(s => friend.tracking.includes(s.id));

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
      {/* Friend header */}
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
          style={{ background: friend.color }}
        >
          {friend.avatar}
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">{friend.name}</p>
          <p className="text-xs text-gray-400">{friend.username}</p>
        </div>
        <button className="ml-auto text-xs text-blue-600 font-medium border border-blue-200 px-3 py-1 rounded-full hover:bg-blue-50 transition-colors">
          Follow
        </button>
      </div>

      {/* Friend's stories */}
      <div className="flex flex-col gap-1.5">
        {friendStories.slice(0, 3).map(story => (
          <Link
            key={story.id}
            href={`/story/${story.id}`}
            className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <span className="text-base">{story.emoji}</span>
            <span className="text-xs text-gray-700 line-clamp-1 flex-1">{story.title}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-300 flex-shrink-0">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </Link>
        ))}
        {friend.tracking.length > 3 && (
          <p className="text-xs text-gray-400 pl-2 mt-1">+{friend.tracking.length - 3} more stories</p>
        )}
      </div>
    </div>
  );
}

function TrendingStoryRow({ story, rank }) {
  return (
    <Link href={`/story/${story.id}`} className="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 -mx-1 px-1 rounded-xl transition-colors">
      <span className="text-2xl font-black text-gray-100 w-7 text-right flex-shrink-0">{rank}</span>
      <span className="text-xl flex-shrink-0">{story.emoji}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 line-clamp-1">{story.title}</p>
        <p className="text-xs text-gray-400">{formatFollowers(story.followers)} following worldwide</p>
      </div>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-300 flex-shrink-0">
        <polyline points="9 18 15 12 9 6" />
      </svg>
    </Link>
  );
}

export default function SocialPage() {
  const [activeTab, setActiveTab] = useState('trending');
  const sortedByFollowers = [...TRENDING_STORIES].sort((a, b) => b.followers - a.followers);

  return (
    <div className="max-w-lg mx-auto px-4 py-4">
      {/* Header */}
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-900">Social</h1>
        <p className="text-sm text-gray-500 mt-0.5">See what the world is tracking</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-5">
        {['trending', 'friends'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
              activeTab === tab
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'trending' ? '🔥 Trending' : '👥 Friends'}
          </button>
        ))}
      </div>

      {/* Trending tab */}
      {activeTab === 'trending' && (
        <div>
          {/* Global trending stats */}
          <div className="grid grid-cols-3 gap-3 mb-5">
            <div className="bg-white rounded-xl border border-gray-100 p-3 text-center">
              <p className="text-lg font-bold text-gray-900">
                {(TRENDING_STORIES.reduce((sum, s) => sum + s.followers, 0) / 1000).toFixed(0)}K
              </p>
              <p className="text-xs text-gray-400 mt-0.5">Total following</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-3 text-center">
              <p className="text-lg font-bold text-gray-900">{TRENDING_STORIES.length}</p>
              <p className="text-xs text-gray-400 mt-0.5">Active stories</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-3 text-center">
              <p className="text-lg font-bold text-gray-900">100+</p>
              <p className="text-xs text-gray-400 mt-0.5">Countries covered</p>
            </div>
          </div>

          {/* Trending list */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-2 mb-4">
            <div className="flex items-center gap-2 py-3 border-b border-gray-50">
              <span>🌍</span>
              <span className="text-sm font-bold text-gray-900">Global Top Stories</span>
            </div>
            {sortedByFollowers.map((story, i) => (
              <TrendingStoryRow key={story.id} story={story} rank={i + 1} />
            ))}
          </div>

          {/* Categories breakdown */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <h3 className="text-sm font-bold text-gray-900 mb-3">Trending by Category</h3>
            {['Sports', 'Technology', 'Finance', 'World News', 'Politics'].map(cat => {
              const catStories = TRENDING_STORIES.filter(s => s.category === cat);
              const topInCat = catStories.sort((a, b) => b.followers - a.followers)[0];
              if (!topInCat) return null;
              return (
                <Link
                  key={cat}
                  href={`/story/${topInCat.id}`}
                  className="flex items-center gap-3 py-2.5 border-b border-gray-50 last:border-0 hover:bg-gray-50 -mx-1 px-1 rounded-xl transition-colors"
                >
                  <span className="text-lg">{topInCat.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-400 uppercase">{cat}</p>
                    <p className="text-sm text-gray-700 line-clamp-1">{topInCat.title}</p>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">{formatFollowers(topInCat.followers)}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Friends tab */}
      {activeTab === 'friends' && (
        <div>
          {/* Invite banner */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-4 mb-5 text-white">
            <p className="text-sm font-bold">Invite friends to StoryPulse</p>
            <p className="text-xs text-blue-100 mt-1 mb-3">See what stories the people you know are following</p>
            <button className="bg-white text-blue-600 text-xs font-semibold px-4 py-2 rounded-xl hover:bg-blue-50 transition-colors">
              Share link 🔗
            </button>
          </div>

          {/* Friends list */}
          <div className="flex flex-col gap-3">
            {MOCK_FRIENDS.map(friend => (
              <FriendCard key={friend.id} friend={friend} />
            ))}
          </div>

          {/* Find friends by username */}
          <div className="mt-4 bg-white rounded-2xl border border-gray-100 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Find by username</h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="@username"
                className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-900 placeholder:text-gray-400"
              />
              <button className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
                Find
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
