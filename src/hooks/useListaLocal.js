/**
 * Filtro, busca e paginação feitos na própria tela, sobre uma lista já carregada.
 *
 * @param {object[]} itens lista completa.
 * @param {(item: object, filtro: string) => boolean} combinaFiltro regra do filtro em chips.
 * @param {(item: object) => string} textoBusca texto onde a busca procura.
 * @param {number} porPagina itens por página.
 */
import { useMemo, useState } from 'react';

const normalizar = (t) => (t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function useListaLocal(itens, combinaFiltro, textoBusca, porPagina = 8) {
  const [filtro, setFiltroBruto] = useState('todos');
  const [busca, setBuscaBruta] = useState('');
  const [pagina, setPagina] = useState(0);

  const filtrados = useMemo(() => {
    const termo = normalizar(busca.trim());
    return (itens ?? []).filter((i) => (filtro === 'todos' || combinaFiltro(i, filtro)) && (!termo || normalizar(textoBusca(i)).includes(termo)));
  }, [itens, filtro, busca, combinaFiltro, textoBusca]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
  const paginaAtual = Math.min(pagina, totalPaginas - 1);
  const visiveis = filtrados.slice(paginaAtual * porPagina, (paginaAtual + 1) * porPagina);

  return {
    filtro,
    setFiltro: (f) => {
      setFiltroBruto(f);
      setPagina(0);
    },
    busca,
    setBusca: (b) => {
      setBuscaBruta(b);
      setPagina(0);
    },
    pagina: paginaAtual,
    setPagina,
    totalPaginas,
    visiveis,
    total: filtrados.length,
  };
}
