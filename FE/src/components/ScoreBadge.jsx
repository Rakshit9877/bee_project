function ScoreBadge({ score }) {
  let badgeClass = 'badge-routine';
  if (score >= 30) badgeClass = 'badge-emergency';
  else if (score >= 15) badgeClass = 'badge-urgent';

  return (
    <span className={`badge ${badgeClass}`}>
      Score: {Number(score).toFixed(1)}
    </span>
  );
}

export default ScoreBadge;
