import { Avatar } from './Avatar';
import { EmptyState } from './EmptyState';

export interface AuditLogEntry {
  id: number;
  username: string;
  /** The API's action, such as ISSUE_CREATED. Any new action still gets a readable label. */
  action: string;
  entityName: string;
  entityId: number;
  /** Ready to show: "Dec 28, 11:32". */
  time: string;
}

export interface AuditLogTableProps {
  entries: AuditLogEntry[];
}

function readable(action: string) {
  const words = action.toLowerCase().replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function tone(action: string) {
  if (/DELETED|REMOVED/.test(action)) return 'jc-dot jc-dot--removed';
  if (/CREATED|ADDED/.test(action)) return 'jc-dot jc-dot--added';
  return 'jc-dot';
}

export function AuditLogTable({ entries }: AuditLogTableProps) {
  if (!entries.length) return <EmptyState text="No matching log entries" />;
  return (
    <div className="jc-tablewrap">
      <table className="jc-table">
        <thead>
          <tr><th scope="col">User</th><th scope="col">Action</th><th scope="col" className="jc-table__wide">Item</th><th scope="col">Item ID</th><th scope="col">Time</th></tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id}>
              <th scope="row"><span className="jc-person"><Avatar name={entry.username} />{entry.username}</span></th>
              <td className="jc-table__quiet"><span className={tone(entry.action)} />{readable(entry.action)}</td>
              <td className="jc-table__wrap">{entry.entityName}</td>
              <td className="jc-table__quiet">{entry.entityId}</td>
              <td className="jc-table__quiet">{entry.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
