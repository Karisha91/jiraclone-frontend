import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./IssuesPage.css";
import {
  deleteIssue,
  getIssuesByProjectId,
  createIssue,
  Issue,
  Status,
  Priority,
  assignDeveloperToIssue,
} from "../services/IssueService";
import { getWorkspace, OwnerSummary } from "../services/WorkspaceService";
import toast from "react-hot-toast";

function IssuesPage() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("TO_DO");
  const [priority, setPriority] = useState("LOW");
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("ALL");
  const [filterPriority, setFilterPriority] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [developers, setDevelopers] = useState<OwnerSummary[]>([]);
  const [selectedIssueId, setSelectedIssueId] = useState<number | null>(null);
  const [selectedDeveloperId, setSelectedDeveloperId] = useState<number | null>(
    null,
  );

  const [showMyIssues, setShowMyIssues] = useState(false);
  const defaultAvatarUrl =
    "https://wp.cskejsaren.se/wp-content/uploads/2026/05/CS2-Default-Knife.webp";

  const navigate = useNavigate();
  const { workspaceId, id } = useParams<{ workspaceId: string; id: string }>();

  // The API filters, because only one page of issues is loaded here
  const changeFilters = (change: () => void) => {
    change();
    setCurrentPage(0);
  };

  const handleToggleMyIssues = () => {
    changeFilters(() => setShowMyIssues((prev) => !prev));
  };

  const handleDeleteIssue = async (issueId: number) => {
    try {
      const response = await deleteIssue(issueId);
      if (!response.ok) {
        if (response.status === 403) {
          toast.error("You are not authorized to delete this issue");
        } else if (response.status === 404) {
          toast.error("Issue not found");
        } else {
          toast.error("Something went wrong, please try again");
        }
        return;
      }
      toast.success("Issue removed!");
      setIssues(issues.filter((issue) => issue.id !== issueId));
    } catch (error: unknown) {
      toast.error(`Error deleting issue: ${error}`);
    }
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    if (!id) return;
    try {
      const response = await createIssue(
        title,
        description,
        status as Status,
        priority as Priority,
        Number(id),
      );
      if (!response.ok) {
        if (response.status === 403) {
          toast.error("You are not authorized to create this issue");
        } else if (response.status === 400) {
          toast.error("Invalid request");
        } else {
          toast.error("Something went wrong, please try again");
        }
        return;
      }

      const newIssue = await response.json();

      setIssues([...issues, newIssue]);
      toast.success("Issue created!");
      setTitle("");
      setDescription("");
      if (filter !== "ALL" || filterPriority !== "ALL" || showMyIssues) {
        changeFilters(() => {
          setFilter("ALL");
          setFilterPriority("ALL");
          setShowMyIssues(false);
        });
      }
    } catch (error: unknown) {
      toast.error(`Error creating issue: ${error}`);
    }
  };

  // Only people in this workspace can be assigned
  const getDevelopers = async () => {
    const { owner, members } = await getWorkspace(Number(workspaceId));
    const people = [owner, ...members.filter((member) => member.id !== owner.id)];
    setDevelopers(people);
    setSelectedDeveloperId(people[0].id);
  };

  const handleAssignDeveloper = async (
    issueId: number,
    developerId: number,
  ) => {
    try {
      const response = await assignDeveloperToIssue(issueId, developerId);
      if (!response.ok) {
        if (response.status === 403) {
          toast.error(
            "You are not authorized to assign a developer to this issue",
          );
        } else if (response.status === 404) {
          toast.error("Issue or developer not found");
        } else {
          toast.error("Something went wrong, please try again");
        }
        return;
      }
      const updatedIssue = await response.json();
      toast.success("Issue assigned!");
      setIssues(
        issues.map((issue) => (issue.id === issueId ? updatedIssue : issue)),
      );
    } catch (error: unknown) {
      toast.error(`Error assigning developer: ${error}`);
    }
  };

  useEffect(() => {
    let outdated = false; // a slow answer for an earlier filter must not replace a newer one
    setLoading(true);
    getIssuesByProjectId(Number(id), currentPage, 10, {
      status: filter === "ALL" ? undefined : (filter as Status),
      priority: filterPriority === "ALL" ? undefined : (filterPriority as Priority),
      mine: showMyIssues,
    })
      .then((data) => {
        if (outdated) return;
        setTotalPages(data.totalPages);
        setIssues(data.content);
      })
      .catch(() => !outdated && toast.error("Could not load the issues"))
      .finally(() => !outdated && setLoading(false));
    return () => {
      outdated = true;
    };
  }, [id, currentPage, filter, filterPriority, showMyIssues]);

  useEffect(() => {
    getDevelopers().catch(() => toast.error("Could not load the members"));
  }, [workspaceId]);

  return (
    <div>
      <Navbar />
      <div className="issues-container">
        <div className="issues-header">
          <h1>Issues</h1>
          <button
            className="back-btn"
            onClick={() => navigate(`/workspace/${workspaceId}/projects`)}
          >
            Back to Projects
          </button>
          <button
            className="back-btn"
            onClick={() =>
              navigate(`/workspace/${workspaceId}/projects/${id}/board`)
            }
          >
            Board view
          </button>
        </div>

        <div className="filter-section">
          <div>
            <p className="filter-label">Status</p>
            <div className="filter-buttons">
              <button
                className={`filter-btn ${filter === "ALL" ? "active" : ""}`}
                onClick={() => changeFilters(() => setFilter("ALL"))}
              >
                All
              </button>
              <button
                className={`filter-btn ${filter === "TO_DO" ? "active" : ""}`}
                onClick={() => changeFilters(() => setFilter("TO_DO"))}
              >
                To Do
              </button>
              <button
                className={`filter-btn ${filter === "IN_PROGRESS" ? "active" : ""}`}
                onClick={() => changeFilters(() => setFilter("IN_PROGRESS"))}
              >
                In Progress
              </button>
              <button
                className={`filter-btn ${filter === "IN_REVIEW" ? "active" : ""}`}
                onClick={() => changeFilters(() => setFilter("IN_REVIEW"))}
              >
                In Review
              </button>
              <button
                className={`filter-btn ${filter === "DONE" ? "active" : ""}`}
                onClick={() => changeFilters(() => setFilter("DONE"))}
              >
                Done
              </button>
            </div>
          </div>
          <div>
            <p className="filter-label">Priority</p>
            <div className="filter-buttons">
              <button
                className={`filter-btn ${filterPriority === "ALL" ? "active" : ""}`}
                onClick={() => changeFilters(() => setFilterPriority("ALL"))}
              >
                All
              </button>
              <button
                className={`filter-btn ${filterPriority === "LOW" ? "active" : ""}`}
                onClick={() => changeFilters(() => setFilterPriority("LOW"))}
              >
                Low
              </button>
              <button
                className={`filter-btn ${filterPriority === "MEDIUM" ? "active" : ""}`}
                onClick={() => changeFilters(() => setFilterPriority("MEDIUM"))}
              >
                Medium
              </button>
              <button
                className={`filter-btn ${filterPriority === "HIGH" ? "active" : ""}`}
                onClick={() => changeFilters(() => setFilterPriority("HIGH"))}
              >
                High
              </button>
              <button
                className={`filter-btn ${filterPriority === "CRITICAL" ? "active" : ""}`}
                onClick={() => changeFilters(() => setFilterPriority("CRITICAL"))}
              >
                Critical
              </button>
            </div>
            <p className="filter-label">Assigned to me</p>
            <button
              className={`filter-btn ${showMyIssues ? "active" : ""}`}
              onClick={handleToggleMyIssues}
            >
              My issues
            </button>
          </div>
        </div>

        {loading && <p className="issues-empty">Loading issues...</p>}
        {!loading && issues.length === 0 && (
          <p className="issues-empty">No issues found. Add one below.</p>
        )}

        <div className="issues-list">
          {issues.map((issue) => (
            <div key={issue.id} className="issues-item">
              <img
                src={issue.reporterAvatarUrl || defaultAvatarUrl}
                alt={issue.reporterUsername}
                className="assignee-avatar"
              />

              <Link to={`/issues/${issue.id}`}>{issue.title}</Link>
              <div className="issue-meta">
                <span
                  className={`badge ${
                    issue.status === "TO_DO"
                      ? "badge-todo"
                      : issue.status === "IN_PROGRESS"
                        ? "badge-inprogress"
                        : issue.status === "IN_REVIEW"
                          ? "badge-inreview"
                          : "badge-done"
                  }`}
                >
                  {issue.status}
                </span>
                <span
                  className={`priority-badge ${
                    issue.priority === "LOW"
                      ? "priority-low"
                      : issue.priority === "MEDIUM"
                        ? "priority-medium"
                        : issue.priority === "HIGH"
                          ? "priority-high"
                          : "priority-critical"
                  }`}
                >
                  {issue.priority}
                </span>
                <span className="assignee-info">
                  {issue.assigneeUsername
                    ? `Assigned to: ${issue.assigneeUsername} `
                    : "Unassigned"}
                </span>

                <img
                  src={issue.assigneeAvatarUrl || defaultAvatarUrl}
                  alt={issue.assigneeUsername}
                  className="assignee-avatar"
                />
              </div>
              <button
                className="delete-btn"
                onClick={() => handleDeleteIssue(issue.id)}
              >
                Delete
              </button>
              <button
                className="assign-btn"
                onClick={() => {
                  setSelectedIssueId(issue.id);
                }}
              >
                Assign
              </button>
              {issue.id === selectedIssueId && developers.length > 0 && (
                <div className="assign-developer">
                  <h5>Assign Developer</h5>
                  <select
                    value={selectedDeveloperId || ""}
                    onChange={(e) => {
                      setSelectedDeveloperId(Number(e.target.value));
                    }}
                  >
                    {developers.map((dev) => (
                      <option key={dev.id} value={dev.id}>
                        {dev.username}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={async () => {
                      await handleAssignDeveloper(
                        issue.id,
                        selectedDeveloperId!,
                      );
                      setSelectedIssueId(null);
                    }}
                  >
                    Confirm
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="pagination">
          <button
            onClick={() => setCurrentPage((prev) => prev - 1)}
            disabled={currentPage === 0}
          >
            Previous
          </button>
          <span>
            Page {currentPage + 1} of {Math.max(totalPages, 1)}
          </span>
          <button
            onClick={() => setCurrentPage((prev) => prev + 1)}
            disabled={currentPage >= totalPages - 1}
          >
            Next
          </button>
        </div>

        <div className="add-issue-form">
          <h3>New Issue</h3>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Issue title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <input
              type="text"
              placeholder="Issue description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="TO_DO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="DONE">Done</option>
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
            <button type="submit">Create Issue</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default IssuesPage;
