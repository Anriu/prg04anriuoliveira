/** Questões do exercício de uma lição (com gabarito). Só a equipe vê esta tela. */
import { Link, useParams } from 'react-router-dom';
import Cabecalho from '../../../components/Cabecalho';
import PaginaCrud from '../../../components/crud/PaginaCrud';
import { Carregando } from '../../../components/ui';
import useDados from '../../../hooks/useDados';
import { api } from '../../../services/api';
import { licoesApi, questoesApi } from '../../../services/crud';

const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F'];

function Questoes() {
  const { id } = useParams();
  const { dados: licao } = useDados(() => licoesApi.buscar(id), [id]);
  if (!licao) return <Carregando />;

  const alternativa = (n) => ({
    nome: `alt${n}`,
    rotulo: `Alternativa ${LETRAS[n]}`,
    tipo: 'texto',
    obrigatorio: n < 2,
    meia: true,
    deItem: (q) => q.alternativas?.[n],
  });

  return (
    <>
      <p style={{ fontSize: 13, marginBottom: 8 }}>
        <Link to="/app/escola">Escola</Link> / Trilha de teoria
      </p>
      <Cabecalho titulo={`Questões · ${licao.titulo}`} subtitulo="De 2 a 6 alternativas. O aluno vê a explicação depois de responder." />
      <PaginaCrud
        api={questoesApi}
        listar={() => api.get(`/questoes/findbylicao/${id}`)}
        nome="questão"
        feminino
        plural="questões"
        icone="clipboard"
        textoBusca={(q) => q.enunciado}
        rotuloItem={(q) => `a questão ${q.ordem ?? ''}`}
        larguraForm={680}
        colunas={[
          { titulo: 'Nº', render: (q) => q.ordem ?? '—' },
          { titulo: 'Enunciado', render: (q) => q.enunciado },
          { titulo: 'Resposta', render: (q) => `${LETRAS[q.respostaCorreta]} · ${q.alternativas?.[q.respostaCorreta] ?? ''}` },
        ]}
        campos={[
          { nome: 'ordem', rotulo: 'Ordem', tipo: 'numero', meia: true, min: 1 },
          {
            nome: 'respostaCorreta',
            rotulo: 'Alternativa correta',
            tipo: 'select',
            obrigatorio: true,
            meia: true,
            opcoes: (_, f) => LETRAS.map((l, i) => ({ valor: String(i), rotulo: l })).filter((_o, i) => f[`alt${i}`]?.trim()),
          },
          { nome: 'enunciado', rotulo: 'Enunciado', tipo: 'textarea', obrigatorio: true },
          ...[0, 1, 2, 3, 4, 5].map(alternativa),
          { nome: 'explicacao', rotulo: 'Explicação', tipo: 'textarea' },
        ]}
        paraCorpo={(c) => {
          // Alternativas vazias no meio são puladas; a resposta certa acompanha a nova posição.
          const preenchidas = [0, 1, 2, 3, 4, 5].filter((n) => c[`alt${n}`]);
          return {
            licaoId: Number(id),
            ordem: c.ordem,
            enunciado: c.enunciado,
            alternativas: preenchidas.map((n) => c[`alt${n}`]),
            respostaCorreta: preenchidas.indexOf(Number(c.respostaCorreta)),
            explicacao: c.explicacao,
          };
        }}
      />
    </>
  );
}

export default Questoes;
