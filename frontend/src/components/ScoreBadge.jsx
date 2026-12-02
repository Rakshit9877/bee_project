function ScoreBadge({ score }) {
  let badgeClass = 'bg-green-100 text-green-800 border-green-300';
  let label = 'Routine';

  if (score >= 30) {
    badgeClass = 'bg-red-100 text-red-800 border-red-300';
    label = 'Critical';
  } else if (score >= 15) {
    badgeClass = 'bg-orange-100 text-orange-800 border-orange-300';
    label = 'Urgent';
  }

  return (
    <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded border ${badgeClass}`}>
      {label}: {Number(score).toFixed(1)}
    </span>
  );
}

export default ScoreBadge;
