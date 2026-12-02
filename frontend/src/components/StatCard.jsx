function StatCard({ label, value, colorClass = 'text-gray-900 dark:text-white' }) {
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
      <div className="text-xs uppercase font-semibold text-gray-500 dark:text-gray-400">
        {label}
      </div>
      <div className={`text-2xl font-bold mt-1 ${colorClass}`}>
        {value}
      </div>
    </div>
  );
}

export default StatCard;
