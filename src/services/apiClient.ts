const API_BASE_URL = 'http://localhost:8080/api';

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Extract token & user context from localStorage if available
  const token = localStorage.getItem('bl_token');
  const userStr = localStorage.getItem('bl_user');
  let userId = '';
  let userRole = '';
  try {
    if (userStr) {
      const u = JSON.parse(userStr);
      if (u.id) userId = String(u.id);
      if (u.role) userRole = u.role;
    }
  } catch {}

  const isFormData = options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(userId ? { 'X-User-Id': userId } : {}),
    ...(userRole ? { 'X-User-Role': userRole } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export const api = {
  // Auth
  login: (credentials: { email: string; password: string }) =>
    request<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  register: (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    age?: number;
    highestEducation?: string;
    disabilityCategory?: string;
    govtId?: string;
    institution?: string;
    role?: string;
    certificateBase64?: string;
    certificateMimeType?: string;
  }) =>
    request<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  verifyCertificate: (data: {
    name: string;
    disabilityCategory: string;
    govtId?: string;
    certificateBase64: string;
    certificateMimeType: string;
  }) =>
    request<{
      verified: boolean;
      status: string;
      extractedGovtId: string;
      confidence: number;
      reason: string;
    }>('/auth/verify-certificate', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getCurrentUser: () => request<any>('/auth/me'),

  // Courses & Lessons
  getCourses: (params?: { subject?: string; level?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.subject && params.subject !== 'all') query.set('subject', params.subject);
    if (params?.level && params.level !== 'all') query.set('level', params.level);
    if (params?.search) query.set('search', params.search);
    const queryString = query.toString();
    return request<any[]>(`/courses${queryString ? `?${queryString}` : ''}`);
  },

  getCourseById: (id: string) => request<any>(`/courses/${id}`),

  getLessonsByCourse: (courseId: string) =>
    request<any[]>(`/courses/${courseId}/lessons`),

  getLessonById: (id: string) => request<any>(`/lessons/${id}`),

  // Quizzes
  getQuizById: (id: string) => request<any>(`/quizzes/${id}`),

  submitQuiz: (id: string, answers: Record<string, string>) =>
    request<any>(`/quizzes/${id}/attempt`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    }),

  // Progress & Analytics
  getProgressSummary: () => request<any>('/progress/summary'),

  markLessonComplete: (lessonId: string) =>
    request<any>(`/progress/lesson/${lessonId}/complete`, {
      method: 'POST',
    }),

  updateLessonSection: (lessonId: string, sectionIndex: number) =>
    request<any>(`/progress/lesson/${lessonId}/section/${sectionIndex}`, {
      method: 'POST',
    }),

  // Accessibility Settings
  getSettings: () => request<any>('/settings'),

  updateSettings: (settings: any) =>
    request<any>('/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),

  resetSettings: () =>
    request<any>('/settings/reset', {
      method: 'POST',
    }),

  // Recommendations & Adaptive Learning
  getRecommendations: () => request<any[]>('/recommendations'),

  getAdaptiveProfile: () => request<any>('/recommendations/adaptive'),

  dismissRecommendation: (id: string) =>
    request<any>(`/recommendations/dismiss/${id}`, {
      method: 'POST',
    }),

  // Admin endpoints
  adminGetAllUsers: () => request<any[]>('/admin/users'),

  adminVerifyUser: (userId: number, status: string = 'VERIFIED') =>
    request<any>(`/admin/users/${userId}/verify`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    }),

  adminGetStats: () => request<any>('/admin/stats'),

  adminGetStudentProgress: (userId: number) =>
    request<any[]>(`/admin/users/${userId}/progress`),

  adminGetStudentQuizAttempts: (userId: number) =>
    request<any[]>(`/admin/users/${userId}/quiz-attempts`),

  // ArtAbility Creator & Marketplace endpoints
  submitArtwork: (data: {
    title: string;
    description: string;
    category: string;
    imageUrls: string;
    materialsUsed?: string;
    dimensions?: string;
    suggestedPrice: number;
  }) =>
    request<any>('/art/submissions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getMyArtSubmissions: () => request<any[]>('/art/submissions/my'),

  getArtSubmissionById: (id: number) => request<any>(`/art/submissions/${id}`),

  updateArtSubmission: (
    id: number,
    data: {
      title: string;
      description: string;
      category: string;
      imageUrls: string;
      materialsUsed?: string;
      dimensions?: string;
      suggestedPrice: number;
    }
  ) =>
    request<any>(`/art/submissions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteArtSubmission: (id: number) =>
    request<any>(`/art/submissions/${id}`, {
      method: 'DELETE',
    }),

  uploadArtImage: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request<{ url: string; filename: string; size: number }>('/art/upload-image', {
      method: 'POST',
      body: formData,
    });
  },

  getMarketplaceListings: (params?: { category?: string; search?: string; includeSold?: boolean }) => {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'ALL') query.set('category', params.category);
    if (params?.search) query.set('search', params.search);
    if (params?.includeSold) query.set('includeSold', 'true');
    const qs = query.toString();
    return request<any[]>(`/art/marketplace${qs ? `?${qs}` : ''}`);
  },

  adminGetArtSubmissions: (status?: string) => {
    const query = new URLSearchParams();
    if (status && status !== 'ALL') query.set('status', status);
    const qs = query.toString();
    return request<any[]>(`/admin/art-submissions${qs ? `?${qs}` : ''}`);
  },

  adminGetArtStats: () => request<any>('/admin/art-submissions/stats'),

  adminReviewArtSubmission: (
    id: number,
    data: {
      action: string;
      approvedPrice?: number;
      adminFeedback?: string;
    }
  ) =>
    request<any>(`/admin/art-submissions/${id}/review`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // AI & Gemini status
  getAiStatus: () => request<{ provider: string; model: string; configured: boolean; status: string; maskedApiKey: string }>('/ai/status'),
  verifyAiConnection: () => request<{ provider: string; model: string; configured: boolean; status: string; latencyMs?: number; sampleResponse?: string; message: string }>('/ai/verify', { method: 'POST' }),

  // AI Tutor
  tutorChat: (data: {
    userMessage: string;
    conversationHistory: { role: string; content: string }[];
    learningMode: string;
    lessonTitle?: string;
    lessonContent?: string;
    actionType?: string;
  }) =>
    request<{
      aiMessage: string;
      isQuiz: boolean;
      quizQuestions?: Array<{
        question: string;
        options: string[];
        correctOptionIndex: number;
        explanation: string;
      }>;
    }>('/ai/tutor/chat', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Kindred Peer Circle (MySQL-backed)
  getPeerPosts: () => request<any[]>('/peer-posts'),
  createPeerPost: (post: any) =>
    request<any>('/peer-posts', {
      method: 'POST',
      body: JSON.stringify(post),
    }),
  replyToPeerPost: (postId: string, reply: any) =>
    request<any>(`/peer-posts/${postId}/reply`, {
      method: 'POST',
      body: JSON.stringify(reply),
    }),
  reactToPeerPost: (postId: string, reaction: string, remove = false) =>
    request<any>(`/peer-posts/${postId}/react`, {
      method: 'POST',
      body: JSON.stringify({ reaction, remove }),
    }),
  deletePeerPost: (postId: string) =>
    request<any>(`/peer-posts/${postId}`, {
      method: 'DELETE',
    }),

  // Government Schemes (MySQL-backed)
  getSchemes: () => request<any[]>('/schemes'),
  createScheme: (scheme: any) =>
    request<any>('/schemes', {
      method: 'POST',
      body: JSON.stringify(scheme),
    }),
  deleteScheme: (schemeId: string) =>
    request<any>(`/schemes/${schemeId}`, {
      method: 'DELETE',
    }),

  // Admin Course Creation / Deletion (MySQL-backed)
  adminCreateCourse: (course: {
    id?: string;
    title: string;
    subject: string;
    level: string;
    estimatedMinutes: number;
    description: string;
  }) =>
    request<any>('/admin/courses', {
      method: 'POST',
      body: JSON.stringify(course),
    }),
  adminDeleteCourse: (courseId: string) =>
    request<any>(`/admin/courses/${courseId}`, {
      method: 'DELETE',
    }),

  // Beyond Life 3D Simulator Progress (MySQL-backed)
  getBeyondLifeProgress: () =>
    request<{
      userId: number;
      supermarketDone: boolean;
      roadDone: boolean;
      busDone: boolean;
      bankDone: boolean;
      healthcareDone: boolean;
      rewardClaimed: boolean;
      visitedZones: string[];
    }>('/beyond-life/progress'),
  saveBeyondLifeProgress: (progress: {
    supermarketDone?: boolean;
    roadDone?: boolean;
    busDone?: boolean;
    bankDone?: boolean;
    healthcareDone?: boolean;
    rewardClaimed?: boolean;
    visitedZones?: string[];
  }) =>
    request<any>('/beyond-life/progress', {
      method: 'PUT',
      body: JSON.stringify(progress),
    }),

  // Progress Report Emails (SMTP + Preview fallback)
  adminEmailStudentReport: (userId: number, payload: { toEmail: string; note?: string }) =>
    request<{
      sent: boolean;
      mode: string;
      recipient: string;
      subject: string;
      studentName: string;
      plainText: string;
      htmlPreview: string;
      smtpConfigured: boolean;
      message: string;
    }>(`/admin/users/${userId}/email-report`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  emailMyProgressReport: (payload: { toEmail: string; note?: string }) =>
    request<{
      sent: boolean;
      mode: string;
      recipient: string;
      subject: string;
      studentName: string;
      plainText: string;
      htmlPreview: string;
      smtpConfigured: boolean;
      message: string;
    }>('/progress/email-report', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
