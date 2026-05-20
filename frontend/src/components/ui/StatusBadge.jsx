import Badge from './Badge';

export default function StatusBadge({ status }) {
  return <Badge variant={status}>{status}</Badge>;
}
