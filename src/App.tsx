import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AccessibilityProvider } from './hooks/useAccessibility';
import { ProgressProvider } from './hooks/useProgress';
import { AuthProvider } from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import RouteAccessibilityManager from './components/RouteAccessibilityManager';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import StudentLayout from './layouts/StudentLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import LandingPage from './pages/LandingPage';
import FeaturesPage from './pages/FeaturesPage';
import AccessibilityPage from './pages/AccessibilityPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';
import PublicMarketplacePage from './pages/PublicMarketplacePage';

// Student Pages
import DashboardPage from './pages/student/DashboardPage';
import LearnPage from './pages/student/LearnPage';
import LessonPage from './pages/student/LessonPage';
import QuizPage from './pages/student/QuizPage';
import ProgressPage from './pages/student/ProgressPage';
import SettingsPage from './pages/student/SettingsPage';
import ArtAbilityPage from './pages/student/ArtAbilityPage';
import GamesPage from './pages/student/GamesPage';
import OpportunitiesPage from './pages/student/OpportunitiesPage';
import AiTutorPage from './pages/student/AiTutorPage';
import SpeechTherapyPage from './pages/student/SpeechTherapyPage';
import KindredCirclePage from './pages/student/KindredCirclePage';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminStudentsPage from './pages/admin/AdminStudentsPage';
import AdminStudentDetailPage from './pages/admin/AdminStudentDetailPage';
import AdminCoursesPage from './pages/admin/AdminCoursesPage';
import AdminArtSubmissionsPage from './pages/admin/AdminArtSubmissionsPage';
import AdminSchemesPage from './pages/admin/AdminSchemesPage';
import AdminPeerCirclePage from './pages/admin/AdminPeerCirclePage';

export default function App() {
  return (
    <AuthProvider>
      <AccessibilityProvider>
        <ProgressProvider>
          <BrowserRouter>
            <RouteAccessibilityManager />
            <Routes>
              {/* Public Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/features" element={<FeaturesPage />} />
                <Route path="/accessibility" element={<AccessibilityPage />} />
                <Route path="/marketplace" element={<PublicMarketplacePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </Route>

              {/* Student Routes — Protected for Student role */}
              <Route
                path="/student"
                element={
                  <ProtectedRoute role="student">
                    <StudentLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="learn" element={<LearnPage />} />
                <Route path="ai-tutor" element={<AiTutorPage />} />
                <Route path="ai-tutor/:lessonId" element={<AiTutorPage />} />
                <Route path="speech-therapy" element={<SpeechTherapyPage />} />
                <Route path="kindred-circle" element={<KindredCirclePage />} />
                <Route path="lesson/:id" element={<LessonPage />} />
                <Route path="quiz/:id" element={<QuizPage />} />
                <Route path="progress" element={<ProgressPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="art" element={<ArtAbilityPage />} />
                <Route path="games" element={<GamesPage />} />
                <Route path="opportunities" element={<OpportunitiesPage />} />
                <Route path="modules" element={<OpportunitiesPage />} />
              </Route>

              {/* Admin Routes — Protected for Admin role */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute role="admin">
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboardPage />} />
                <Route path="students" element={<AdminStudentsPage />} />
                <Route path="students/:id" element={<AdminStudentDetailPage />} />
                <Route path="courses" element={<AdminCoursesPage />} />
                <Route path="schemes" element={<AdminSchemesPage />} />
                <Route path="peer-circle" element={<AdminPeerCirclePage />} />
                <Route path="art-submissions" element={<AdminArtSubmissionsPage />} />
              </Route>

              {/* 404 Catch-All */}
              <Route element={<PublicLayout />}>
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ProgressProvider>
      </AccessibilityProvider>
    </AuthProvider>
  );
}
