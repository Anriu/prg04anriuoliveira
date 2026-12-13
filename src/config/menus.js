/**
 * Menu de cada perfil, igual ao protótipo. "curto" é o rótulo das abas no celular.
 * As rotas seguem o controle de acesso da API: cada perfil só vê o que pode usar.
 */
export const NOMES_PERFIL = {
  ADMIN: 'Administração',
  MAESTRO: 'Maestro',
  MONITOR: 'Monitor',
  MUSICO: 'Músico',
  ALUNO: 'Aluno',
};

const conta = { rota: '/app/conta', rotulo: 'Minha conta', curto: 'Conta', icone: 'user' };

export const MENUS = {
  ADMIN: [
    { rota: '/app', rotulo: 'Painel', curto: 'Painel', icone: 'home' },
    { rota: '/app/usuarios', rotulo: 'Usuários', curto: 'Usuários', icone: 'shield' },
    { rota: '/app/pessoas', rotulo: 'Pessoas', curto: 'Pessoas', icone: 'users' },
    { rota: '/app/instrumentos', rotulo: 'Instrumentos', curto: 'Instr.', icone: 'music' },
    { rota: '/app/materiais', rotulo: 'Materiais', curto: 'Materiais', icone: 'package' },
    { rota: '/app/fardamento', rotulo: 'Fardamento', curto: 'Farda', icone: 'shirt' },
    { rota: '/app/repertorio', rotulo: 'Repertório', curto: 'Repert.', icone: 'file' },
    { rota: '/app/apresentacoes', rotulo: 'Apresentações', curto: 'Agenda', icone: 'calendar' },
    { rota: '/app/escola', rotulo: 'Escola', curto: 'Escola', icone: 'graduation' },
    { rota: '/app/opinioes', rotulo: 'Opiniões dos alunos', curto: 'Opiniões', icone: 'message' },
    conta,
  ],
  MAESTRO: [
    { rota: '/app', rotulo: 'Painel', curto: 'Painel', icone: 'home' },
    { rota: '/app/repertorio', rotulo: 'Repertório', curto: 'Repert.', icone: 'file' },
    { rota: '/app/apresentacoes', rotulo: 'Apresentações', curto: 'Agenda', icone: 'calendar' },
    { rota: '/app/musicos', rotulo: 'Músicos', curto: 'Músicos', icone: 'users' },
    { rota: '/app/escola', rotulo: 'Escola', curto: 'Escola', icone: 'graduation' },
    { rota: '/app/opinioes', rotulo: 'Opiniões dos alunos', curto: 'Opiniões', icone: 'message' },
    conta,
  ],
  MONITOR: [
    { rota: '/app', rotulo: 'Painel', curto: 'Painel', icone: 'home' },
    { rota: '/app/turma', rotulo: 'Minha turma', curto: 'Turma', icone: 'users' },
    { rota: '/app/aulas', rotulo: 'Aulas', curto: 'Aulas', icone: 'clipboard' },
    { rota: '/app/partes', rotulo: 'Partituras do naipe', curto: 'Partituras', icone: 'file' },
    { rota: '/app/entregas', rotulo: 'Entregas de material', curto: 'Entregas', icone: 'package' },
    { rota: '/app/opinioes', rotulo: 'Opiniões do naipe', curto: 'Opiniões', icone: 'message' },
    conta,
  ],
  MUSICO: [
    { rota: '/app', rotulo: 'Início', curto: 'Início', icone: 'home' },
    { rota: '/app/partes', rotulo: 'Minhas partituras', curto: 'Partituras', icone: 'file' },
    { rota: '/app/agenda', rotulo: 'Agenda', curto: 'Agenda', icone: 'calendar' },
    { rota: '/app/entregas', rotulo: 'Meu material', curto: 'Material', icone: 'package' },
    conta,
  ],
  ALUNO: [
    { rota: '/app', rotulo: 'Início', curto: 'Início', icone: 'home' },
    { rota: '/app/licoes', rotulo: 'Lições', curto: 'Lições', icone: 'book' },
    { rota: '/app/partes', rotulo: 'Partituras liberadas', curto: 'Partituras', icone: 'file' },
    { rota: '/app/opiniao', rotulo: 'Enviar opinião', curto: 'Opinião', icone: 'message' },
    conta,
  ],
};
