import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthBox from "../components/AuthBox";
import { Field } from "../design-system/components";
import { ApiError, errorMessage } from "../services/api";
import { register } from "../services/AuthService";
import { emailError } from "../utils/email";

function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);
  /** The sentence of the server that this name or address already has an account. */
  const [taken, setTaken] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const nameTaken = taken.startsWith("The username");

  const submit = async () => {
    setTried(true);
    if (!username.trim() || emailError(email) || !password) return;
    setBusy(true);
    try {
      await register(username.trim(), email.trim(), password);
      toast.success("Your account is ready. Log in to start.");
      navigate("/login");
    } catch (error: unknown) {
      if (error instanceof ApiError && error.status === 409) setTaken(error.message);
      else toast.error(errorMessage(error, { 400: "Check what you typed and try again" }));
      setBusy(false);
    }
  };

  return (
    <AuthBox
      title="Create an account"
      form={{ submitLabel: "Create account", onSubmit: submit, busy }}
      links={<span>Already have an account? <Link to="/login">Log in</Link></span>}
    >
      <Field
        label="Username"
        autoComplete="username"
        required
        maxLength={50}
        value={username}
        onChange={(value) => { setUsername(value); setTaken(""); }}
        error={tried && !username.trim() ? "Enter a username" : nameTaken ? taken : undefined}
      />
      <Field
        label="Email"
        type="email"
        autoComplete="email"
        required
        maxLength={255}
        value={email}
        onChange={(value) => { setEmail(value); setTaken(""); }}
        error={(tried && emailError(email)) || (nameTaken ? "" : taken) || undefined}
      />
      <Field
        label="Password"
        type="password"
        autoComplete="new-password"
        required
        value={password}
        onChange={setPassword}
        error={tried && !password ? "Enter a password" : undefined}
      />
    </AuthBox>
  );
}

export default RegisterPage;
