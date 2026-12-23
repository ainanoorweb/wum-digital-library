export interface L10n {
  en: string;
  ur: string;
}
export type Campus = 'katchery' | 'mattital';
export type Lang = 'en' | 'ur';
export type Role = 'student' | 'faculty' | 'librarian';

export interface Subject {
  id: string;
  name: L10n;
  color: string;
  ddc: string;
  keywords: string[];
}
export interface Copies {
  total: number;
  available: number;
}
export interface Book {
  id: string;
  title: string;
  titleLatin?: string;
  author: string;
  authorLatin?: string;
  language: 'en' | 'ur' | 'skr';
  subject: string;
  year: number;
  publisher: string;
  edition: number;
  pages: number;
  isbn: string;
  callNumber: string;
  format: 'print' | 'ebook';
  textId: string | null;
  copies: Record<Campus, Copies>;
  description: L10n;
  keywords: string[];
  rating: number;
  addedDaysAgo: number;
  sample: boolean;
}
export interface Thesis {
  id: string;
  title: string;
  author: string;
  supervisor: string;
  subject: string;
  degree: string;
  year: number;
  language: string;
  fullText: boolean;
  abstract: string;
  keywords: string[];
}
export interface ResearchItem {
  id: string;
  type: 'paper' | 'alumna';
  subject: string;
  title: string;
  author: string;
  year: number;
  note: L10n;
}
export interface Resource {
  id: string;
  name: string;
  url: string;
  category: string;
  subjects: string[];
  description: L10n;
  access: 'campus' | 'open';
}
export interface LibraryEvent {
  id: string;
  type: string;
  inDays: number;
  time: string;
  campus: Campus;
  title: L10n;
  description: L10n;
  seats: number;
}
export interface NewsItem {
  id: string;
  daysAgo: number;
  title: L10n;
  body: L10n;
}
export interface StaffMember {
  id: string;
  role: L10n;
  duties: L10n;
  campus: Campus;
}
export interface HeritageItem {
  id: string;
  type: 'manuscript' | 'poetry' | 'folk' | 'photo';
  title: L10n;
  date: string;
  description: L10n;
  seed: number;
}
export interface PastPaper {
  id: string;
  dept: string;
  course: string;
  code: string;
  semester: number;
  year: number;
  exam: 'mid' | 'final';
  pages: number;
}
export interface WishItem {
  id: string;
  subject: string;
  title: string;
  author: string;
  price: number;
  wantedBy: number;
  status: 'open' | 'pledged';
}
export interface Faq {
  id: string;
  q: L10n;
  a: L10n;
  keywords: string;
}
