import { lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { ToastProvider } from "./components/common/Toast";
import { AdminLayout } from "./components/layout/AdminLayout";
import { PublicLayout } from "./components/layout/PublicLayout";
import { ScrollToTop } from "./components/layout/ScrollToTop";
import { StudentDashboardLayout } from "./components/layout/StudentDashboardLayout";
import { AuthProvider } from "./context/AuthContext";
import { ForgotPasswordPage } from "./pages/auth/ForgotPasswordPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { ResetPasswordPage } from "./pages/auth/ResetPasswordPage";
import { AboutPage } from "./pages/public/AboutPage";
import { HomePage } from "./pages/public/HomePage";
import { LeaderboardPage } from "./pages/public/LeaderboardPage";
import { NotFoundPage } from "./pages/public/NotFoundPage";
import { ProjectDetailPage } from "./pages/public/ProjectDetailPage";
import { ProjectsPage } from "./pages/public/ProjectsPage";
import { StudentPortfolioPage } from "./pages/public/StudentPortfolioPage";
import { StudentsPage } from "./pages/public/StudentsPage";

/*
 * Workspace screens are split into their own chunks so the public site and its
 * homepage stay small. The layout shells provide the Suspense boundary.
 */
const AdminFeaturedPage = lazy(() =>
  import("./pages/admin/AdminFeaturedPage").then((module) => ({
    default: module.AdminFeaturedPage,
  })),
);
const AdminInvitationsPage = lazy(() =>
  import("./pages/admin/AdminInvitationsPage").then((module) => ({
    default: module.AdminInvitationsPage,
  })),
);
const AdminOverviewPage = lazy(() =>
  import("./pages/admin/AdminOverviewPage").then((module) => ({
    default: module.AdminOverviewPage,
  })),
);
const AdminProjectsPage = lazy(() =>
  import("./pages/admin/AdminProjectsPage").then((module) => ({
    default: module.AdminProjectsPage,
  })),
);
const AdminReportsPage = lazy(() =>
  import("./pages/admin/AdminReportsPage").then((module) => ({
    default: module.AdminReportsPage,
  })),
);
const AdminStudentsPage = lazy(() =>
  import("./pages/admin/AdminStudentsPage").then((module) => ({
    default: module.AdminStudentsPage,
  })),
);

const StudentAchievementsPage = lazy(() =>
  import("./pages/student/StudentAchievementsPage").then((module) => ({
    default: module.StudentAchievementsPage,
  })),
);
const StudentEditorPage = lazy(() =>
  import("./pages/student/StudentEditorPage").then((module) => ({
    default: module.StudentEditorPage,
  })),
);
const StudentExperiencePage = lazy(() =>
  import("./pages/student/StudentExperiencePage").then((module) => ({
    default: module.StudentExperiencePage,
  })),
);
const StudentOverviewPage = lazy(() =>
  import("./pages/student/StudentOverviewPage").then((module) => ({
    default: module.StudentOverviewPage,
  })),
);
const StudentProfilePage = lazy(() =>
  import("./pages/student/StudentProfilePage").then((module) => ({
    default: module.StudentProfilePage,
  })),
);
const StudentProjectsPage = lazy(() =>
  import("./pages/student/StudentProjectsPage").then((module) => ({
    default: module.StudentProjectsPage,
  })),
);
const StudentSettingsPage = lazy(() =>
  import("./pages/student/StudentSettingsPage").then((module) => ({
    default: module.StudentSettingsPage,
  })),
);
const StudentSkillsPage = lazy(() =>
  import("./pages/student/StudentSkillsPage").then((module) => ({
    default: module.StudentSkillsPage,
  })),
);
const StudentVisibilityPage = lazy(() =>
  import("./pages/student/StudentVisibilityPage").then((module) => ({
    default: module.StudentVisibilityPage,
  })),
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <ScrollToTop />
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<HomePage />} />
              <Route path="/students" element={<StudentsPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            <Route path="/u/:username" element={<StudentPortfolioPage />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute role="student">
                  <StudentDashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<StudentOverviewPage />} />
              <Route path="profile" element={<StudentProfilePage />} />
              <Route path="projects" element={<StudentProjectsPage />} />
              <Route path="skills" element={<StudentSkillsPage />} />
              <Route path="experience" element={<StudentExperiencePage />} />
              <Route path="achievements" element={<StudentAchievementsPage />} />
              <Route path="editor" element={<StudentEditorPage />} />
              <Route path="visibility" element={<StudentVisibilityPage />} />
              <Route path="settings" element={<StudentSettingsPage />} />
            </Route>

            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminOverviewPage />} />
              <Route path="students" element={<AdminStudentsPage />} />
              <Route path="invitations" element={<AdminInvitationsPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
              <Route path="featured" element={<AdminFeaturedPage />} />
              <Route path="projects" element={<AdminProjectsPage />} />
            </Route>
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
