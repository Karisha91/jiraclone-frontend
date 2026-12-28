import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getIssueById,
  updateIssue,
  type Issue,
  type Status,
  type Priority,
} from "../services/IssueService";
import "./IssuePage.css";
import { useNavigate } from "react-router-dom";
import CommentSection from "./CommentSection";
import toast from 'react-hot-toast';
import { errorMessage } from "../services/api";
import { useShowProject } from "../components/AppFrame";
import { saveWorkspaceId } from "../utils/session";

function IssuePage() {
  const [issue, setIssue] = useState<Issue | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const showProject = useShowProject();
  

  useEffect(() => {
    let outdated = false;
    getIssueById(Number(id))
      .then((data) => {
        if (outdated) return;
        setIssue(data);
        saveWorkspaceId(data.workspaceId);
        showProject?.({ path: `/issues/${id}`, projectId: data.projectId });
      })
      .catch((error) => !outdated && toast.error(errorMessage(error)));
    return () => {
      outdated = true;
    };
  }, [id, showProject]);

  

  
  const update = async () => {
    if (!issue) return;
    try {
      await updateIssue(
        issue.title,
        issue.description,
        issue.status,
        issue.priority,
        issue.id,
      );
      toast.success("Update successful");
      setIsEditing(false);
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    }
  };

 

  return (
    <div>
      <div className="issue-container">
        <div className="issue-header">
          <h1>Issue Details</h1>
          {issue && (
            <button
              className="back-btn"
              onClick={() => navigate(`/workspace/${issue.workspaceId}/projects/${issue.projectId}/issues`)}
            >
               Back to Issues
            </button>
          )}
        </div>

        

        {issue && !isEditing && (
          <div className="issue-details-card">
            <h2>{issue.title}</h2>
            <p className="issue-description">{issue.description}</p>
            <div className="issue-badges">
              <span className="issue-badge issue-badge-status">
                {issue.status}
              </span>
              <span className="issue-badge issue-badge-priority">
                {issue.priority}
              </span>
            </div>
            <div className="issue-actions">
              <button className="edit-btn" onClick={() => setIsEditing(true)}>
                Edit Issue
              </button>
            </div>
          </div>
        )}

        {isEditing && (
          <div className="edit-form-card">
            <h3>Edit Issue</h3>
            <input
              type="text"
              value={issue?.title}
              onChange={(e) => setIssue({ ...issue!, title: e.target.value })}
            />
            <textarea
              value={issue?.description}
              onChange={(e) =>
                setIssue({ ...issue!, description: e.target.value })
              }
            />
            <select
              value={issue?.status}
              onChange={(e) =>
                setIssue({ ...issue!, status: e.target.value as Status })
              }
            >
              <option value="TO_DO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="DONE">Done</option>
            </select>
            <select
              value={issue?.priority}
              onChange={(e) =>
                setIssue({ ...issue!, priority: e.target.value as Priority })
              }
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
            <button className="save-btn" onClick={update}>
              Save Changes
            </button>
          </div>
        )}

        <CommentSection key={id} issueId={Number(id)} />
      </div>
    </div>
  );
}

export default IssuePage;
