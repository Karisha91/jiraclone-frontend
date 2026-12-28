import { Link } from 'react-router-dom';
import { IconButton } from './IconButton';

export interface ProjectCardProps {
  name: string;
  href: string;
  /** Titles of the newest issues. Three are shown. */
  issues: string[];
  /** Leave out for people who may not delete. */
  onDelete?: () => void;
}

export function ProjectCard({ name, href, issues, onDelete }: ProjectCardProps) {
  return (
    <article className="jc-projectcard">
      <div className="jc-projectcard__head">
        <h2><Link to={href}>{name}</Link></h2>
        {onDelete && <IconButton icon="trash" label={`Delete ${name}`} onClick={onDelete} />}
      </div>
      {issues.length ? (
        <ul>{issues.slice(0, 3).map((title, i) => <li key={i}>{title}</li>)}</ul>
      ) : (
        <p>No issues yet</p>
      )}
    </article>
  );
}
