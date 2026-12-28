import { Link } from "react-router-dom";
import { EmptyState, PageHeader } from "../design-system/components";
import { useWorkspaceId } from "../utils/session";

/** Where Stripe sends people back to. */
function PaymentResult({ text }: { text: string }) {
  const workspaceId = useWorkspaceId(); // the last one, because Stripe does not know it
  return (
    <>
      <PageHeader title="Payment" />
      <EmptyState
        text={text}
        action={
          <Link className="jc-button jc-button--primary" to={workspaceId ? `/workspace/${workspaceId}/settings` : "/workspace"}>
            {workspaceId ? "Back to Settings" : "Back to workspaces"}
          </Link>
        }
      />
    </>
  );
}

export default PaymentResult;
