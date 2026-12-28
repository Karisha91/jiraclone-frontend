import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import "./LoginPage.css";
import toast from 'react-hot-toast';

function RegisterPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");


  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, email }),
    });
    if (response.ok) {
      toast.success("Registration successfull")
      navigate("/login");
    } else if (response.status === 400) {
      toast.error("Invalid registration data");
    } else if (response.status === 409) {
      toast.error(await response.text());
    } else if (response.status === 429) {
      toast.error("Too many requests, please try again later");
    }
    else {
      toast.error("Something went wrong, please try again");
    }
    
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Create account</h1>
        <p className="login-subtitle">Join Jira Clone today</p>
      
        <form onSubmit={handleRegister}>
          <div className="login-field">
            <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div className="login-field">
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="login-field">
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit">Register</button>
        </form>
        <Link to="/login">Already have an account? <span>Login</span></Link>
      </div>
    </div>
  );
}

export default RegisterPage;