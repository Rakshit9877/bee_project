export const SYMPTOM_OPTIONS = [
  { value: 'chestPain', label: 'Chest pain', weight: 9, level: 'high' },
  { value: 'breathingDifficulty', label: 'Difficulty breathing', weight: 9, level: 'high' },
  { value: 'severeBleeding', label: 'Severe bleeding', weight: 8, level: 'high' },
  { value: 'highFever', label: 'High fever', weight: 7, level: 'medium' },
  { value: 'severeAbdominalPain', label: 'Abdominal pain', weight: 6, level: 'medium' },
  { value: 'suspectedFracture', label: 'Suspected fracture', weight: 6, level: 'medium' },
  { value: 'persistentVomiting', label: 'Persistent vomiting', weight: 5, level: 'medium' },
  { value: 'severeHeadache', label: 'Severe headache', weight: 3, level: 'medium' },
  { value: 'soreThroat', label: 'Sore throat', weight: 2, level: 'low' },
  { value: 'coldCough', label: 'Cold / cough', weight: 2, level: 'low' },
  { value: 'minorCutsBruises', label: 'Minor cuts', weight: 1, level: 'low' },
  { value: 'fatigue', label: 'Fatigue', weight: 1, level: 'low' }
];

export const VITAL_FLAG_OPTIONS = [
  { value: 'breathingDifficulty', label: 'Difficulty breathing at rest' },
  { value: 'chestPain', label: 'Chest pain or tightness' },
  { value: 'highFever', label: 'High fever' },
  { value: 'severeBleeding', label: 'Uncontrolled bleeding' },
  { value: 'faintingDizziness', label: 'Fainting or dizziness' },
  { value: 'rapidHeartbeat', label: 'Rapid heartbeat' }
];

export const DURATION_LABELS = {
  lt1h: 'Under 1 hr',
  '1to6h': '1-6 hrs',
  '6to24h': '6-24 hrs',
  gt24h: '24+ hrs'
};

const SYMPTOM_WEIGHTS = {
  chestPain: 9,
  breathingDifficulty: 9,
  severeBleeding: 8,
  highFever: 7,
  severeAbdominalPain: 6,
  suspectedFracture: 6,
  persistentVomiting: 5,
  severeHeadache: 3,
  soreThroat: 2,
  coldCough: 2,
  minorCutsBruises: 1,
  fatigue: 1
};

const DURATION_BONUS = {
  lt1h: 10,
  '1to6h': 6,
  '6to24h': 3,
  gt24h: 0
};

export function symptomLabel(key) {
  const found = SYMPTOM_OPTIONS.find((item) => item.value === key);
  return found ? found.label : key;
}

export function vitalLabel(key) {
  const found = VITAL_FLAG_OPTIONS.find((item) => item.value === key);
  return found ? found.label : key;
}

export function explainScore(formData) {
  let baseScore = 0;
  formData.symptoms.forEach((symp) => {
    if (SYMPTOM_WEIGHTS[symp]) {
      baseScore += SYMPTOM_WEIGHTS[symp];
    }
  });

  const severityFactor = 1 + formData.severity / 10;
  const durationBonus = DURATION_BONUS[formData.duration] || 0;
  const vitalFlagBonus = (formData.vitalFlags || []).length * 15;

  let textBonus = 0;
  if (formData.additionalInfo) {
    const lower = formData.additionalInfo.toLowerCase();
    const keywords = ['pain', 'blood', 'emergency', 'severe', 'faint', 'crash', 'unconscious', 'bleeding'];
    keywords.forEach((word) => {
      if (lower.includes(word)) textBonus += 2;
    });
    textBonus = Math.min(textBonus, 10);
  }

  const total = Math.round((baseScore * severityFactor + durationBonus + vitalFlagBonus + textBonus) * 10) / 10;

  return {
    baseScore,
    severityFactor: severityFactor.toFixed(1),
    durationBonus,
    vitalFlagBonus,
    textBonus,
    total
  };
}

export function formatRelativeTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleDateString();
}

export function formatDate(dateString) {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}
