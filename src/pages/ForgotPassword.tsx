import { useState } from "react";
import "./ForgotPassword.css";
import { errorMessage } from "../services/api";
import { forgotPassword } from "../services/AuthService";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      setMessage(await forgotPassword(email));
      setEmail("");
    } catch (error: unknown) {
      setError(errorMessage(error));
    }
  };

  return (
    <div className="forgot-password-container">
      <div className="forgot-password-card">
        <h1>Forgot Password</h1>
        <p className="forgot-password-subtitle">Enter your email to receive a reset link</p>
        {error && <p className="forgot-password-error">{error}</p>}
        {message && <p className="forgot-password-success">{message}</p>}
        <form className="forgot-password-form" onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit">Send Reset Link</button>
        </form>
      </div>
    </div>
  );
}

export default ForgotPassword;