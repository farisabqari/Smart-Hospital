import { useState, useEffect, useCallback } from 'react';
import { activityLogService } from '../services/activityLogService';
import DataTable from '../components/DataTable';
import Pagination from '../components/ui/Pagination';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';

const actionColors = {
  Login: 'blue',
  Create: 'green',
  Update: 'amber',
  Delete: 'red',
};

export default function ActivityLogPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 20;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await activityLogService.getAll({ page, pageSize });
      setData(res.items);
      setTotalCount(res.totalCount);
    } catch (err) {
      console.error('Failed to load activity logs');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'userName', label: 'User' },
    { key: 'action', label: 'Action', render: (r) => <Badge variant={actionColors[r.action] || 'gray'}>{r.action}</Badge> },
    { key: 'entityType', label: 'Entity' },
    { key: 'details', label: 'Details', render: (r) => <span className="text-[#7e7e7e]">{r.details}</span> },
    { key: 'timestamp', label: 'Timestamp', render: (r) => new Date(r.timestamp).toLocaleString() },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">Activity Logs</h1>
        <p className="text-[#7e7e7e] text-sm mt-1">Audit trail of system activities</p>
      </div>

      <Card>
        <DataTable columns={columns} data={data} loading={loading} />
        <Pagination page={page} totalPages={Math.ceil(totalCount / pageSize)} totalCount={totalCount} onPageChange={setPage} />
      </Card>
    </div>
  );
}
