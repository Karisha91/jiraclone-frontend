import { useEffect, useState } from "react";
import MembersTable from "./MembersTable";
import {
  type MemberSummary,
  getWorkspace,
  removeMember,
  addMemberToWorkspace,
} from "../services/WorkspaceService";
import { useParams } from "react-router-dom";
import "./MembersPage.css";
import AddMemberForm from "./AddMemberForm";
import toast from 'react-hot-toast';
import { errorMessage } from "../services/api";
import { useConfirm } from "../hooks/useConfirm";

function MembersPage() {
  const [members, setMembers] = useState<MemberSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const { workspaceId } = useParams<{ workspaceId: string }>();



  const [ask, confirmDialog] = useConfirm();

  const handleRemoveMember = async (username: string) => {
    try {
      await removeMember(Number(workspaceId), username);
      toast.success("Member removed from workspace!")
      setMembers((prev) =>
        prev.filter((member) => member.username !== username),
      );
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    }
  };

  const handleAddMember = async (username: string): Promise<boolean> => {
    try {
      const data = await addMemberToWorkspace(
        Number(workspaceId),
        username,
      );
      setMembers((prev) => [...prev, data]);
      toast.success(`${username} added to workspace!`)
      return true;
    } catch (error: unknown) {
      toast.error(errorMessage(error));
      return false;
    }
  };

  useEffect(() => {
    getWorkspace(Number(workspaceId)).then((data) => {
      setMembers(data.members);
    }).catch((error) => toast.error(errorMessage(error)))
      .finally(() => setLoading(false));
  }, [workspaceId]);

  return (
    <div className="members-page-container">
      {confirmDialog}
      <div className="members-page-header">
        <h1>Members</h1>
      </div>
      {loading && <p className="members-page-empty">Loading...</p>}
      <div className="members-page-section">
        <h2>Members</h2>
        <MembersTable onRemove={(username) => ask({
          title: `Remove ${username}?`,
          text: "They can no longer open this workspace.",
          confirmLabel: "Remove member",
          onConfirm: () => handleRemoveMember(username),
        })} members={members} />
      </div>
      <AddMemberForm addMember={handleAddMember} />
    </div>
);
}

export default MembersPage;
