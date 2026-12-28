import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import AuthBox from "../components/AuthBox";
import { Field } from "../design-system/components";
import { errorMessage } from "../services/api";
import { forgotPassword } from "../services/AuthService";
import { emailError } from "../utils/email";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const back = <Link to="/login">Back to login</Link>;

  const submit = async () => {
    setTried(true);
    if (emailError(email)) return;
    setBusy(true);
    try {
      await forgotPassword(email.trim());
      setSent(true);
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <AuthBox title="Look in your inbox" links={back}>
        <p role="status">If that address has an account, a link is on its way.</p>
      </AuthBox>
    );
  }
  return (
    <AuthBox title="Forgot your password?" form={{ submitLabel: "Send link", onSubmit: submit, busy }} links={back}>
      <Field
        label="Email"
        type="email"
        autoComplete="email"
        required
        hint="We send you a link to choose a new password"
        value={email}
        onChange={setEmail}
        error={tried ? emailError(email) : undefined}
      />
    </AuthBox>
  );
}

export default ForgotPassword;
