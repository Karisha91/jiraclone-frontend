import { useCallback, useState } from "react";
import toast from "react-hot-toast";
import { Button, Comment, CommentForm, EmptyState, LoadingRows } from "../design-system/components";
import { useConfirm } from "../hooks/useConfirm";
import { useLoad } from "../hooks/useLoad";
import { errorMessage } from "../services/api";
import { addComment, deleteComment, getCommentsByIssueId } from "../services/IssueService";
import { getUsernameFromToken, getUserRoleFromToken } from "../utils/auth";
import { formatTime } from "../utils/time";

const STEP = 5;

function CommentSection({ issueId }: { issueId: number }) {
  const { data, error, retry, setData } = useLoad(useCallback(() => getCommentsByIssueId(issueId, 0, STEP), [issueId]));
  const [ask, confirmDialog] = useConfirm();
  const [busy, setBusy] = useState(false);
  const username = getUsernameFromToken();
  const isAdmin = getUserRoleFromToken() === "ADMIN";

  const post = async (text: string) => {
    try {
      const added = await addComment(issueId, text);
      setData((current) => ({ ...current, content: [...current.content, added], totalElements: current.totalElements + 1 }));
    } catch (error: unknown) {
      toast.error(errorMessage(error));
      throw error; // CommentForm then keeps the text
    }
  };

  const remove = async (commentId: number) => {
    try {
      await deleteComment(commentId);
      toast.success("Comment deleted");
      setData((current) => ({
        ...current,
        content: current.content.filter((comment) => comment.id !== commentId),
        totalElements: current.totalElements - 1,
      }));
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    }
  };

  // Asks again from the first one. The next page of 5 would skip or repeat a comment after one was deleted or added here.
  const showMore = async (shown: number) => {
    setBusy(true);
    try {
      const more = await getCommentsByIssueId(issueId, 0, shown + STEP);
      setData((current) => {
        const added = current.content.filter((comment) => !more.content.some(({ id }) => id === comment.id));
        return { ...more, content: [...more.content, ...added].sort((a, b) => a.id - b.id) };
      });
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="jc-issue__comments" aria-label="Comments">
      {confirmDialog}
      <h3>Comments</h3>
      {data ? (
        <>
          {data.totalElements === 0 && <EmptyState text="No comments yet" />}
          {data.content.map((comment) => (
            <Comment
              key={comment.id}
              author={comment.author ?? "Deleted user"}
              avatarUrl={comment.authorAvatarUrl}
              time={formatTime(comment.createdAt)}
              onDelete={
                isAdmin || comment.author === username
                  ? () =>
                      ask({
                        title: `Delete the comment by ${comment.author ?? "a deleted user"}?`,
                        text: "You cannot undo this.",
                        confirmLabel: "Delete comment",
                        onConfirm: () => remove(comment.id),
                      })
                  : undefined
              }
            >
              {comment.content}
            </Comment>
          ))}
          {data.content.length < data.totalElements && (
            <div><Button variant="quiet" disabled={busy} onClick={() => showMore(data.content.length)}>Show more</Button></div>
          )}
          <CommentForm onPost={post} />
        </>
      ) : error ? (
        <EmptyState text="Could not load the comments" action={<Button onClick={retry}>Try again</Button>} />
      ) : (
        <LoadingRows rows={2} shape="card" />
      )}
    </section>
  );
}

export default CommentSection;
