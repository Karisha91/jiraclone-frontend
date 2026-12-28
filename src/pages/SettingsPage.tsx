import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./SettingsPage.css";
import { Link } from "react-router-dom";
import { getUserIdFromToken } from "../utils/auth";
import Navbar from "../components/Navbar";
import { createCheckoutSession } from "../services/CheckoutService";
import { getMyAccount } from "../services/AccountService";
import toast from "react-hot-toast";

function SettingsPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const userId = getUserIdFromToken();
  // Unknown until the account is loaded, so the upgrade button does not flash by for people with premium
  const [canUpgrade, setCanUpgrade] = useState(false);

  useEffect(() => {
    getMyAccount()
      .then((account) => setCanUpgrade(account.subscriptionStatus !== "PREMIUM"))
      .catch(() => toast.error("Could not load your plan"));
  }, []);


  const handleUpgradeToPremium = async () => {
    try {
      const url = await createCheckoutSession();
      window.location.assign(url);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not start the payment. Try again later.");
    }
  }

  return (
    <div className="settings-page-container">
      <Navbar />
      <div className="settings-page-content">
        <div className="settings-page-header">
          <h1>Settings</h1>
          <p>Manage your workspace and profile</p>
        </div>
        <div className="settings-page-sections">
          <Link to={`/workspace/${workspaceId}/members`} className="settings-page-card">
            <div className="settings-page-info">
              <h2>Members</h2>
              <p>Add or remove workspace members</p>
            </div>
            <span className="settings-page-arrow"></span>
          </Link>
          <Link to={`/profile/${userId}`} className="settings-page-card">
            <div className="settings-page-info">
              <h2>Profile</h2>
              <p>Change your avatar and account details</p>
            </div>
            <span className="settings-page-arrow"></span>
          </Link>
          {canUpgrade && (
            <button onClick={handleUpgradeToPremium} className="settings-page-card">
              <div className="settings-page-info">
                <h2>Upgrade to Premium</h2>
                <p>Unlock unlimited workspaces</p>
              </div>
              <span className="settings-page-arrow">→</span>
            </button>
          )}
        </div>
      </div>
    </div>
);
}

export default SettingsPage;