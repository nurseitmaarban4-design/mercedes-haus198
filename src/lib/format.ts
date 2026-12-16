const nf = new Intl.NumberFormat('ru-RU');
export const formatNumber = (n: number) => nf.format(n);
export const formatYears = (from: number, to: number) => (from === to ? `${from}` : `${from} — ${to}`);
