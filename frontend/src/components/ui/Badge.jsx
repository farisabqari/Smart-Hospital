const colorMap = {
  Scheduled: 'bg-blue-50 text-blue-700 border-blue-200',
  Completed: 'bg-green-50 text-green-700 border-green-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
  NoShow: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  InProgress: 'bg-purple-50 text-purple-700 border-purple-200',
  Waiting: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  Skipped: 'bg-gray-50 text-gray-700 border-gray-200',
  Male: 'bg-blue-50 text-blue-700 border-blue-200',
  Female: 'bg-pink-50 text-pink-700 border-pink-200',
  Active: 'bg-green-50 text-green-700 border-green-200',
  Inactive: 'bg-gray-50 text-gray-700 border-gray-200',
  Admin: 'bg-purple-50 text-purple-700 border-purple-200',
  Doctor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  Receptionist: 'bg-amber-50 text-amber-700 border-amber-200',
  Paid: 'bg-green-50 text-green-700 border-green-200',
  Pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  Overdue: 'bg-red-50 text-red-700 border-red-200',
  Refunded: 'bg-blue-50 text-blue-700 border-blue-200',
  Available: 'bg-green-50 text-green-700 border-green-200',
  Occupied: 'bg-red-50 text-red-700 border-red-200',
  Maintenance: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  Critical: 'bg-red-50 text-red-700 border-red-200',
  High: 'bg-orange-50 text-orange-700 border-orange-200',
  Medium: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  Low: 'bg-green-50 text-green-700 border-green-200',
  InTreatment: 'bg-purple-50 text-purple-700 border-purple-200',
  Admitted: 'bg-blue-50 text-blue-700 border-blue-200',
  Discharged: 'bg-green-50 text-green-700 border-green-200',
};

export default function Badge({ children, variant, className = '' }) {
  const color = colorMap[variant || children] || 'bg-[#f2f2f2] text-[#7e7e7e] border-gray-100';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${color} ${className}`}>
      {children}
    </span>
  );
}
