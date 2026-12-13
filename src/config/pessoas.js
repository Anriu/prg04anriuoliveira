/** Tipos de pessoa da API e o perfil de acesso que cada um recebe. */
export const TIPOS_PESSOA = [
  { valor: 'Aluno', rotulo: 'Aluno', plural: 'Alunos', perfil: 'ALUNO', badge: 'aviso' },
  { valor: 'Musico', rotulo: 'Músico', plural: 'Músicos', perfil: 'MUSICO', badge: 'neutro' },
  { valor: 'Monitor', rotulo: 'Monitor', plural: 'Monitores', perfil: 'MONITOR', badge: 'sucesso' },
  { valor: 'Maestro', rotulo: 'Maestro', plural: 'Maestro', perfil: 'MAESTRO', badge: 'info' },
];

export const tipoPessoa = (valor) => TIPOS_PESSOA.find((t) => t.valor === valor) ?? { rotulo: valor, badge: 'neutro' };

export const BADGE_PERFIL = { ADMIN: 'perigo', MAESTRO: 'info', MONITOR: 'sucesso', MUSICO: 'neutro', ALUNO: 'aviso' };

/** Sugestões de naipe. O campo é livre, mas precisa bater com o naipe das partituras (ex.: "Clarinetes"). */
export const NAIPES = ['Flautas', 'Clarinetes', 'Saxofones', 'Trompetes', 'Trombones', 'Bombardinos', 'Tubas', 'Trompas', 'Percussão'];
