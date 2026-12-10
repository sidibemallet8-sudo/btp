export function formatFcfa(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'Non renseigné';
  }
  return `${new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(amount)} FCFA`;
}

export function formatAreaSqm(area: number | null | undefined): string {
  if (area === null || area === undefined || Number.isNaN(area)) {
    return 'Non renseignée';
  }
  return `${new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 2,
  }).format(area)} m²`;
}

export function formatShortDate(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}
