/**
 * Carrega dados da API ao abrir a página e oferece "recarregar" depois de salvar.
 *
 * @param {() => Promise<any>} buscar função que chama a API.
 * @param {any[]} dependencias recarrega quando alguma muda.
 * @returns {{ dados: any, carregando: boolean, erro: Error|null, recarregar: Function }}
 */
import { useCallback, useEffect, useState } from 'react';

export default function useDados(buscar, dependencias = []) {
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  // As dependências vêm de quem chama (a função "buscar" é recriada a cada render).
  const recarregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      setDados(await buscar());
    } catch (e) {
      setErro(e);
    } finally {
      setCarregando(false);
    }
  }, dependencias);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  return { dados, carregando, erro, recarregar };
}
