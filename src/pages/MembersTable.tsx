import "./MembersTable.css";
import { Avatar } from "../design-system/components";
import type { MemberSummary } from "../services/WorkspaceService";


function MembersTable({ members, onRemove }: { members: MemberSummary[], onRemove: (username: string ) => void }) {
  return (
    <table className="members-table">
      <thead>
        <tr>
          <th>Avatar</th>
          <th>Username</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {members.map((member: MemberSummary) => (
          <tr key={member.id}>
            <td>
              <Avatar name={member.username} src={member.avatarUrl} size={32} />
            </td>
            <td>{member.username}</td>
            <td>
              <button className="remove-member-btn" onClick={() => onRemove(member.username)}>Remove</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default MembersTable;
