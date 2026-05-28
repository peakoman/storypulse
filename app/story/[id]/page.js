'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useStories, formatDate, formatFollowers, timeAgo } from '../../../lib/useStories';
import { TRENDING_STORIES } from '../../../lib/mockData';

function TimelineItem({ item, isLast }) {
  const isUpdate = item.type === 'update';
  const isGap = item.type === 'gap';

  return (
    <div className="flex gap-3">
      {/* Line + dot */}
      <div className="flex flex-col items-center flex-shrink-0" style={{ width: 20 }}>
        <div className={`w-3 h-3 rounded-full flex-shrink-0 mt-1 ${
          isUpdate ? 'bg-blue-500 ring-2 ring-blue-100' : 'bg-gray-200'
        }`} />
        {!isLast && <div className="w-0.5 flex-1 bg-gray-100 mt-1" />}
      </div>

      {/* Content */}
      <div className={`flex-1 pb-5 ${isLast ? '' : ''}`}>
        <p className={`text-xs font-semibold uppercase tracking-wide mb-1 ${
          isUpdate ? 'text-blue-500' : 'text-gray-300'
        }`}>
          {formatDate(item.date)}
        </p>

        {isUpdate && (
          <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
            <p className="text-sm text-gray-800 font-medium leading-snug">{item.headline}</p>
            {item.source && (
              <div className="flex items-center gap-1.5 mt-2">
                <div className="w-3 h-3 rounded bg-gray-100 flex items-center justify-center">
                  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
                  </svg>
                </div>
                {item.url && item.url !== '#' ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-500 hover:underline truncate"
                  >
                    {item.source}
                  </a>
                ) : (
                  <span className="text-xs text-gray-400">{item.source}</span>
                )}
              </div>
            )}
          </div>
        )}

        {isGap && (
          <p className="text-xs text-gray-300 italic py-1">{item.headline}</p>
        )}
      </div>
    </div>
  );
}

export default function StoryPage() {
  const { id } = useParams();
  const router = useRouter();
  const { isTracked, toggleTrack, fetchStoryNews, hydrated } = useStories();
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchStatus, setFetchStatus] = useState(''); // 'live' | 'cached' | 'mock'

  const story = TRENDING_STORIES.find(s => s.id === id);

  useEffect(() => {
    if (!story || !hydrated) return;

    async function loadTimeline() {
      setLoading(true);
      try {
        const result = await fetchStoryNews(story);
        setTimeline(result);
        // Determine if we got real GDELT data
        const hasGdelt = result.some(item => item.id?.startsWith('gdelt-'));
        setFetchStatus(hasGdelt ? 'live' : 'mock');
      } catch {
        setTimeline(story.timeline || []);
        setFetchStatus('mock');
      } finally {
        setLoading(false);
      }
    }

    loadTimeline();
  }, [story, hydrated]);

  if (!story) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12 text-center">
        <div className="text-4xl mb-4">🔍</div>
        <h2 className="text-lg font-bold text-gray-800 mb-2">Story not found</h2>
        <p className="text-gray-500 text-sm mb-4">This story may have been removed or the link is incorrect.</p>
        <Link href="/" className="text-blue-600 text-sm font-medium hover:underline">← Back to Feed</Link>
      </div>
    );
  }

  const tracked = isTracked(story.id);

  return (
    <div className="max-w-lg mx-auto px-4 py-4">
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-gray-500 hover:text-gray-800 text-sm mb-4 transition-colors"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back
      </button>

      {/* Story header */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-2xl border border-gray-100 flex-shrink-0">
            {story.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-bold text-gray-900 leading-snug">{story.title}</h1>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                {story.category}
              </span>
              <span className="text-xs text-gray-400">
                {formatFollowers(story.followers)} following
              </span>
              {fetchStatus === 'live' && (
                <span className="flex items-center gap-1 text-xs text-green-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block animate-pulse" />
                  Live news
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={() => toggleTrack(story.id)}
          className={`mt-4 w-full py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-95 ${
            tracked
              ? 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-500'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {tracked ? '✓ Following — tap to unfollow' : '+ Follow this Story'}
        </button>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-gray-900">Timeline</h2>
          {loading && (
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <div className="w-3 h-3 rounded-full border-2 border-gray-200 border-t-blue-500 animate-spin" />
              Fetching latest news...
            </div>
          )}
          {!loading && fetchStatus === 'live' && (
            <span className="text-xs text-gray-400">Updated just now</span>
          )}
        </div>

        {loading && timeline.length === 0 && (
          <div className="space-y-4 py-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="flex flex-col items-center" style={{ width: 20 }}>
                  <div className="w-3 h-3 rounded-full bg-gray-100 mt-1" />
                  <div className="w-0.5 flex-1 bg-gray-50 mt-1 min-h-12" />
                </div>
                <div className="flex-1 pb-5">
                  <div className="h-3 w-20 bg-gray-100 rounded mb-2" />
                  <div className="bg-gray-50 rounded-xl p-3">
                    <div className="h-3 w-full bg-gray-100 rounded mb-2" />
                    <div className="h-3 w-2/3 bg-gray-100 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && timeline.length === 0 && (
          <div className="text-center py-8">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-sm text-gray-500">No news found yet for this story.</p>
            <p className="text-xs text-gray-400 mt-1">Try adjusting the keywords when you add custom stories.</p>
          </div>
        )}

        {timeline.length > 0 && (
          <div>
            {timeline.map((item, i) => (
              <TimelineItem
                key={item.id || i}
                item={item}
                isLast={i === timeline.length - 1}
              />
            ))}
          </div>
        )}
      </div>

      {/* Keywords info */}
      <div className="mt-3 px-1">
        <p className="text-xs text-gray-400">
          Tracking keywords: <span className="font-medium text-gray-500">{story.keywords}</span>
        </p>
      </div>
    </div>
  );
}
