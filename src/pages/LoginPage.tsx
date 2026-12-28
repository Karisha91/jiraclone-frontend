import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import "./LoginPage.css";
import toast from 'react-hot-toast';
import { saveToken } from "../utils/session";
import { errorMessage } from "../services/api";
import { login } from "../services/AuthService";

function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");


  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      saveToken(await login(username, password));
      toast.success("Login successful");
      navigate("/workspace");
    } catch (error: unknown) {
      toast.error(errorMessage(error, { 401: "Invalid username or password" }));
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
      
      
      <h1>Welcome back</h1>
      <p className="login-subtitle">Sign in to your account</p>
      
      <form onSubmit={handleSubmit}>
  <div className="login-field">
    <input
      type="text"
      placeholder="Username"
      value={username}
      onChange={(e) => setUsername(e.target.value)}
    />
  </div>
  <div className="login-field">
    <input
      type="password"
      placeholder="Password"
      value={password}
      onChange={(e) => setPassword(e.target.value)}
    />
  </div>
  <button type="submit">Login</button>
</form>
      <Link to="/register">Don't have an account? <span>Register</span></Link>
      <Link to="/forgot-password">Forgot password? <span></span></Link>
      </div>
    </div>
  );
}

export default LoginPage;
