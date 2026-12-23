export type CampZoneId =
  | 'overview'
  | 'stage'
  | 'board'
  | 'gate'
  | 'stands'
  | 'market'
  | 'roads';

export type CampLifecycleState = 'upcoming' | 'live' | 'post-event';

export interface CampMinister {
  id: string;
  name: string;
  role: string;
  bio: string;
  isHost?: boolean;
  initials: string;
  accent: string;
  imageUrl?: string;
}

export interface CampSession {
  id: string;
  title: string;
  timeLabel: string;
  startIso: string;
  endIso: string;
  description: string;
  tag: 'Prayer' | 'Morning' | 'Evening' | 'Grand Finale';
}

export interface CampScheduleDay {
  id: string;
  shortDay: string;
  dateNumber: string;
  fullDateLabel: string;
  headline: string;
  summary: string;
  sessions: CampSession[];
}

export interface CampPillar {
  letter: string;
  title: string;
  subtitle: string;
  description: string;
  scripture: string;
}

export interface CampMediaItem {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  youtubeId?: string;
  thumbnailUrl: string;
}

export interface CampGalleryItem {
  id: string;
  label: string;
  caption: string;
  imageUrl: string;
}

export interface CampTrack {
  id: string;
  title: string;
  artist: string;
  audioUrl?: string;
  externalUrl?: string;
  moodFreqs: number[];
}

export interface WpcRegistrationPayload {
  fullName: string;
  email: string;
  phone: string;
  attendanceMode: 'in-person' | 'online';
  daysAttending: string[];
  location: string;
  prayerRequest?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

export interface WpcRegistrationResult {
  success: boolean;
  passCode: string;
  fullName: string;
  email: string;
  attendanceMode: 'in-person' | 'online';
  daysAttending: string[];
  syncedToBackend: boolean;
  message: string;
}
