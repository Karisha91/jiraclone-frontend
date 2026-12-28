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
  /** The open workspace. Null while it loads, or when it could not be loaded. */
  workspace: Workspace | null;
  /** Why it could not be loaded. */
  error: unknown;
  /** Loads the workspace again. What is on the screen stays until the answer is there. */
  reload: () => void;
  /** Changes the open workspace on the screen, after the server has saved it. */
  change: (change: (workspace: Workspace) => Workspace) => void;
  showProject: (place: PagePlace) => void;
}

/** The people who can be assigned: the owner, then the members by name. The server sends them in no fixed order. */
export const peopleOf = ({ owner, members }: Workspace) => [
  members.find((member) => member.id === owner.id) ?? owner,
  ...members.filter((member) => member.id !== owner.id).sort((a, b) => a.username.localeCompare(b.username)),
];

export function useFrame() {
  const frame = useOutletContext<Frame>();
  const { workspace } = frame;
  const isOwner = workspace !== null && workspace.owner.id === getUserIdFromToken();
  return {
    ...frame,
    people: workspace ? peopleOf(workspace) : [],
    /** May delete projects and issues. The server checks it too. */
    isManager: isOwner || (workspace !== null && getUserRoleFromToken() === "ADMIN"),
    /** Changes and deletes the workspace, and chooses its members. */
    isOwner,
  };
}
