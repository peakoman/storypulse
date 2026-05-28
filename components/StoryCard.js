'use client';

import Link from 'next/link';
import { formatFollowers, timeAgo } from '../lib/useStories';

export default function StoryCard({ story, isTracked, onToggleTrack, showFollowButton = true }) {
  const latestUpdate = story.timeline?.find(t => t.type === 'update');
  const lastDate = story.timeline?.[0]?.date;
  const hasUpdate = lastDate && (new Date() - new Date(lastDate)) < 7 * 24 * 60 * 60 * 1000;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <Link href={`/story/${story.id}`} className="block p-4">
        <div className="flex items-start gap-3">
          {/* Emoji icon */}
          <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-xl flex-shrink-0 border border-gray-100">
            {story.emoji}
          </div>

          <div className="flex-1 min-w-0">
            {/* Title + category */}
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2">
                {story.title}
              </h3>
              {hasUpdate && (
                <span className="flex-shrink-0 w-2 h-2 rounded-full bg-blue-500 mt-1" />
              )}
            </div>

            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">
                {story.category}
              </span>
              {lastDate && (
                <span className="text-xs text-gray-400">
                  {timeAgo(lastDate)}
                </span>
              )}
            </div>

            {/* Latest update preview */}
            {latestUpdate && (
              <p className={`text-xs mt-2 leading-relaxed line-clamp-2 rounded-lg px-2.5 py-2 ${
                hasUpdate
                  ? 'text-blue-700 bg-blue-50'
                  : 'text-gray-500 bg-gray-50'
              }`}>
                {hasUpdate && <span className="font-medium">New: </span>}
                {latestUpdate.headline}
              </p>
            )}

            {/* Followers */}
            <div className="flex items-center gap-1 mt-2">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-400">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 00-3-3.87" />
                <path d="M16 3.13a4 4 0 010 7.75" />
              </svg>
              <span className="text-xs text-gray-400">{formatFollowers(story.followers)} following</span>
            </div>
          </div>
        </div>
      </Link>

      {/* Follow button */}
      {showFollowButton && (
        <div className="px-4 pb-4">
          <button
            onClick={(e) => {
              e.preventDefault();
              onToggleTrack(story.id);
            }}
            className={`w-full py-2 rounded-xl text-sm font-semibold transition-all ${
              isTracked
                ? 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-500'
                : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'
            }`}
          >
            {isTracked ? 'Following ✓' : '+ Follow Story'}
          </button>
        </div>
      )}
    </div>
  );
}
