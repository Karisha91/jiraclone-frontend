import { useEffect, useState } from "react";
import {
  getCommentsByIssueId,
  addComment,
  deleteComment,
  type Comment,
  type PageResponse,
} from "../services/IssueService";
import "./IssuePage.css";
import AddCommentForm from "./AddCommentForm";
import toast from 'react-hot-toast';
import { errorMessage } from "../services/api";
import { useConfirm } from "../hooks/useConfirm";

function CommentSection({
  issueId,
}: {
issueId: number;
}) {


const [currentPage, setCurrentPage] = useState(0);
const [comments, setComments] = useState<PageResponse<Comment>>({
    content: [],
    totalPages: 0,
    totalElements: 0,
    last: false,
    first: true,
  });
  const defaultAvatarUrl =
    "https://wp.cskejsaren.se/wp-content/uploads/2026/05/CS2-Default-Knife.webp";



const handleAddComment = async (content: string): Promise<boolean> => {
    try {
      const added = await addComment(issueId, content);
      toast.success("Comment added!")
      setComments((prev) => ({
        ...prev,
        content: [...prev.content, added],
        totalElements: prev.totalElements + 1,
      }));
      return true;
    } catch (error: unknown) {
      toast.error(errorMessage(error));
      return false;
    }
  };

 const [ask, confirmDialog] = useConfirm();

 const deleteCom = async (commentId: number) => {
    try {
      await deleteComment(commentId);
      toast.success("Comment removed!")
      setComments((prev) => ({
        ...prev,
        content: prev.content.filter((comment) => comment.id !== commentId),
        totalElements: prev.totalElements - 1,
      }));
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    }
  };


useEffect(() => {
    let outdated = false;
    getCommentsByIssueId(issueId, currentPage)
      .then((data) => {
        if (outdated) return;
        setComments((prev) => ({ ...data, content: [...prev.content, ...data.content] }));
      })
      .catch((error) => !outdated && toast.error(errorMessage(error)));
    return () => {
      outdated = true;
    };
  }, [issueId, currentPage]);



    return (
        <div className="comments-section">
          {confirmDialog}
          <h3>Comments</h3>
          
          {comments.content.map((comment) => (
            <div key={comment.id} className="comment-item">
              <div className="comment-left">
                <img
                  src={comment.authorAvatarUrl || defaultAvatarUrl}
                  alt={comment.author || "Comment author"}
                  className="comment-assignee-avatar"
                />
              </div>
              <div className="comment-content-wrapper">
                <p className="comment-author">{comment.author}</p>
                <p className="comment-content">{comment.content}</p>
                <p className="comment-date">
                  {new Date(comment.createdAt).toLocaleString("sr-RS", {
                    timeZone: "Europe/Belgrade",
                  })}
                </p>
              </div>
              <button
                className="comment-delete-btn"
                onClick={() => ask({
                  title: `Delete the comment by ${comment.author ?? "a deleted user"}?`,
                  text: "You cannot undo this.",
                  confirmLabel: "Delete comment",
                  onConfirm: () => deleteCom(comment.id),
                })}
              >
                Delete
              </button>
            </div>
          ))}
          <div className="pagination">
            <button
              onClick={() => setCurrentPage((prev) => prev + 1)}
              disabled={comments.last}
            >
              Show more...
            </button>
          </div>
          <AddCommentForm addComment={handleAddComment} />
        </div>
    )
}

export default CommentSection;