import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './components/MainLayout';
import DashboardLayout from './components/DashboardLayout';
import HomePage from './pages/HomePage';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ProfilePage from './pages/ProfilePage';
import OverviewPage from './pages/dashboard/OverviewPage';
import UsersPage from './pages/dashboard/UsersPage';
import CategoriesPage from './pages/dashboard/CategoriesPage';
import CoursesPage from './pages/dashboard/CoursesPage';
import ModulesPage from './pages/dashboard/ModulesPage';
import LessonsPage from './pages/dashboard/LessonsPage';
import ProtectedRoute from './routes/ProtectedRoute';
import PublicOnlyRoute from './routes/PublicOnlyRoute';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public & Standalone Routes with Top Navbar + Footer */}
          <Route
            path="/"
            element={
              <MainLayout>
                <HomePage />
              </MainLayout>
            }
          />
          <Route
            path="/signin"
            element={
              <MainLayout>
                <PublicOnlyRoute>
                  <SignInPage />
                </PublicOnlyRoute>
              </MainLayout>
            }
          />
          <Route
            path="/signup"
            element={
              <MainLayout>
                <PublicOnlyRoute>
                  <SignUpPage />
                </PublicOnlyRoute>
              </MainLayout>
            }
          />
          <Route
            path="/verify-email"
            element={
              <MainLayout>
                <VerifyEmailPage />
              </MainLayout>
            }
          />
          <Route
            path="/profile"
            element={
              <MainLayout>
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              </MainLayout>
            }
          />

          {/* Professional Dashboard Routes with Left Sidebar */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<OverviewPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="courses" element={<CoursesPage />} />
            <Route path="modules" element={<ModulesPage />} />
            <Route path="lessons" element={<LessonsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
