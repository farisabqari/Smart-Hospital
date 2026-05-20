import { ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-react';
import { TableSkeleton } from './ui/Skeleton';

export default function DataTable({ columns, data, loading, sortBy, descending, onSort, onRowClick }) {
  if (loading) return <TableSkeleton rows={5} cols={columns.length} />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-100">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 text-left text-xs font-semibold text-[#7e7e7e] uppercase tracking-wider ${col.sortable ? 'cursor-pointer hover:text-[#25282b] select-none' : ''}`}
                onClick={() => col.sortable && onSort?.(col.key)}
              >
                <div className="flex items-center gap-1">
                  {col.label}
                  {col.sortable && (
                    sortBy === col.key ? (
                      descending ? <ChevronDown size={14} /> : <ChevronUp size={14} />
                    ) : <ChevronsUpDown size={14} className="opacity-50" />
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data.map((row, i) => (
            <tr
              key={row.id || i}
              onClick={() => onRowClick?.(row)}
              className="hover:bg-[#f2f2f2] transition-colors cursor-pointer"
            >
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 text-sm text-[#25282b] whitespace-nowrap">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-[#7e7e7e]">
                No data found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
