import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthBox from "../components/AuthBox";
import { Button, Field } from "../design-system/components";
import { ApiError, errorMessage } from "../services/api";
import { login, openDemo } from "../services/AuthService";
import { getWorkspaces } from "../services/WorkspaceService";
import { saveToken } from "../utils/session";

/** The free server sleeps when nobody uses it. After this many milliseconds the page says so. */
const SLOW = 4000;

/** The board of the example project, or the list of workspaces if there is none. */
const demoAddress = async () => {
  const [first] = (await getWorkspaces().catch(() => [])).sort((a, b) => a.id - b.id);
  const project = first?.projects[0];
  return project ? `/workspace/${first.id}/projects/${project.id}/board` : "/workspace";
};

function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setSlow(true), SLOW);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [busy]);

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

  const tryDemo = async () => {
    setBusy(true);
    try {
      saveToken(await openDemo());
      navigate(await demoAddress());
    } catch (error: unknown) {
      toast.error(errorMessage(error));
      setBusy(false);
    }
  };

  return (
    <AuthBox
      title="Log in to your workspace"
      form={{ submitLabel: "Log in", onSubmit: submit, busy }}
      extra={
        <>
          <Button disabled={busy} onClick={tryDemo}>Try the demo</Button>
          <p role="status">
            {slow ? "Waking up the server, this can take a minute" : "The demo needs no account. Visitors share it, and it starts fresh every night."}
          </p>
        </>
      }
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
