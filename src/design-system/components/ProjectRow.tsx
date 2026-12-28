import { Link } from 'react-router-dom';

export interface ProjectRowProps {
  name: string;
  href: string;
  done: number;
  total: number;
}

export function ProjectRow({ name, href, done, total }: ProjectRowProps) {
  return (
    <Link className="jc-row" to={href}>
      <span className="jc-row__title">{name}</span>
      {total > 0 && <span className="jc-progress" aria-hidden="true"><span style={{ width: `${(100 * done) / total}%` }} /></span>}
      <span className="jc-row__count">{total ? `${done} of ${total} done` : 'No issues'}</span>
    </Link>
  );
}
