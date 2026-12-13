/**
 * Admin/Maestro > Escola: visão geral das aulas, diagnósticos e observações de todos os monitores,
 * alunos indicados para a banda e o cadastro da trilha de teoria.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, BotaoIcone } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import Abas from '../../../components/crud/Abas';
import PaginaCrud from '../../../components/crud/PaginaCrud';
import { useAuth } from '../../../context/AuthContext';
import { aulasApi, diagnosticosApi, licoesApi, observacoesApi } from '../../../services/crud';
import { NIVEIS } from '../../../services/teoriaService';
import { dataCurta, hora } from '../../../utils/formato';
import { CAMPOS_DIAGNOSTICO, CAMPOS_OBSERVACAO, mediaDiagnostico, rotuloObservacao } from './constantes';

const ABAS = [
  { valor: 'aulas', rotulo: 'Aulas' },
  { valor: 'diagnosticos', rotulo: 'Diagnósticos' },
  { valor: 'observacoes', rotulo: 'Observações' },
  { valor: 'teoria', rotulo: 'Trilha de teoria' },
];

export const CAMPOS_LICAO = [
  { nome: 'ordem', rotulo: 'Posição na trilha', tipo: 'numero', obrigatorio: true, meia: true, min: 1 },
  { nome: 'nivel', rotulo: 'Nível', tipo: 'select', obrigatorio: true, meia: true, opcoes: Object.entries(NIVEIS).map(([valor, rotulo]) => ({ valor, rotulo })), padrao: 'INICIANTE' },
  { nome: 'titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true, meia: true },
  { nome: 'minutosLeitura', rotulo: 'Minutos de leitura', tipo: 'numero', meia: true, min: 1, padrao: '10' },
  {
    nome: 'conteudo',
    rotulo: 'Conteúdo',
    tipo: 'textarea',
    obrigatorio: true,
    dica: 'Linha em branco separa parágrafos. "## " cria subtítulo, "- " cria item de lista e "::exemplo Título | 2/4" mostra uma pauta.',
  },
  { nome: 'publicada', rotulo: 'Publicada (aparece no site)', tipo: 'booleano' },
];

function Escola() {
  const { sessao } = useAuth();
  const navegar = useNavigate();
  const admin = sessao.perfil === 'ADMIN';
  const [aba, setAba] = useState('aulas');

  return (
    <>
      <Cabecalho titulo="Escola" subtitulo="Aulas, avaliações dos alunos e trilha de teoria" />
      <Abas abas={ABAS} ativa={aba} aoMudar={setAba} />

      {aba === 'aulas' && (
        <PaginaCrud
          api={aulasApi}
          listar={() => aulasApi.listar('data,desc')}
          nome="aula"
        feminino
          plural="aulas"
          icone="clipboard"
          textoBusca={(a) => `${a.titulo} ${a.monitor?.nome ?? ''}`}
          rotuloItem={(a) => a.titulo}
          podeCriar={false}
          podeEditar={false}
          podeExcluir={admin}
          textoExclusao="A chamada da aula também é apagada."
          acoesExtras={(a) => <BotaoIcone icone="clipboard" titulo={`Ver chamada de ${a.titulo}`} onClick={() => navegar(`/app/aulas/${a.id}`)} />}
          colunas={[
            { titulo: 'Data', render: (a) => `${dataCurta(a.data)}${a.horarioInicio ? ` · ${hora(a.horarioInicio)}` : ''}` },
            { titulo: 'Aula', render: (a) => <strong style={{ fontWeight: 500 }}>{a.titulo}</strong> },
            { titulo: 'Monitor', render: (a) => a.monitor?.nome ?? '—' },
            { titulo: 'Atividades', render: (a) => `${(a.atividades ?? []).filter((x) => x.concluida).length}/${a.atividades?.length ?? 0}` },
          ]}
          campos={[]}
        />
      )}

      {aba === 'diagnosticos' && (
        <PaginaCrud
          api={diagnosticosApi}
          listar={() => diagnosticosApi.listar('data,desc')}
          nome="diagnóstico"
          plural="diagnósticos"
          icone="chart"
          filtros={[
            { valor: 'todos', rotulo: 'Todos' },
            { valor: 'prontos', rotulo: 'Prontos para a banda' },
          ]}
          combinaFiltro={(d) => d.prontoParaBanda}
          textoBusca={(d) => `${d.aluno?.nome ?? ''} ${d.avaliador?.login ?? ''}`}
          rotuloItem={(d) => `o diagnóstico de ${d.aluno?.nome ?? 'aluno'}`}
          podeCriar={false}
          colunas={[
            { titulo: 'Data', render: (d) => dataCurta(d.data) },
            { titulo: 'Aluno', render: (d) => <strong style={{ fontWeight: 500 }}>{d.aluno?.nome}</strong> },
            { titulo: 'Média', render: (d) => mediaDiagnostico(d).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) },
            { titulo: 'Avaliador', render: (d) => d.avaliador?.login ?? '—' },
            { titulo: 'Banda', render: (d) => (d.prontoParaBanda ? <Badge tipo="sucesso">Pronto</Badge> : <Badge>Ainda não</Badge>) },
          ]}
          campos={CAMPOS_DIAGNOSTICO}
          paraCorpo={(c, item) => ({ ...c, alunoId: item.aluno?.id })}
        />
      )}

      {aba === 'observacoes' && (
        <PaginaCrud
          api={observacoesApi}
          listar={() => observacoesApi.listar('data,desc')}
          nome="observação"
        feminino
          plural="observações"
          icone="message"
          textoBusca={(o) => `${o.aluno?.nome ?? ''} ${o.texto}`}
          rotuloItem={(o) => `a observação sobre ${o.aluno?.nome ?? 'aluno'}`}
          podeCriar={false}
          colunas={[
            { titulo: 'Data', render: (o) => dataCurta(o.data) },
            { titulo: 'Aluno', render: (o) => <strong style={{ fontWeight: 500 }}>{o.aluno?.nome}</strong> },
            { titulo: 'Tipo', render: (o) => <Badge>{rotuloObservacao(o.tipo)}</Badge> },
            { titulo: 'Observação', render: (o) => o.texto },
            { titulo: 'Autor', render: (o) => o.autor?.login ?? '—' },
          ]}
          campos={CAMPOS_OBSERVACAO}
          paraCorpo={(c, item) => ({ ...c, alunoId: item.aluno?.id })}
        />
      )}

      {aba === 'teoria' && (
        <PaginaCrud
          api={licoesApi}
          listar={() => licoesApi.listar('ordem,asc')}
          nome="lição"
        feminino
          plural="lições"
          icone="book"
          textoBusca={(l) => l.titulo}
          rotuloItem={(l) => l.titulo}
          larguraForm={720}
          textoExclusao="Lição com questões ou tentativas de alunos não pode ser excluída. Despublique em vez de excluir."
          acoesExtras={(l) => <BotaoIcone icone="clipboard" titulo={`Questões de ${l.titulo}`} onClick={() => navegar(`/app/teoria/${l.id}`)} />}
          colunas={[
            { titulo: 'Nº', campo: 'ordem' },
            { titulo: 'Lição', render: (l) => <strong style={{ fontWeight: 500 }}>{l.titulo}</strong> },
            { titulo: 'Nível', render: (l) => NIVEIS[l.nivel] ?? l.nivel },
            { titulo: 'Leitura', render: (l) => `${l.minutosLeitura ?? '—'} min` },
            { titulo: 'Site', render: (l) => (l.publicada ? <Badge tipo="sucesso">Publicada</Badge> : <Badge>Rascunho</Badge>) },
          ]}
          campos={CAMPOS_LICAO}
        />
      )}
    </>
  );
}

export default Escola;
