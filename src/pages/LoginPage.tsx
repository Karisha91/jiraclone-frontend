import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthBox from "../components/AuthBox";
import { Field } from "../design-system/components";
import { ApiError, errorMessage } from "../services/api";
import { login } from "../services/AuthService";
import { saveToken } from "../utils/session";

function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const submit = async () => {
    setTried(true);
    if (!username.trim() || !password) return;
    setBusy(true);
    try {
      saveToken(await login(username.trim(), password));
      navigate("/workspace");
    } catch (error: unknown) {
      if (error instanceof ApiError && error.status === 401) setWrong(true);
      else toast.error(errorMessage(error));
      setBusy(false);
    }
  };

  return (
    <AuthBox
      title="Log in to your workspace"
      form={{ submitLabel: "Log in", onSubmit: submit, busy }}
      links={<><Link to="/forgot-password">Forgot password?</Link><Link to="/register">Create an account</Link></>}
    >
      <Field
        label="Username"
        autoComplete="username"
        required
        value={username}
        onChange={(value) => { setUsername(value); setWrong(false); }}
        error={tried && !username.trim() ? "Enter your username" : undefined}
      />
      <Field
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(value) => { setPassword(value); setWrong(false); }}
        error={tried && !password ? "Enter your password" : wrong ? "Wrong username or password" : undefined}
      />
    </AuthBox>
  );
}

export default LoginPage;
