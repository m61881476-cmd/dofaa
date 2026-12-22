/** الوقت دلوقتي. ?at=2026-12-22T12:30 بيعرض التطبيق كله كأن الوقت ده، للتجربة */
const at = typeof location === 'undefined' ? NaN : Date.parse(new URLSearchParams(location.search).get('at') ?? '');
const t0 = Date.now();
export const nowMs = () => (Number.isNaN(at) ? Date.now() : at + (Date.now() - t0));
export const now = () => new Date(nowMs());
