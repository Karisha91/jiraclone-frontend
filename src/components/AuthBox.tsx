import type { FormEvent, ReactNode } from "react";
import { Button, Logo } from "../design-system/components";

interface AuthBoxProps {
  title: string;
  /** The fields and the text. */
  children: ReactNode;
  /** Leave out when there is nothing to send, for example after it was sent. */
  form?: { submitLabel: string; onSubmit: () => void; busy: boolean };
  /** Another way in, under the form. */
  extra?: ReactNode;
  links?: ReactNode;
}

/** The box in the middle of every page that is open without a login. */
function AuthBox({ title, children, form, extra, links }: AuthBoxProps) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form?.busy) form?.onSubmit();
  };
  return (
    <main className="jc-auth">
      <div className="jc-auth__box">
        <Logo size={32} />
        <h1>{title}</h1>
        {form ? (
          <form className="jc-form" noValidate onSubmit={submit}>
            {children}
            <Button type="submit" variant="primary" disabled={form.busy}>{form.submitLabel}</Button>
          </form>
        ) : (
          children
        )}
        {extra}
        {links && <div className="jc-auth__links">{links}</div>}
      </div>
    </main>
  );
}

export default AuthBox;
