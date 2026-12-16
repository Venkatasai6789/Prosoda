export function getInitials(name?: string, fallbackId?: string): string {
  if (name && name.trim()) {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }
  if (fallbackId) {
    const cleaned = fallbackId.replace(/^APR-?/i, '');
    return cleaned.slice(0, 2).toUpperCase() || 'PT';
  }
  return 'PT';
}

const AVATAR_PALETTES = [
  { bg: '#EEF0FF', color: '#5145E8' }, // Indigo
  { bg: '#E0F2FE', color: '#0284C7' }, // Sky
  { bg: '#ECFDF5', color: '#059669' }, // Emerald
  { bg: '#FEF3C7', color: '#D97706' }, // Amber
  { bg: '#FDF2F8', color: '#DB2777' }, // Pink/Rose
  { bg: '#F3E8FF', color: '#9333EA' }, // Purple
  { bg: '#E0E7FF', color: '#4F46E5' }, // Violet
];

export function getAvatarColor(seed: string): { bg: string; color: string } {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_PALETTES.length;
  return AVATAR_PALETTES[index];
}

export function getDevelopmentalStage(years: number, months: number): {
  label: string;
  stage: 'toddler' | 'early' | 'school';
  pillClass: string;
} {
  const totalMonths = years * 12 + months;
  if (totalMonths < 48) {
    return {
      label: 'Toddler (2–3y)',
      stage: 'toddler',
      pillClass: 'pill-toddler',
    };
  } else if (totalMonths < 72) {
    return {
      label: 'Early Childhood (4–5y)',
      stage: 'early',
      pillClass: 'pill-early',
    };
  } else {
    return {
      label: 'School Age (6+y)',
      stage: 'school',
      pillClass: 'pill-school',
    };
  }
}

export function formatAge(years: number, months: number): string {
  if (months === 0) return `${years}y`;
  return `${years}y ${months}m`;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}
