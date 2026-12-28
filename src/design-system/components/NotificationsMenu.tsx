import { Button } from './Button';
import { EmptyState } from './EmptyState';

export interface NotificationItem {
  id: number;
  message: string;
  /** Ready to show: "5 minutes ago". Leave out if it is not known. */
  time?: string;
  read: boolean;
}

export interface NotificationsMenuProps {
  items: NotificationItem[];
  onOpen: (item: NotificationItem) => void;
  onReadAll: () => void;
  onClose: () => void;
}

export function NotificationsMenu({ items, onOpen, onReadAll, onClose }: NotificationsMenuProps) {
  return (
    <section className="jc-popover jc-notes" aria-label="Notifications" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="jc-notes__head">
        <h2>Notifications</h2>
        {items.some((n) => !n.read) && <Button variant="quiet" onClick={onReadAll}>Mark all as read</Button>}
      </div>
      {items.length === 0 && <EmptyState text="You have no notifications" />}
      {items.map((item) => (
        <button key={item.id} type="button" className={item.read ? 'jc-notes__item' : 'jc-notes__item is-unread'} onClick={() => onOpen(item)}>
          <span>{item.message}{!item.read && <span className="jc-sr"> (unread)</span>}</span>
          {item.time && <span className="jc-notes__time">{item.time}</span>}
        </button>
      ))}
    </section>
  );
}
