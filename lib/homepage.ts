import { localClock } from "./event-time";
import { type Settings, type Story } from "./publication";

// This published guide predates the optional Sanity homepage end-date field.
const legacyEndDates: Record<string, string> = {
  "atg-gwinnett-thanksgiving-holiday-hacks-2026": "2026-11-26",
};

export function homepageStories(stories: Story[], settings: Settings, now = Date.now()) {
  const today = localClock(now).slice(0, 10);
  const seen = new Set<string>();
  const slots: Story[] = [];
  const eligible = (story?: Story) => {
    if (!story?.slug) return false;
    const end = story.homepageThrough ?? legacyEndDates[story._id];
    return !end || end >= today;
  };
  const lead = eligible(settings.featuredPost) ? settings.featuredPost : stories.find(eligible);
  if (lead) seen.add(lead.slug);
  for (const story of [...(settings.sidebarPosts || []), ...stories]) {
    if (eligible(story) && !seen.has(story.slug)) {
      slots.push(story);
      seen.add(story.slug);
      if (slots.length === 3) break;
    }
  }
  return { lead, sidebar: slots };
}

const sentences = new Intl.Segmenter("en", { granularity: "sentence" });
export function firstSentence(excerpt?: string) {
  if (!excerpt) return "";
  return sentences.segment(excerpt)[Symbol.iterator]().next().value?.segment.trim() || excerpt;
}
