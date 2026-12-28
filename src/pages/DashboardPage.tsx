import { useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button, EmptyState, IssueRow, LoadingRows, PageHeader, PRIORITIES, ProjectRow, StatusSummary, type Status } from "../design-system/components";
import { useFrame } from "../components/frame";
import WorkspaceError from "../components/WorkspaceError";
import { useLoad } from "../hooks/useLoad";
import { getAllIssuesByWorkspaceId, type Issue } from "../services/IssueService";
import { getAllProjectsByWorkspaceId } from "../services/ProjectService";
import { getUsernameFromToken } from "../utils/auth";

const MOST_ASSIGNED = 5;

const count = (issues: Issue[], status: Status) => issues.filter((issue) => issue.status === status).length;
const amount = (number: number, word: string) => `${number} ${word}${number === 1 ? "" : "s"}`;
/** The most urgent first, then the newest. */
const byUrgency = (a: Issue, b: Issue) => PRIORITIES.indexOf(b.priority) - PRIORITIES.indexOf(a.priority) || b.id - a.id;

function DashboardPage() {
  const workspaceId = Number(useParams<{ workspaceId: string }>().workspaceId);
  const projectsHref = `/workspace/${workspaceId}/projects`;
  const navigate = useNavigate();
  const { isManager } = useFrame();
  const username = getUsernameFromToken();
  const { data, error, retry } = useLoad(
    useCallback(async () => {
      const [projects, issues] = await Promise.all([getAllProjectsByWorkspaceId(workspaceId), getAllIssuesByWorkspaceId(workspaceId)]);
      return { projects: projects.sort((a, b) => a.id - b.id), issues };
    }, [workspaceId]),
  );

  if (!data) {
    return (
      <>
        <PageHeader title="Dashboard" />
        {error ? <WorkspaceError error={error} what="the dashboard" onRetry={retry} /> : <div className="jc-dash"><LoadingRows rows={5} /></div>}
      </>
    );
  }

  const { projects, issues } = data;
  const assigned = issues.filter((issue) => issue.assigneeUsername === username && issue.status !== "DONE").sort(byUrgency);
  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="jc-dash">
        <p className="jc-hello">
          Welcome back, {username}.{" "}
          {projects.length > 0 && <span>{amount(issues.length, "issue")} across {amount(projects.length, "project")}.</span>}
        </p>
        {projects.length === 0 ? (
          <EmptyState
            text="No projects yet"
            action={isManager && <Button variant="primary" icon="plus" onClick={() => navigate(projectsHref, { state: { newProject: true } })}>New project</Button>}
          />
        ) : (
          <>
            <StatusSummary
              counts={{
                TO_DO: count(issues, "TO_DO"),
                IN_PROGRESS: count(issues, "IN_PROGRESS"),
                IN_REVIEW: count(issues, "IN_REVIEW"),
                DONE: count(issues, "DONE"),
              }}
            />
            <div className="jc-dash__lists">
              <section aria-labelledby="assigned">
                <div className="jc-listhead"><h2 id="assigned">Assigned to you</h2>{assigned.length > 0 && `${assigned.length} open`}</div>
                {assigned.slice(0, MOST_ASSIGNED).map((issue) => <IssueRow key={issue.id} issue={issue} href={`/issues/${issue.id}`} />)}
                {assigned.length === 0 && <EmptyState text="No open issues" />}
              </section>
              <section aria-labelledby="projects">
                <div className="jc-listhead"><h2 id="projects">Projects</h2><Link to={projectsHref}>View all</Link></div>
                {projects.map((project) => {
                  const own = issues.filter((issue) => issue.projectId === project.id);
                  return (
                    <ProjectRow
                      key={project.id}
                      name={project.projectName}
                      href={`${projectsHref}/${project.id}/issues`}
                      done={count(own, "DONE")}
                      total={own.length}
                    />
                  );
                })}
              </section>
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default DashboardPage;
