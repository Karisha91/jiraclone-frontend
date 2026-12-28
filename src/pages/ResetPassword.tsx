import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import "./ResetPassword.css";
import { errorMessage } from "../services/api";
import { resetPassword } from "../services/AuthService";

function ResetPassword() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    try {
      setMessage(await resetPassword(token, password));
      setPassword("");
      setTimeout(() => navigate("/login"), 2500);
    } catch (error: unknown) {
      setError(errorMessage(error));
    }
  };

  return (
    <div className="reset-password-container">
      <div className="reset-password-card">
        <h1>Reset Password</h1>
        <p className="reset-password-subtitle">Enter your new password below</p>
        {error && <p className="reset-password-error">{error}</p>}
        {message && <p className="reset-password-success">{message}</p>}
        <form className="reset-password-form" onSubmit={handleSubmit}>
          <input
            type="password"
            placeholder="New password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit">Reset Password</button>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;
