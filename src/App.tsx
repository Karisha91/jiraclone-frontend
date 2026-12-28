import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ProtectedRoute from "./components/ProtectedRoute";
import ProjectsPage from "./pages/ProjectsPage";
import IssuesPage from "./pages/IssuesPage";
import RegisterPage from "./pages/RegisterPage";
import IssuePage from "./pages/IssuePage";
import { Navigate } from "react-router-dom";
import { useNotifications } from "./hooks/useNotifications";
import { NotificationContext } from "./context/NotificationContext";
import AuditLogsPage from "./pages/AuditLogsPage";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Workspace from "./pages/WorkspacePage";
import SettingsPage from "./pages/SettingsPage";
import BoardPage from "./pages/BoardPage";
import { Toaster } from 'react-hot-toast';
import MembersPage from "./pages/MembersPage";
import ProfilePage from "./pages/ProfilePage";
import PaymentSuccessPage from "./pages/PaymentSuccessPage";
import PaymentCancelPage from "./pages/PaymentCancelPage";
import { useToken } from "./utils/session";
import { getUserIdFromToken } from "./utils/auth";

// Shows every design system component. Left out of the built app.
const DesignSystemPage = import.meta.env.DEV ? lazy(() => import("./pages/DesignSystemPage")) : null;

function App() {

  // Renders again on login and logout, which starts and stops the notifications
  useToken();
  const userId = getUserIdFromToken();
  const { notifications, markAsRead } = useNotifications(userId);
  return (
    
    <NotificationContext.Provider value={{ notifications, markAsRead }}>
      
    <BrowserRouter>
    <Toaster position="top-right" />
      <Routes>
        {DesignSystemPage && <Route path="/design-system" element={<Suspense><DesignSystemPage /></Suspense>} />}
        <Route path="/success" element={<PaymentSuccessPage />} />
        <Route path="/cancel" element={<PaymentCancelPage />} />
        <Route path="/workspace/:workspaceId/settings" element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        } />
        <Route path="/workspace" element={
          <ProtectedRoute>
            <Workspace />
          </ProtectedRoute>
        } />
        <Route path="/workspace/:workspaceId/members" element={
          <ProtectedRoute>
            <MembersPage />
          </ProtectedRoute>
        }></Route>
        <Route path = "/profile/:userId" element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }></Route>
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/forgot-password" element = {<ForgotPassword />} />
        <Route path="/admin/audit-logs" element={
          <ProtectedRoute>
            <AuditLogsPage />
          </ProtectedRoute>
        } />
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/workspace/:workspaceId/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/workspace/:workspaceId/projects"
          element={
            <ProtectedRoute>
              <ProjectsPage />
            </ProtectedRoute>
          }
        />
        
            <Route path="/issues/:id" element={
              <ProtectedRoute>
                 <IssuePage />
              </ProtectedRoute>
             } 
              
              />
          

        <Route
          path="/workspace/:workspaceId/projects/:id/issues"
          element={
            <ProtectedRoute>
              <IssuesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/workspace/:workspaceId/projects/:id/board"
          element={
            <ProtectedRoute>
              <BoardPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
    </NotificationContext.Provider>
  );
}

export default App;
