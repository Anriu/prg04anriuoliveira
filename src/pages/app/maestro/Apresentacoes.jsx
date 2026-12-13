/** Maestro/Admin > Apresentações: data, local, músicos escalados e repertório (na ordem em que será tocado). */
import { Badge } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import PaginaCrud from '../../../components/crud/PaginaCrud';
import { apresentacoesApi, partiturasApi, pessoasApi } from '../../../services/crud';
import { dataComDia, ehFutura, hora } from '../../../utils/formato';

function Apresentacoes() {
  return (
    <>
      <Cabecalho titulo="Apresentações" subtitulo="Agenda da banda, músicos escalados e repertório" />
      <PaginaCrud
        api={apresentacoesApi}
        listar={() => apresentacoesApi.listar('data,desc')}
        carregarAux={async () => {
          const [pessoas, partituras] = await Promise.all([pessoasApi.listar('nome,asc'), partiturasApi.listar('nome,asc')]);
          return { musicos: pessoas.filter((p) => p.tipo === 'Musico' || p.tipo === 'Monitor'), partituras };
        }}
        nome="apresentação"
        feminino
        plural="apresentações"
        icone="calendar"
        filtros={[
          { valor: 'todos', rotulo: 'Todas' },
          { valor: 'proximas', rotulo: 'Próximas' },
          { valor: 'passadas', rotulo: 'Passadas' },
        ]}
        combinaFiltro={(a, f) => (f === 'proximas' ? ehFutura(a.data) : !ehFutura(a.data))}
        textoBusca={(a) => `${a.local} ${a.descricao ?? ''}`}
        rotuloItem={(a) => `a apresentação em ${a.local}`}
        larguraForm={680}
        colunas={[
          {
            titulo: 'Data',
            render: (a) => (
              <span>
                <strong style={{ fontWeight: 500 }}>{dataComDia(a.data)}</strong>
                {a.horario && <small className="texto-secundario"> · {hora(a.horario)}</small>}
              </span>
            ),
          },
          { titulo: 'Local', render: (a) => a.local },
          { titulo: 'Descrição', render: (a) => a.descricao || '—' },
          { titulo: 'Músicos', render: (a) => `${a.musicos?.length ?? 0}` },
          { titulo: 'Repertório', render: (a) => `${a.repertorio?.length ?? 0} músicas` },
          { titulo: 'Situação', render: (a) => (ehFutura(a.data) ? <Badge tipo="sucesso">Próxima</Badge> : <Badge>Realizada</Badge>) },
        ]}
        campos={[
          { nome: 'data', rotulo: 'Data', tipo: 'data', obrigatorio: true, meia: true },
          { nome: 'horario', rotulo: 'Horário', tipo: 'hora', meia: true },
          { nome: 'local', rotulo: 'Local', tipo: 'texto', obrigatorio: true, sugestoes: ['Praça da Matriz', 'Igreja Matriz', 'Coreto'] },
          { nome: 'descricao', rotulo: 'Descrição', tipo: 'textarea' },
          {
            nome: 'partituraIds',
            rotulo: 'Repertório (clique na ordem em que será tocado)',
            tipo: 'multiselect',
            opcoes: (aux) => aux.partituras.map((p) => ({ valor: String(p.id), rotulo: p.nome })),
            deItem: (a) => (a.repertorio ?? []).map((p) => p.id),
            vazio: 'Cadastre partituras no Repertório.',
          },
          {
            nome: 'musicoIds',
            rotulo: 'Músicos escalados',
            tipo: 'multiselect',
            opcoes: (aux) => aux.musicos.map((m) => ({ valor: String(m.id), rotulo: m.nome })),
            deItem: (a) => (a.musicos ?? []).map((m) => m.id),
            vazio: 'Cadastre músicos em Pessoas.',
          },
        ]}
      />
    </>
  );
}

export default Apresentacoes;
