/**
 * Admin > Usuários: contas de acesso (CRUD em /usuarios).
 * Ativar/desativar é feito direto na tabela; o cadeado redefine a senha.
 * Aceita ?novo={pessoaId} para abrir o cadastro já com a pessoa escolhida.
 */
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Avatar, Badge, BotaoIcone, Botao, Busca, Carregando, EstadoErro, EstadoVazio, Filtros, Paginacao, Tabela, Toggle, useToast } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import ConfirmarExclusao from '../../../components/ConfirmarExclusao';
import FormUsuario from './FormUsuario';
import PedidosCadastro from './PedidosCadastro';
import { api } from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import useDados from '../../../hooks/useDados';
import useListaLocal from '../../../hooks/useListaLocal';
import { instrumentosApi, pessoasApi, textoDoErro, usuariosApi } from '../../../services/crud';
import { BADGE_PERFIL, tipoPessoa } from '../../../config/pessoas';
import estilos from './Lista.module.css';

const FILTROS = ['todos', 'ADMIN', 'MAESTRO', 'MONITOR', 'MUSICO', 'ALUNO'].map((v) => ({ valor: v, rotulo: v === 'todos' ? 'Todos' : v }));

/** Corpo do PUT a partir de um usuário da lista (sem senha: a API mantém a atual). */
const corpoDe = (u, mudancas = {}) => ({ id: u.id, login: u.login, perfil: u.perfil, pessoaId: u.pessoa?.id ?? null, ativo: u.ativo, ...mudancas });

function Usuarios() {
  const avisar = useToast();
  const { sessao } = useAuth();
  const [parametros, setParametros] = useSearchParams();
  const { dados, carregando, erro, recarregar } = useDados(async () => {
    const [usuarios, pessoas, instrumentos, pedidos] = await Promise.all([
      usuariosApi.listar('login,asc'),
      pessoasApi.listar('nome,asc'),
      instrumentosApi.listar('nome,asc'),
      api.get('/pedidoscadastro/findall?size=100&sort=criadoEm,asc').then((p) => p.content),
    ]);
    return { usuarios, pessoas, instrumentos, pedidos, porId: new Map(pessoas.map((p) => [p.id, p])) };
  });
  const [editando, setEditando] = useState(null);
  const [excluindo, setExcluindo] = useState(null);

  // Vindo de Pessoas: abre o cadastro com a pessoa já escolhida.
  useEffect(() => {
    const novo = parametros.get('novo');
    if (novo && dados) {
      setEditando({ pessoaInicial: Number(novo) });
      setParametros({}, { replace: true });
    }
  }, [parametros, dados, setParametros]);

  const lista = useListaLocal(
    dados?.usuarios,
    useCallback((u, f) => u.perfil === f, []),
    useCallback((u) => `${u.login} ${u.pessoa?.nome ?? 'Administração'}`, []),
  );

  const alternarAtivo = async (u, ativo) => {
    try {
      await usuariosApi.atualizar(corpoDe(u, { ativo }));
      avisar(ativo ? 'Conta ativada' : 'Conta desativada');
      recarregar();
    } catch (e) {
      avisar(textoDoErro(e), 'erro');
    }
  };

  const funcao = (u) => {
    if (!u.pessoa) return '—';
    const p = dados.porId.get(u.pessoa.id);
    return p?.naipe || tipoPessoa(u.pessoa.tipo).rotulo;
  };

  const colunas = [
    {
      titulo: 'Nome',
      render: (u) => (
        <span className={estilos.nomeComAvatar}>
          <Avatar nome={u.pessoa?.nome ?? 'Administração'} tamanho={34} />
          {u.pessoa?.nome ?? 'Administração'}
        </span>
      ),
    },
    { titulo: 'Login', campo: 'login' },
    { titulo: 'Perfil', render: (u) => <Badge tipo={BADGE_PERFIL[u.perfil]}>{u.perfil}</Badge> },
    { titulo: 'Naipe / função', render: funcao },
    {
      titulo: 'Ativo',
      render: (u) => <Toggle ligado={u.ativo} aoMudar={(v) => alternarAtivo(u, v)} desabilitado={u.id === sessao.usuarioId} rotulo={undefined} />,
    },
    {
      titulo: 'Ações',
      acoes: true,
      render: (u) => (
        <>
          <BotaoIcone icone="edit" titulo={`Editar ${u.login}`} onClick={() => setEditando({ usuario: u })} />
          <BotaoIcone icone="lock" titulo={`Redefinir senha de ${u.login}`} onClick={() => setEditando({ usuario: u, soSenha: true })} />
          {u.id !== sessao.usuarioId && <BotaoIcone icone="trash" titulo={`Excluir ${u.login}`} perigo onClick={() => setExcluindo(u)} />}
        </>
      ),
    },
  ];

  return (
    <>
      <Cabecalho titulo="Usuários" subtitulo="Contas de acesso e perfis">
        <Busca valor={lista.busca} aoMudar={lista.setBusca} />
        <Botao icone="plus" onClick={() => setEditando({})}>
          Novo usuário
        </Botao>
      </Cabecalho>
      <Filtros opcoes={FILTROS} valor={lista.filtro} aoMudar={lista.setFiltro} />

      {carregando && !dados && <Carregando />}
      {erro && <EstadoErro erro={erro} aoTentar={recarregar} />}
      {dados && (
        <>
          <PedidosCadastro pedidos={dados.pedidos} pessoas={dados.pessoas} usuarios={dados.usuarios} instrumentos={dados.instrumentos} aoMudar={recarregar} />
          <Tabela colunas={colunas} linhas={lista.visiveis} vazio={<EstadoVazio icone="shield" titulo="Nenhum usuário encontrado" />} />
          <Paginacao pagina={lista.pagina} totalPaginas={lista.totalPaginas} mostrando={lista.visiveis.length} total={lista.total} nome="usuários" aoMudar={lista.setPagina} />
        </>
      )}

      {editando && dados && (
        <FormUsuario
          {...editando}
          pessoas={dados.pessoas}
          usuarios={dados.usuarios}
          aoFechar={() => setEditando(null)}
          aoSalvar={(texto) => {
            setEditando(null);
            avisar(texto);
            recarregar();
          }}
        />
      )}
      <ConfirmarExclusao
        item={excluindo?.login}
        descricao="A pessoa perde o acesso ao sistema. O cadastro dela em Pessoas continua."
        aoFechar={() => setExcluindo(null)}
        aoConfirmar={async () => {
          await usuariosApi.excluir(excluindo.id);
          avisar('Usuário excluído');
          recarregar();
        }}
      />
    </>
  );
}

export default Usuarios;
