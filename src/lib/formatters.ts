export function formatINR(value: number, decimals = 2): string {
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return value < 0 ? `-₹${formatted}` : `₹${formatted}`;
}

export function formatSignedINR(value: number, decimals = 2): string {
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  if (value > 0) return `+₹${formatted}`;
  if (value < 0) return `-₹${formatted}`;
  return `₹${formatted}`;
}

export function formatNumberIN(value: number, decimals = 2): string {
  return value.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatCr(crValue: number): string {
  if (crValue >= 100000) {
    return `₹${(crValue / 100000).toFixed(2)} L Cr`;
  }
  return `₹${crValue.toLocaleString('en-IN')} Cr`;
}

export function formatVolume(vol: number): string {
  if (vol >= 10000000) return `${(vol / 10000000).toFixed(2)} Cr`;
  if (vol >= 100000) return `${(vol / 100000).toFixed(2)} L`;
  if (vol >= 1000) return `${(vol / 1000).toFixed(1)} K`;
  return String(vol);
}

export function formatTimeShort(ms: number): string {
  const d = new Date(ms);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function formatDateShort(ms: number): string {
  const d = new Date(ms);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
