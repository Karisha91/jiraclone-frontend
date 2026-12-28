import { useOutletContext } from "react-router-dom";
import type { Workspace } from "../services/WorkspaceService";
import { getUserIdFromToken, getUserRoleFromToken } from "../utils/auth";

/** The project that a page belongs to, when its address does not say it. */
export interface PagePlace {
  path: string;
  projectId: number;
}

/** What the frame gives to the pages inside it. */
export interface Frame {
  /** The open workspace. Null while it loads. */
  workspace: Workspace | null;
  showProject: (place: PagePlace) => void;
}

/** The people who can be assigned: the owner and the members. */
const peopleOf = ({ owner, members }: Workspace) => [
  members.find((member) => member.id === owner.id) ?? { ...owner, avatarUrl: null },
  ...members.filter((member) => member.id !== owner.id),
];

export function useFrame() {
  const { workspace, showProject } = useOutletContext<Frame>();
  return {
    workspace,
    showProject,
    people: workspace ? peopleOf(workspace) : [],
    /** May delete projects and issues. The server checks it too. */
    isManager: workspace !== null && (workspace.owner.id === getUserIdFromToken() || getUserRoleFromToken() === "ADMIN"),
  };
}
