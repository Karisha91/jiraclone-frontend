import { Link } from "react-router-dom";
import { EmptyState, PageHeader } from "../design-system/components";
import { useToken } from "../utils/session";

function NotFoundPage() {
  const loggedIn = useToken() !== null;
  return (
    <>
      <PageHeader title="Page not found" />
      <EmptyState
        text="This page does not exist"
        action={
          <Link className="jc-button jc-button--secondary" to={loggedIn ? "/workspace" : "/login"}>
            {loggedIn ? "Back to workspaces" : "Go to login"}
          </Link>
        }
      />
    </>
  );
}

export default NotFoundPage;
