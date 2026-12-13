/** Textos e opções da área da escola. */
export const TIPOS_OBSERVACAO = [
  { valor: 'AULA', rotulo: 'Aula' },
  { valor: 'COMPORTAMENTO', rotulo: 'Comportamento' },
  { valor: 'MATERIAL', rotulo: 'Material' },
  { valor: 'OUTRO', rotulo: 'Outro' },
];
export const rotuloObservacao = (t) => TIPOS_OBSERVACAO.find((x) => x.valor === t)?.rotulo ?? t;

export const CRITERIOS = [
  ['leitura', 'Leitura'],
  ['ritmo', 'Ritmo'],
  ['afinacao', 'Afinação'],
  ['sonoridade', 'Sonoridade'],
  ['postura', 'Postura'],
  ['disciplina', 'Disciplina'],
];

export const mediaDiagnostico = (d) => {
  const notas = CRITERIOS.map(([c]) => d[c]).filter((n) => typeof n === 'number');
  return notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : 0;
};

const nota = (v) => (v && (Number(v) < 1 || Number(v) > 5) ? 'De 1 a 5.' : null);

export const CAMPOS_OBSERVACAO = [
  { nome: 'data', rotulo: 'Data', tipo: 'data', meia: true },
  { nome: 'tipo', rotulo: 'Tipo', tipo: 'select', meia: true, opcoes: TIPOS_OBSERVACAO, padrao: 'AULA' },
  { nome: 'texto', rotulo: 'Observação', tipo: 'textarea', obrigatorio: true },
];

export const CAMPOS_DIAGNOSTICO = [
  { nome: 'data', rotulo: 'Data', tipo: 'data' },
  ...CRITERIOS.map(([nome, rotulo]) => ({ nome, rotulo: `${rotulo} (1 a 5)`, tipo: 'numero', obrigatorio: true, meia: true, min: 1, max: 5, padrao: '3', validar: nota })),
  { nome: 'proximosPassos', rotulo: 'Próximos passos', tipo: 'textarea' },
  { nome: 'prontoParaBanda', rotulo: 'Pronto para entrar na banda', tipo: 'booleano' },
];
