import type { Opportunity } from '../pages/student/OpportunitiesPage';

export interface CustomCourse {
  id: string;
  title: string;
  subject: string;
  level: string;
  estimatedMinutes: number;
  description: string;
  isCustom?: boolean;
}

export interface SharedPeerReply {
  id: string;
  author: string;
  badge: string;
  text: string;
  time: string;
}

export interface SharedPeerPost {
  id: string;
  author: string;
  avatar: string;
  badge: string;
  topic: 'stress' | 'overwhelmed' | 'wins' | 'daily';
  text: string;
  time: string;
  reactions: { hug: number; hear: number; cheer: number; proud: number };
  myReactions: string[];
  replies: SharedPeerReply[];
}

const COURSES_KEY = 'bl_custom_courses';
const SCHEMES_KEY = 'bl_custom_schemes';
const PEER_POSTS_KEY = 'bl_kindred_posts';

export const DEFAULT_PEER_POSTS: SharedPeerPost[] = [
  {
    id: 'p-1',
    author: 'Ananya S.',
    avatar: '🌻',
    badge: 'LuminaSign Peer',
    topic: 'wins',
    text: 'I finally finished all 3 missions in the Pizza Division Lab without rushing! Last week I felt so stuck, so taking small breaks really helped.',
    time: '12 mins ago',
    reactions: { hug: 6, hear: 3, cheer: 9, proud: 11 },
    myReactions: [],
    replies: [
      {
        id: 'r-1',
        author: 'Rohan M.',
        badge: 'NeuroBloom Peer',
        text: 'That is awesome!! Small breaks are a superpower — super proud of you! 🌟',
        time: '8 mins ago',
      },
    ],
  },
  {
    id: 'p-2',
    author: 'Gentle Owl (Anonymous)',
    avatar: '🦉',
    badge: 'Kindred Member',
    topic: 'overwhelmed',
    text: 'Today felt really noisy and my brain battery hit zero halfway through studying. Anyone else have days where even starting feels heavy?',
    time: '28 mins ago',
    reactions: { hug: 14, hear: 12, cheer: 7, proud: 4 },
    myReactions: [],
    replies: [
      {
        id: 'r-2',
        author: 'Meera K.',
        badge: 'EchoVerse Peer',
        text: 'Yes, 100%! On those days I just do one 2-minute breathing break and count showing up as a win. Sending a big hug 🫂',
        time: '19 mins ago',
      },
    ],
  },
  {
    id: 'p-3',
    author: 'Kabir D.',
    avatar: '🎧',
    badge: 'EchoVerse Peer',
    topic: 'stress',
    text: 'Getting a little nervous before my science quiz tomorrow. Trying to remind myself that one score does not define me.',
    time: '1 hr ago',
    reactions: { hug: 8, hear: 5, cheer: 10, proud: 6 },
    myReactions: [],
    replies: [],
  },
];

// ---- Custom Courses ----
export function getCustomCourses(): CustomCourse[] {
  try {
    const raw = localStorage.getItem(COURSES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addCustomCourse(course: Omit<CustomCourse, 'id' | 'isCustom'>): CustomCourse {
  const existing = getCustomCourses();
  const created: CustomCourse = {
    ...course,
    id: `custom-${Date.now()}`,
    isCustom: true,
  };
  localStorage.setItem(COURSES_KEY, JSON.stringify([created, ...existing]));
  return created;
}

export function deleteCustomCourse(id: string): void {
  const next = getCustomCourses().filter((c) => c.id !== id);
  localStorage.setItem(COURSES_KEY, JSON.stringify(next));
}

// ---- Custom Government Schemes ----
export function getCustomSchemes(): Opportunity[] {
  try {
    const raw = localStorage.getItem(SCHEMES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addCustomScheme(scheme: Opportunity): Opportunity {
  const existing = getCustomSchemes();
  localStorage.setItem(SCHEMES_KEY, JSON.stringify([scheme, ...existing]));
  return scheme;
}

export function deleteCustomScheme(id: string): void {
  const next = getCustomSchemes().filter((s) => s.id !== id);
  localStorage.setItem(SCHEMES_KEY, JSON.stringify(next));
}

// ---- Shared Peer Circle Posts ----
export function getSharedPeerPosts(): SharedPeerPost[] {
  try {
    const raw = localStorage.getItem(PEER_POSTS_KEY);
    if (!raw) return DEFAULT_PEER_POSTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PEER_POSTS;
  } catch {
    return DEFAULT_PEER_POSTS;
  }
}

export function saveSharedPeerPosts(posts: SharedPeerPost[]): void {
  try {
    localStorage.setItem(PEER_POSTS_KEY, JSON.stringify(posts));
  } catch {
    // ignore storage quota errors
  }
}

// ---- RFC-4180 CSV Exporter (Excel-friendly with UTF-8 BOM) ----
export function downloadCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
): void {
  const escapeCell = (val: string | number | boolean | null | undefined) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];

  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
