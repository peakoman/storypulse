'use client';

import { useState, useEffect, useCallback } from 'react';
import { TRENDING_STORIES } from './mockData';

const STORAGE_KEY = 'storypulse_tracked';
const STORIES_CACHE_KEY = 'storypulse_stories_cache';
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

// Parse GDELT date format: "20260528T120000Z"
function parseGDELTDate(dateStr) {
  if (!dateStr) return new Date().toISOString().split('T')[0];
  const year = dateStr.slice(0, 4);
  const month = dateStr.slice(4, 6);
  const day = dateStr.slice(6, 8);
  return `${year}-${month}-${day}`;
}

// Transform GDELT articles into timeline entries
function articlesToTimeline(articles) {
  if (!articles || !Array.isArray(articles)) return [];
  return articles.slice(0, 15).map((article, i) => ({
    id: `gdelt-${i}-${Date.now()}`,
    date: parseGDELTDate(article.seendate),
    type: 'update',
    headline: article.title || 'No title available',
    source: article.domain || 'Unknown source',
    url: article.url || '#',
    image: article.socialimage || null,
    language: article.language || 'English',
  }));
}

// Inject gap entries between timeline items
function injectGaps(timeline) {
  if (timeline.length < 2) return timeline;
  const sorted = [...timeline].sort((a, b) => new Date(b.date) - new Date(a.date));
  const result = [];
  for (let i = 0; i < sorted.length; i++) {
    result.push(sorted[i]);
    if (i < sorted.length - 1) {
      const current = new Date(sorted[i].date);
      const next = new Date(sorted[i + 1].date);
      const diffDays = (current - next) / (1000 * 60 * 60 * 24);
      if (diffDays > 21) {
        result.push({
          id: `gap-${i}`,
          date: new Date(next.getTime() + (current - next) / 2).toISOString().split('T')[0],
          type: 'gap',
          headline: `No major coverage for ${Math.round(diffDays)} days`,
          source: null,
          url: null,
        });
      }
    }
  }
  return result;
}

export function useStories() {
  const [trackedIds, setTrackedIds] = useState([]);
  const [storiesCache, setStoriesCache] = useState({});
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setTrackedIds(JSON.parse(stored));
      const cache = localStorage.getItem(STORIES_CACHE_KEY);
      if (cache) setStoriesCache(JSON.parse(cache));
    } catch (e) {
      console.error('Failed to load from localStorage', e);
    }
    setHydrated(true);
  }, []);

  // Save tracked IDs to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trackedIds));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }, [trackedIds, hydrated]);

  // Save stories cache to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORIES_CACHE_KEY, JSON.stringify(storiesCache));
    } catch (e) {
      console.error('Failed to save cache to localStorage', e);
    }
  }, [storiesCache, hydrated]);

  const isTracked = useCallback((storyId) => {
    return trackedIds.includes(storyId);
  }, [trackedIds]);

  const toggleTrack = useCallback((storyId) => {
    setTrackedIds(prev => {
      if (prev.includes(storyId)) {
        return prev.filter(id => id !== storyId);
      }
      return [...prev, storyId];
    });
  }, []);

  // Fetch fresh news from GDELT for a story
  const fetchStoryNews = useCallback(async (story) => {
    const cacheEntry = storiesCache[story.id];
    if (cacheEntry && Date.now() - cacheEntry.fetchedAt < CACHE_TTL) {
      return cacheEntry.timeline;
    }

    try {
      const res = await fetch(
        `/api/news?query=${encodeURIComponent(story.keywords)}&timespan=6month&maxrecords=15`
      );
      if (!res.ok) throw new Error('GDELT API error');
      const data = await res.json();
      const articles = data.articles || [];
      const gdeltTimeline = articlesToTimeline(articles);

      // Merge with mock timeline (deduplicate by date+source)
      const merged = [...gdeltTimeline];
      story.timeline.forEach(item => {
        const exists = merged.some(
          m => m.date === item.date && m.source === item.source
        );
        if (!exists) merged.push(item);
      });

      const finalTimeline = injectGaps(merged);

      setStoriesCache(prev => ({
        ...prev,
        [story.id]: { timeline: finalTimeline, fetchedAt: Date.now() },
      }));

      return finalTimeline;
    } catch (err) {
      console.warn('GDELT fetch failed, using mock data:', err.message);
      return injectGaps(story.timeline);
    }
  }, [storiesCache]);

  // Get story by ID (from trending + any user-added)
  const getStory = useCallback((id) => {
    return TRENDING_STORIES.find(s => s.id === id) || null;
  }, []);

  // Get all tracked stories
  const trackedStories = TRENDING_STORIES.filter(s => trackedIds.includes(s.id));

  // Add a custom user story
  const addCustomStory = useCallback((story) => {
    const newStory = {
      ...story,
      id: `custom-${Date.now()}`,
      followers: 1,
      createdAt: new Date().toISOString().split('T')[0],
      timeline: [],
    };
    // Note: In production this would be saved to a database
    // For MVP we rely on the GDELT fetch
    setTrackedIds(prev => [...prev, newStory.id]);
    // Store custom story in cache so it persists
    setStoriesCache(prev => ({
      ...prev,
      [`custom_meta_${newStory.id}`]: newStory,
    }));
    return newStory;
  }, []);

  return {
    trackedIds,
    trackedStories,
    isTracked,
    toggleTrack,
    fetchStoryNews,
    getStory,
    addCustomStory,
    loading,
    hydrated,
  };
}

// Format follower count: 2412 → "2.4K"
export function formatFollowers(n) {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return n.toString();
}

// Format date: "2026-05-28" → "May 28, 2026"
export function formatDate(dateStr) {
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

// Get relative time: "2 hours ago", "3 days ago"
export function timeAgo(dateStr) {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
}
