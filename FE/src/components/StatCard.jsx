function StatCard({ label, value, color, align = 'center' }) {
  return (
    <div className="stat-card" style={{ textAlign: align, padding: '18px' }}>
      <div
        className="stat-label"
        style={{ marginBottom: '6px' }}
      >
        {label}
      </div>
      <div
        className="stat-value"
        style={{
          fontSize: '1.8rem',
          color: color || 'var(--primary)'
        }}
      >
        {value}
      </div>
    </div>
  );
}

export default StatCard;
