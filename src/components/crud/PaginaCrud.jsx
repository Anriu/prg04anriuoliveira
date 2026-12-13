/**
 * Tela de lista com cadastro, edição e exclusão, montada por configuração.
 * Segue o layout do protótipo: busca e botão "Novo" no topo, filtros em chips, tabela e paginação.
 *
 * O componente cuida de carregar, filtrar, abrir o formulário e excluir; cada tela só
 * descreve colunas, campos e como montar o corpo para a API.
 */
import { useCallback, useState } from 'react';
import PropTypes from 'prop-types';
import { BotaoIcone, Botao, Busca, Carregando, EstadoErro, EstadoVazio, Filtros, Paginacao, Tabela, useToast } from '../ui';
import ConfirmarExclusao from '../ConfirmarExclusao';
import FormGenerico from './FormGenerico';
import useDados from '../../hooks/useDados';
import useListaLocal from '../../hooks/useListaLocal';

function PaginaCrud({
  api,
  listar,
  carregarAux,
  nome,
  plural,
  feminino = false,
  icone = 'search',
  filtros,
  combinaFiltro,
  textoBusca,
  colunas,
  campos,
  paraCorpo = (corpo) => corpo,
  podeEditar = true,
  podeExcluir = true,
  podeCriar,
  acoesExtras,
  textoExclusao,
  rotuloItem,
  larguraForm,
  topo,
  porPagina = 8,
}) {
  const avisar = useToast();
  const novoNome = `${feminino ? 'Nova' : 'Novo'} ${nome}`;
  const { dados, carregando, erro, recarregar } = useDados(async () => {
    const [itens, aux] = await Promise.all([listar ? listar() : api.listar(), carregarAux ? carregarAux() : Promise.resolve({})]);
    return { itens, aux };
  });
  const [editando, setEditando] = useState(null);
  const [excluindo, setExcluindo] = useState(null);

  const lista = useListaLocal(
    dados?.itens,
    useCallback((i, f) => (combinaFiltro ? combinaFiltro(i, f) : true), [combinaFiltro]),
    useCallback((i) => textoBusca(i), [textoBusca]),
    porPagina,
  );

  const todasColunas = [...colunas.map((c) => ({ ...c, render: c.render ? (i) => c.render(i, dados.aux) : undefined }))];
  if (podeEditar || podeExcluir || acoesExtras) {
    todasColunas.push({
      titulo: 'Ações',
      acoes: true,
      render: (i) => (
        <>
          {acoesExtras?.(i, { recarregar, aux: dados.aux })}
          {podeEditar && <BotaoIcone icone="edit" titulo={`Editar ${rotuloItem(i)}`} onClick={() => setEditando(i)} />}
          {podeExcluir && <BotaoIcone icone="trash" titulo={`Excluir ${rotuloItem(i)}`} perigo onClick={() => setExcluindo(i)} />}
        </>
      ),
    });
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
        <Busca valor={lista.busca} aoMudar={lista.setBusca} placeholder={`Buscar ${plural}`} />
        {(podeCriar ?? podeEditar) && (
          <Botao icone="plus" onClick={() => setEditando({})}>
            {novoNome}
          </Botao>
        )}
      </div>
      {filtros && <Filtros opcoes={filtros} valor={lista.filtro} aoMudar={lista.setFiltro} />}
      {dados && topo?.(dados, recarregar)}

      {carregando && !dados && <Carregando />}
      {erro && <EstadoErro erro={erro} aoTentar={recarregar} />}
      {dados && (
        <>
          <Tabela colunas={todasColunas} linhas={lista.visiveis} vazio={<EstadoVazio icone={icone} titulo={`${feminino ? 'Nenhuma' : 'Nenhum'} ${nome} ${feminino ? 'encontrada' : 'encontrado'}`} />} />
          <Paginacao pagina={lista.pagina} totalPaginas={lista.totalPaginas} mostrando={lista.visiveis.length} total={lista.total} nome={plural} aoMudar={lista.setPagina} />
        </>
      )}

      {editando && dados && (
        <FormGenerico
          titulo={editando.id ? `Editar ${nome}` : novoNome}
          campos={campos}
          item={editando}
          aux={dados.aux}
          largura={larguraForm}
          aoFechar={() => setEditando(null)}
          salvar={(corpo, novo) => {
            const final = paraCorpo(corpo, editando, dados.aux);
            return novo ? api.salvar(final) : api.atualizar({ ...final, id: editando.id });
          }}
          aoSalvar={(_, novo) => {
            setEditando(null);
            avisar(novo ? 'Cadastrado' : 'Alterações salvas');
            recarregar();
          }}
        />
      )}
      <ConfirmarExclusao
        item={excluindo ? rotuloItem(excluindo) : undefined}
        descricao={textoExclusao}
        aoFechar={() => setExcluindo(null)}
        aoConfirmar={async () => {
          await api.excluir(excluindo.id);
          avisar('Excluído');
          recarregar();
        }}
      />
    </>
  );
}

PaginaCrud.propTypes = {
  api: PropTypes.object.isRequired,
  listar: PropTypes.func,
  carregarAux: PropTypes.func,
  nome: PropTypes.string.isRequired,
  plural: PropTypes.string.isRequired,
  feminino: PropTypes.bool,
  icone: PropTypes.string,
  filtros: PropTypes.array,
  combinaFiltro: PropTypes.func,
  textoBusca: PropTypes.func.isRequired,
  colunas: PropTypes.array.isRequired,
  campos: PropTypes.array.isRequired,
  paraCorpo: PropTypes.func,
  podeEditar: PropTypes.bool,
  podeExcluir: PropTypes.bool,
  podeCriar: PropTypes.bool,
  acoesExtras: PropTypes.func,
  textoExclusao: PropTypes.string,
  rotuloItem: PropTypes.func.isRequired,
  larguraForm: PropTypes.number,
  topo: PropTypes.func,
  porPagina: PropTypes.number,
};
export default PaginaCrud;
