/** Monitor > Aulas: planos de aula do monitor (GET /aulas/minhas). Cada aula abre o plano e a chamada. */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, BotaoIcone, Botao, Carregando, EstadoErro, EstadoVazio, Filtros, Tabela, useToast } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import ConfirmarExclusao from '../../../components/ConfirmarExclusao';
import FormAula from './FormAula';
import useDados from '../../../hooks/useDados';
import { api } from '../../../services/api';
import { aulasApi } from '../../../services/crud';
import { dataComDia, ehFutura, hora } from '../../../utils/formato';

const FILTROS = [
  { valor: 'proximas', rotulo: 'Próximas' },
  { valor: 'passadas', rotulo: 'Já dadas' },
  { valor: 'todos', rotulo: 'Todas' },
];

function Aulas() {
  const navegar = useNavigate();
  const avisar = useToast();
  const { dados, carregando, erro, recarregar } = useDados(() => api.get('/aulas/minhas'));
  const [filtro, setFiltro] = useState('proximas');
  const [editando, setEditando] = useState(null);
  const [excluindo, setExcluindo] = useState(null);

  const visiveis = (dados ?? [])
    .filter((a) => filtro === 'todos' || (filtro === 'proximas' ? ehFutura(a.data) : !ehFutura(a.data)))
    .sort((a, b) => (filtro === 'proximas' ? a.data.localeCompare(b.data) : b.data.localeCompare(a.data)));

  return (
    <>
      <Cabecalho titulo="Aulas" subtitulo="Plano de cada aula e chamada da turma">
        <Botao icone="plus" onClick={() => setEditando({})}>
          Nova aula
        </Botao>
      </Cabecalho>
      <Filtros opcoes={FILTROS} valor={filtro} aoMudar={setFiltro} />
      {carregando && !dados && <Carregando />}
      {erro && <EstadoErro erro={erro} aoTentar={recarregar} />}
      {dados && (
        <Tabela
          linhas={visiveis}
          vazio={<EstadoVazio icone="clipboard" titulo={filtro === 'proximas' ? 'Nenhuma aula marcada' : 'Nenhuma aula aqui'} texto="Planeje a próxima aula no botão Nova aula." />}
          colunas={[
            {
              titulo: 'Data',
              render: (a) => (
                <span>
                  <strong style={{ fontWeight: 500 }}>{dataComDia(a.data)}</strong>
                  {a.horarioInicio && <small className="texto-secundario"> · {hora(a.horarioInicio)}</small>}
                </span>
              ),
            },
            { titulo: 'Aula', render: (a) => a.titulo },
            { titulo: 'Objetivo', render: (a) => a.objetivo || '—' },
            {
              titulo: 'Atividades',
              render: (a) => {
                const total = a.atividades?.length ?? 0;
                const feitas = (a.atividades ?? []).filter((x) => x.concluida).length;
                return total ? <Badge tipo={feitas === total ? 'sucesso' : 'neutro'}>{`${feitas}/${total}`}</Badge> : '—';
              },
            },
            {
              titulo: 'Ações',
              acoes: true,
              render: (a) => (
                <>
                  <BotaoIcone icone="clipboard" titulo={`Abrir aula e chamada de ${a.titulo}`} onClick={() => navegar(`/app/aulas/${a.id}`)} />
                  <BotaoIcone icone="edit" titulo={`Editar ${a.titulo}`} onClick={() => setEditando(a)} />
                  <BotaoIcone icone="trash" titulo={`Excluir ${a.titulo}`} perigo onClick={() => setExcluindo(a)} />
                </>
              ),
            },
          ]}
        />
      )}
      {editando && (
        <FormAula
          aula={editando}
          aoFechar={() => setEditando(null)}
          aoSalvar={(salva, nova) => {
            setEditando(null);
            avisar(nova ? 'Aula criada' : 'Aula atualizada');
            if (nova) navegar(`/app/aulas/${salva.id}`);
            else recarregar();
          }}
        />
      )}
      <ConfirmarExclusao
        item={excluindo?.titulo}
        descricao="A chamada desta aula também é apagada."
        aoFechar={() => setExcluindo(null)}
        aoConfirmar={async () => {
          await aulasApi.excluir(excluindo.id);
          avisar('Aula excluída');
          recarregar();
        }}
      />
    </>
  );
}

export default Aulas;
