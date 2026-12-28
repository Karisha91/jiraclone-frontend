
export interface LoadingRowsProps {
  rows?: number;
  /** row: for tables and lists. card: for the board and projects. */
  shape?: 'row' | 'card';
}

export function LoadingRows({ rows = 3, shape = 'row' }: LoadingRowsProps) {
  return (
    <div className="jc-loading" role="status">
      <span className="jc-sr">Loading</span>
      {Array.from({ length: rows }, (_, i) => <span key={i} className={`jc-loading__${shape}`} />)}
    </div>
  );
}
