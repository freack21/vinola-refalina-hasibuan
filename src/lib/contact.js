// "0895 0653 4108", "+62 895…", "62895…" -> "62895…"
export const waNumber = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return digits;
};

export const waLink = (raw) => `https://wa.me/${waNumber(raw)}`;
