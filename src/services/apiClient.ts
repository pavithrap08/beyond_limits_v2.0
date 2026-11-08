const API_BASE_URL = 'http://localhost:8080/api';

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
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

  register: (data: { name: string; email: string; password: string; role?: string }) =>
    request<any>('/auth/register', {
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

  adminGetStats: () => request<any>('/admin/stats'),

  adminGetStudentProgress: (userId: number) =>
    request<any[]>(`/admin/users/${userId}/progress`),

  adminGetStudentQuizAttempts: (userId: number) =>
    request<any[]>(`/admin/users/${userId}/quiz-attempts`),
};
