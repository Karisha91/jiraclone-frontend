import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import AuthBox from "../components/AuthBox";
import { Field } from "../design-system/components";
import { ApiError, errorMessage } from "../services/api";
import { resetPassword } from "../services/AuthService";

function ResetPassword() {
  const token = useSearchParams()[0].get("token");
  const [password, setPassword] = useState("");
  const [repeated, setRepeated] = useState("");
  const [tried, setTried] = useState(false);
  const [state, setState] = useState<"open" | "done" | "expired">(token ? "open" : "expired");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setTried(true);
    if (!password || password !== repeated) return;
    setBusy(true);
    try {
      await resetPassword(token, password);
      setState("done");
    } catch (error: unknown) {
      // The link was used, is too old, or was never right
      if (error instanceof ApiError && (error.status === 400 || error.status === 404)) setState("expired");
      else toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  if (state === "done") {
    return (
      <AuthBox title="Your password is changed" links={<Link to="/login">Go to login</Link>}>
        <p role="status">Log in with your new password.</p>
      </AuthBox>
    );
  }
  if (state === "expired") {
    return (
      <AuthBox
        title="This link does not work"
        links={<><Link to="/forgot-password">Ask for a new link</Link><Link to="/login">Back to login</Link></>}
      >
        <p role="status">A link works once, and only for an hour.</p>
      </AuthBox>
    );
  }
  return (
    <AuthBox title="Choose a new password" form={{ submitLabel: "Change password", onSubmit: submit, busy }} links={<Link to="/login">Back to login</Link>}>
      <Field
        label="New password"
        type="password"
        autoComplete="new-password"
        required
        value={password}
        onChange={setPassword}
        error={tried && !password ? "Enter a new password" : undefined}
      />
      <Field
        label="Repeat new password"
        type="password"
        autoComplete="new-password"
        required
        value={repeated}
        onChange={setRepeated}
        error={tried && password !== repeated ? "The passwords are not the same" : undefined}
      />
    </AuthBox>
  );
}

export default ResetPassword;
