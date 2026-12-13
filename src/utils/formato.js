/** Formatação de datas e números no padrão brasileiro. A API manda datas como "AAAA-MM-DD". */

/** "2026-12-24" → Date local (sem o fuso deslocar o dia). */
export function paraData(texto) {
  if (!texto) return null;
  const [a, m, d] = String(texto).slice(0, 10).split('-').map(Number);
  return new Date(a, m - 1, d);
}

/** "2026-12-24" → "24/12/2026". */
export const dataCurta = (texto) => (texto ? paraData(texto).toLocaleDateString('pt-BR') : '—');

/** "2026-12-24" → "qui, 24/12". */
export function dataComDia(texto) {
  if (!texto) return '—';
  const d = paraData(texto);
  const dia = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
  return `${dia}, ${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`;
}

/** "19:30:00" → "19h30". */
export function hora(texto) {
  if (!texto) return '';
  const [h, m] = String(texto).split(':');
  return m === '00' ? `${h}h` : `${h}h${m}`;
}

/** Data de hoje em "AAAA-MM-DD" (para campos de data). */
export function hojeIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** true se a data (AAAA-MM-DD) for hoje ou depois. */
export const ehFutura = (texto) => texto && String(texto).slice(0, 10) >= hojeIso();

/** Dinheiro: 1500 → "R$ 1.500,00". */
export const reais = (v) => (v === null || v === undefined ? '—' : Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }));

/** Nome de enum da API em texto: "POT_POURRI" → "Pot pourri". */
export function enumTexto(v) {
  if (!v) return '—';
  const t = String(v).replace(/_/g, ' ').toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
