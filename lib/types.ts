export type ChannelSlug = 'jeda-logika' | 'kala-itu';

export interface StoryboardItem {
  timecode: string;
  segment: string;
  visual: string;
  text_overlay?: string;
}

export interface VideoItem {
  id: string;
  channel_slug: ChannelSlug;
  publish_date: string;
  status: 'draft' | 'tts_ready' | 'rendered' | 'published';
  topic: string;
  hook: string;
  voiceover_script: string;
  storyboard: StoryboardItem[];
  subtitle_guide: string;
  accuracy_notes: string;
  main_title: string;
  alt_title: string;
  description: string;
  hashtags: string;
}