/** Monitor > Minha turma: alunos que ele acompanha (GET /minhaconta/alunos). Cada aluno abre a ficha. */
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar, BotaoIcone, Busca, Carregando, EstadoErro, EstadoVazio, Paginacao, Tabela } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import useDados from '../../../hooks/useDados';
import useListaLocal from '../../../hooks/useListaLocal';
import { api } from '../../../services/api';

function Turma() {
  const navegar = useNavigate();
  const { dados, carregando, erro, recarregar } = useDados(() => api.get('/minhaconta/alunos'));
  const lista = useListaLocal(dados, useCallback(() => true, []), useCallback((a) => `${a.nome} ${a.instrumento?.nome ?? ''} ${a.matricula ?? ''}`, []), 10);

  return (
    <>
      <Cabecalho titulo="Minha turma" subtitulo={dados ? `${dados.length} ${dados.length === 1 ? 'aluno' : 'alunos'}` : 'Alunos que você acompanha'}>
        <Busca valor={lista.busca} aoMudar={lista.setBusca} />
      </Cabecalho>
      {carregando && !dados && <Carregando />}
      {erro && <EstadoErro erro={erro} aoTentar={recarregar} />}
      {dados && (
        <>
          <Tabela
            linhas={lista.visiveis}
            vazio={<EstadoVazio icone="users" titulo="Nenhum aluno na sua turma" texto="A administração liga os alunos a você no cadastro de Pessoas." />}
            colunas={[
              {
                titulo: 'Aluno',
                render: (a) => (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 12, fontWeight: 500 }}>
                    <Avatar nome={a.nome} tamanho={34} />
                    {a.nome}
                  </span>
                ),
              },
              { titulo: 'Instrumento', render: (a) => a.instrumento?.nome ?? '—' },
              { titulo: 'Matrícula', render: (a) => a.matricula || '—' },
              { titulo: 'Ações', acoes: true, render: (a) => <BotaoIcone icone="eye" titulo={`Abrir ficha de ${a.nome}`} onClick={() => navegar(`/app/turma/${a.id}`)} /> },
            ]}
          />
          <Paginacao pagina={lista.pagina} totalPaginas={lista.totalPaginas} mostrando={lista.visiveis.length} total={lista.total} nome="alunos" aoMudar={lista.setPagina} />
        </>
      )}
    </>
  );
}

export default Turma;
