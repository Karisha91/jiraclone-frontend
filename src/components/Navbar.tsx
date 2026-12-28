import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import "./Navbar.css";
import { useNotificationContext } from "../context/NotificationContext";
import { useState, useRef, useEffect } from "react";
import { getUserRoleFromToken } from "../utils/auth";
import { clearSession } from "../utils/session";

function Navbar() {
  const { notifications, markAsRead } = useNotificationContext();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const user = getUserRoleFromToken();

  const workspaceId = localStorage.getItem("workspaceId");

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    clearSession();
    navigate("/login");
  };

  return (
    <div className="navbar">
      <span className="navbar-brand">Jira clone</span>
      <div className="navbar-links">
        <Link to={"/workspace"}>Workspaces</Link>
        {workspaceId && (
          <Link to={`/workspace/${workspaceId}/dashboard`}>Dashboard</Link>
        )}{workspaceId && (
          <Link to={`/workspace/${workspaceId}/settings`}>Settings</Link>
        )}
      </div>
      <div
        className="navbar-bell"
        ref={dropdownRef}
        onClick={() => setIsOpen(!isOpen)}
      >
        Notifications
        {notifications.filter((n) => !n.isRead).length > 0 && (
          <span className="navbar-badge">
            {notifications.filter((n) => !n.isRead).length}
          </span>
        )}
        {isOpen && (
          <div className="navbar-dropdown">
            {notifications.length === 0 ? (
              <p className="navbar-dropdown-empty">No notifications</p>
            ) : (
              notifications
                .slice()
                .sort((a, b) => b.id - a.id)
                .map((notification, index) => (
                  <div
                    className={
                      notification.isRead
                        ? "navbar-dropdown-item"
                        : "navbar-dropdown-item unread"
                    }
                    key={index}
                    onClick={() => {
                      markAsRead(notification.id);
                      setIsOpen(false);
                      if (notification.issueId) {
                        navigate(`/issues/${notification.issueId}`);
                      } else if (notification.workspaceId) {
                        localStorage.setItem("workspaceId", String(notification.workspaceId));
                        navigate(`/workspace/${notification.workspaceId}/projects`);
                      }
                    }}
                  >
                    {notification.message}
                  </div>
                ))
            )}
          </div>
        )}
      </div>
      {user === "ADMIN" && (
        <Link to="/admin/audit-logs" className="navbar-admin-link">
          Admin Panel
        </Link>
      )}

      <button className="navbar-logout" onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
}

export default Navbar;
