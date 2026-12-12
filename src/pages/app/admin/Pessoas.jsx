/**
 * Admin > Pessoas: maestro, monitores, músicos e alunos (CRUD em /pessoas).
 * Depois de cadastrar alguém sem login, a tela oferece criar o acesso na hora.
 */
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Badge, BotaoIcone, Botao, Busca, Carregando, EstadoErro, EstadoVazio, Filtros, Paginacao, Tabela, useToast } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import ConfirmarExclusao from '../../../components/ConfirmarExclusao';
import FormPessoa from './FormPessoa';
import useDados from '../../../hooks/useDados';
import useListaLocal from '../../../hooks/useListaLocal';
import { instrumentosApi, pessoasApi, usuariosApi } from '../../../services/crud';
import { TIPOS_PESSOA, tipoPessoa } from '../../../config/pessoas';
import estilos from './Lista.module.css';

const FILTROS = [{ valor: 'todos', rotulo: 'Todos' }, ...TIPOS_PESSOA.map((t) => ({ valor: t.valor, rotulo: t.plural }))];

function Pessoas() {
  const avisar = useToast();
  const navegar = useNavigate();
  const { dados, carregando, erro, recarregar } = useDados(async () => {
    const [pessoas, usuarios, instrumentos] = await Promise.all([pessoasApi.listar('nome,asc'), usuariosApi.listar(), instrumentosApi.listar('nome,asc')]);
    return { pessoas, comLogin: new Set(usuarios.filter((u) => u.pessoa).map((u) => u.pessoa.id)), instrumentos };
  });
  const [editando, setEditando] = useState(null);
  const [excluindo, setExcluindo] = useState(null);

  const lista = useListaLocal(
    dados?.pessoas,
    useCallback((p, f) => p.tipo === f, []),
    useCallback((p) => `${p.nome} ${p.instrumento?.nome ?? ''} ${p.naipe ?? ''} ${p.matricula ?? ''}`, []),
  );

  const aoSalvar = (pessoa, nova) => {
    setEditando(null);
    recarregar();
    avisar(nova ? `${pessoa.nome} cadastrado(a)` : 'Dados atualizados');
    if (nova) navegar(`/app/usuarios?novo=${pessoa.id}`);
  };

  const colunas = [
    {
      titulo: 'Nome',
      render: (p) => (
        <span className={estilos.nomeComAvatar}>
          <Avatar nome={p.nome} tamanho={34} />
          {p.nome}
        </span>
      ),
    },
    { titulo: 'Tipo', render: (p) => <Badge tipo={tipoPessoa(p.tipo).badge}>{tipoPessoa(p.tipo).rotulo}</Badge> },
    { titulo: 'Instrumento', render: (p) => p.instrumento?.nome ?? '—' },
    { titulo: 'Naipe', render: (p) => p.naipe || '—' },
    { titulo: 'Matrícula', render: (p) => p.matricula || '—' },
    { titulo: 'Acesso', render: (p) => (dados.comLogin.has(p.id) ? <Badge tipo="sucesso">Com login</Badge> : <Badge>Sem login</Badge>) },
    {
      titulo: 'Ações',
      acoes: true,
      render: (p) => (
        <>
          {!dados.comLogin.has(p.id) && <BotaoIcone icone="lock" titulo={`Criar login de ${p.nome}`} onClick={() => navegar(`/app/usuarios?novo=${p.id}`)} />}
          <BotaoIcone icone="edit" titulo={`Editar ${p.nome}`} onClick={() => setEditando(p)} />
          <BotaoIcone icone="trash" titulo={`Excluir ${p.nome}`} perigo onClick={() => setExcluindo(p)} />
        </>
      ),
    },
  ];

  return (
    <>
      <Cabecalho titulo="Pessoas" subtitulo="Maestro, monitores, músicos e alunos">
        <Busca valor={lista.busca} aoMudar={lista.setBusca} />
        <Botao icone="plus" onClick={() => setEditando({})}>
          Nova pessoa
        </Botao>
      </Cabecalho>
      <Filtros opcoes={FILTROS} valor={lista.filtro} aoMudar={lista.setFiltro} />

      {carregando && !dados && <Carregando />}
      {erro && <EstadoErro erro={erro} aoTentar={recarregar} />}
      {dados && (
        <>
          <Tabela colunas={colunas} linhas={lista.visiveis} vazio={<EstadoVazio icone="users" titulo="Ninguém encontrado" texto="Cadastre a primeira pessoa no botão Nova pessoa." />} />
          <Paginacao pagina={lista.pagina} totalPaginas={lista.totalPaginas} mostrando={lista.visiveis.length} total={lista.total} nome="pessoas" aoMudar={lista.setPagina} />
        </>
      )}

      {editando && dados && <FormPessoa pessoa={editando} pessoas={dados.pessoas} instrumentos={dados.instrumentos} aoFechar={() => setEditando(null)} aoSalvar={aoSalvar} />}
      <ConfirmarExclusao
        item={excluindo?.nome}
        descricao="A pessoa sai do cadastro. Se ela tiver login, exclua o usuário antes."
        aoFechar={() => setExcluindo(null)}
        aoConfirmar={async () => {
          await pessoasApi.excluir(excluindo.id);
          avisar('Pessoa excluída');
          recarregar();
        }}
      />
    </>
  );
}

export default Pessoas;
