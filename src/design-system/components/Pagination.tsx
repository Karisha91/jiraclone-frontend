import { Button } from './Button';

export interface PaginationProps {
  /** Starts at 0, like the API. */
  page: number;
  totalPages: number;
  onPage: (page: number) => void;
}

export function Pagination({ page, totalPages, onPage }: PaginationProps) {
  if (totalPages < 2) return null;
  return (
    <nav className="jc-pagination" aria-label="Pages">
      <span>Page {page + 1} of {totalPages}</span>
      <Button variant="quiet" disabled={page === 0} onClick={() => onPage(page - 1)}>Previous</Button>
      <Button variant="quiet" disabled={page + 1 >= totalPages} onClick={() => onPage(page + 1)}>Next</Button>
    </nav>
  );
}
