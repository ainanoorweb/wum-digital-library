const toInt = (ip: string): number | null => {
  const m = ip.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const o = m.slice(1).map(Number);
  return o.some((n) => n > 255) ? null : ((o[0] << 24) | (o[1] << 16) | (o[2] << 8) | o[3]) >>> 0;
};
export const isIpv4 = (ip: string) => toInt(ip) !== null;

/** True when an IPv4 address falls in one of the CIDR ranges. */
export function ipInRanges(ip: string, ranges: readonly string[]): boolean {
  const n = toInt(ip);
  if (n === null) return false;
  return ranges.some((range) => {
    const [base, bits = '32'] = range.split('/');
    const b = toInt(base);
    if (b === null) return false;
    const mask = Number(bits) === 0 ? 0 : (~0 << (32 - Number(bits))) >>> 0;
    return (n & mask) >>> 0 === (b & mask) >>> 0;
  });
}
