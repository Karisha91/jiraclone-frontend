import { getUsernameFromToken } from "../utils/auth";
import { saveToken } from "../utils/session";
import {
  changePassword,
  changeUsername,
  getMyAccount,
  uploadAvatar,
} from "../services/AccountService";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import "./ProfilePage.css";

function ProfilePage() {
  const defaultAvatar =
    "https://wp.cskejsaren.se/wp-content/uploads/2026/05/CS2-Default-Knife.webp";
  const [currentUsername, setCurrentUsername] = useState(
    getUsernameFromToken(),
  );
  const [avatarUrl, setAvatarUrl] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [newUsername, setNewUsername] = useState<string>(currentUsername ?? "");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [repeatNewPassword, setRepeatNewPassword] = useState("");

  const handleChangePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newPassword !== repeatNewPassword) {
      toast.error("Passwords do not match");
      return;
    }
    try {
      const response = await changePassword(oldPassword, newPassword);
      if (!response.ok) {
        toast.error((await response.text()) || "Failed to change password");
        return;
      }
      saveToken(await response.text());
      toast.success("Password updated");
      setIsChangingPassword(false);
      setOldPassword("");
      setNewPassword("");
      setRepeatNewPassword("");
    } catch {
      toast.error("Failed to change password");
    }
  };

  const handleChangeUsername = async () => {
    try {
      const response = await changeUsername(newUsername);
      if (!response.ok) {
        toast.error((await response.text()) || "Failed to change username");
        return;
      }
      saveToken(await response.text());
      setCurrentUsername(getUsernameFromToken());
      toast.success("Username updated");
      setIsEditing(false);
    } catch {
      toast.error("Failed to change username");
    }
  };

  const handleUploadAvatar = async (file: File) => {
    try {
      const response = await uploadAvatar(file);
      const url = response.ok ? await response.text() : "";
      if (!url) {
        toast.error("Failed to upload avatar");
        return;
      }
      setAvatarUrl(url);
      toast.success("Avatar uploaded successfully");
    } catch {
      toast.error("Failed to upload avatar");
    }
  };

  useEffect(() => {
    getMyAccount()
      .then((account) => setAvatarUrl(account.avatarUrl ?? ""))
      .catch(() => toast.error("Failed to load avatar"));
  }, []);

  return (
    <div className="profile-container">
      <Navbar />
      <div className="profile-content">
        <div className="profile-card">
          <div className="profile-card-body">
            <img
              src={avatarUrl || defaultAvatar}
              alt="Profile avatar"
              className="profile-avatar"
            />
            {!isEditing && !isChangingPassword && (
              <h2 className="profile-username">{currentUsername}</h2>
            )}

            {isEditing && (
              <div className="edit-username-card">
                <h4>Change username</h4>
                <h2 className="profile-username">{currentUsername}</h2>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                />
                <button onClick={handleChangeUsername}>
                  Apply
                </button>
              </div>
            )}

            {isChangingPassword && (
              <form className="change-password-card" onSubmit={handleChangePassword}>
                <h4>Old password</h4>
                <input
                  type="password"
                  aria-label="Old password"
                  autoComplete="current-password"
                  required
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                />
                <h4>New password</h4>
                <input
                  type="password"
                  aria-label="New password"
                  autoComplete="new-password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <h4>Repeat new password</h4>
                <input
                  type="password"
                  aria-label="Repeat new password"
                  autoComplete="new-password"
                  required
                  value={repeatNewPassword}
                  onChange={(e) => setRepeatNewPassword(e.target.value)}
                />
                <button type="submit">Apply</button>
              </form>
            )}
          </div>

          <div className="profile-actions">
            <input
              type="file"
              id="avatar-upload"
              style={{ display: "none" }}
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUploadAvatar(file);
              }}
            />
            <label htmlFor="avatar-upload" className="profile-action-btn">
              Upload Avatar
            </label>
            <button
              onClick={() => {
                setIsEditing(true);
                setIsChangingPassword(false);
              }}
            >
              Change Username
            </button>
            <button
              onClick={() => {
                setIsChangingPassword(true);
                setIsEditing(false);
              }}
            >
              Change Password
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
