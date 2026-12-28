import { useCallback, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Avatar, Button, EmptyState, Field, LoadingRows, PageHeader } from "../design-system/components";
import { useFrame } from "../components/frame";
import { useLoad } from "../hooks/useLoad";
import { changePassword, changeUsername, getMyAccount, getPerson, uploadAvatar } from "../services/AccountService";
import { ApiError, errorMessage } from "../services/api";
import { getUserIdFromToken } from "../utils/auth";
import { saveToken } from "../utils/session";

/** The server refuses larger files. */
const MAX_PICTURE = 1024 * 1024;

function Person({ username, avatarUrl, children }: { username: string; avatarUrl: string | null; children?: ReactNode }) {
  return (
    <div className="jc-profile">
      <Avatar name={username} src={avatarUrl} size={64} />
      <h2>{username}</h2>
      {children}
    </div>
  );
}

function UploadPicture({ onUploaded }: { onUploaded: (url: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const upload = async (file: File) => {
    if (file.size > MAX_PICTURE) return toast.error("Choose a picture smaller than 1 MB");
    setBusy(true);
    try {
      onUploaded(await uploadAvatar(file));
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <input
        ref={input}
        type="file"
        hidden
        aria-label="Picture"
        accept="image/*"
        onChange={({ target }) => {
          const file = target.files?.[0];
          target.value = ""; // so that the same file can be chosen again
          if (file) upload(file);
        }}
      />
      <Button disabled={busy} onClick={() => input.current?.click()}>Upload picture</Button>
    </>
  );
}

function UsernameForm({ username, onSaved }: { username: string; onSaved: (username: string) => void }) {
  const [name, setName] = useState(username);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!name.trim()) return setProblem("Enter a username");
    setBusy(true);
    try {
      saveToken(await changeUsername(name.trim())); // the token holds the username
      onSaved(name.trim());
      toast.success("Username changed");
    } catch (error: unknown) {
      if (error instanceof ApiError && error.status === 409) setProblem(error.message);
      else toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="jc-form" aria-label="Username" noValidate onSubmit={save}>
      <Field
        label="Username"
        autoComplete="username"
        required
        maxLength={50}
        value={name}
        onChange={(value) => { setName(value); setProblem(""); }}
        error={problem || undefined}
      />
      <Button type="submit" disabled={busy}>Save username</Button>
    </form>
  );
}

const NO_PASSWORDS = { old: "", next: "", repeated: "" };

function PasswordForm() {
  const [passwords, setPasswords] = useState(NO_PASSWORDS);
  const [tried, setTried] = useState(false);
  const [wrong, setWrong] = useState("");
  const [busy, setBusy] = useState(false);
  const { old, next, repeated } = passwords;
  const type = (change: Partial<typeof NO_PASSWORDS>) => {
    setPasswords({ ...passwords, ...change });
    setWrong("");
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (busy || !old || !next || next !== repeated) return;
    setBusy(true);
    try {
      saveToken(await changePassword(old, next));
      setPasswords(NO_PASSWORDS);
      setTried(false);
      toast.success("Password changed");
    } catch (error: unknown) {
      if (error instanceof ApiError && error.status === 400) setWrong("This is not your old password");
      else toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="jc-form" aria-label="Change password" noValidate onSubmit={save}>
      <Field label="Old password" type="password" autoComplete="current-password" required value={old} onChange={(value) => type({ old: value })} error={tried && !old ? "Enter your old password" : wrong || undefined} />
      <Field label="New password" type="password" autoComplete="new-password" required value={next} onChange={(value) => type({ next: value })} error={tried && !next ? "Enter a new password" : undefined} />
      <Field label="Repeat new password" type="password" autoComplete="new-password" required value={repeated} onChange={(value) => type({ repeated: value })} error={tried && next !== repeated ? "The passwords are not the same" : undefined} />
      <Button type="submit" disabled={busy}>Change password</Button>
    </form>
  );
}

function Loading({ error, retry }: { error: unknown; retry: () => void }) {
  if (!error) return <div className="jc-narrow"><LoadingRows /></div>;
  // 400: the address has something else than a number
  if (error instanceof ApiError && (error.status === 404 || error.status === 400)) return <EmptyState text="This person does not exist" />;
  return <EmptyState text="Could not load the profile" action={<Button onClick={retry}>Try again</Button>} />;
}

function MyProfile() {
  const { data: account, error, retry, setData } = useLoad(getMyAccount);
  const { reload } = useFrame();
  if (!account) return <Loading error={error} retry={retry} />;

  if (account.demo) {
    return (
      <div className="jc-narrow">
        <Person username={account.username} avatarUrl={account.avatarUrl} />
        <section className="jc-section">
          <p>Everyone who tries the demo shares this account, so its picture, username and password stay the same. With your own account you can change them.</p>
        </section>
      </div>
    );
  }

  const update = (change: { username: string } | { avatarUrl: string }) => {
    setData((current) => ({ ...current, ...change }));
    reload(); // the list of members has the name and the picture too
  };
  return (
    <div className="jc-narrow">
      <Person username={account.username} avatarUrl={account.avatarUrl}>
        <UploadPicture onUploaded={(avatarUrl) => { update({ avatarUrl }); toast.success("Picture changed"); }} />
      </Person>
      <UsernameForm username={account.username} onSaved={(username) => update({ username })} />
      <section className="jc-section">
        <h2>Change password</h2>
        <PasswordForm />
      </section>
    </div>
  );
}

function OtherProfile({ id }: { id: string }) {
  const { data: person, error, retry } = useLoad(useCallback(() => getPerson(id), [id]));
  if (!person) return <Loading error={error} retry={retry} />;
  return <div className="jc-narrow"><Person username={person.username} avatarUrl={person.avatarUrl} /></div>;
}

function ProfilePage() {
  const { userId = "" } = useParams<{ userId: string }>();
  return (
    <>
      <PageHeader title="Profile" />
      {userId === String(getUserIdFromToken()) ? <MyProfile /> : <OtherProfile id={userId} />}
    </>
  );
}

export default ProfilePage;
