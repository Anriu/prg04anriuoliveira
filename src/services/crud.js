/**
 * Atalhos para os CRUDs da API, que seguem o mesmo padrão de rotas:
 * /findall (paginado), /findbyid/{id}, /save, /update e /delete/{id}.
 */
import { api } from './api';

/** A banda tem poucos registros, então a lista vem inteira e é filtrada na tela. */
const TAMANHO_LISTA = 500;

export function crud(recurso) {
  return {
    listar: async (ordem = 'id,asc') => (await api.get(`/${recurso}/findall?size=${TAMANHO_LISTA}&sort=${ordem}`)).content,
    buscar: (id) => api.get(`/${recurso}/findbyid/${id}`),
    salvar: (dados) => api.post(`/${recurso}/save`, dados),
    atualizar: (dados) => api.put(`/${recurso}/update`, dados),
    excluir: (id) => api.delete(`/${recurso}/delete/${id}`),
  };
}

export const pessoasApi = crud('pessoas');
export const usuariosApi = crud('usuarios');
export const instrumentosApi = crud('instrumentos');
export const materiaisApi = crud('materiais');
export const entregasMaterialApi = crud('entregasmaterial');
export const estantesApi = crud('estantes');
export const pecasApi = crud('pecasfardamento');
export const fardasApi = crud('fardas');
export const entregasFardaApi = crud('entregasfarda');
export const partiturasApi = crud('partituras');
export const partesApi = crud('partesinstrumentais');
export const apresentacoesApi = crud('apresentacoes');
export const licoesApi = crud('licoes');
export const questoesApi = crud('questoes');
export const aulasApi = crud('aulas');
export const observacoesApi = crud('observacoes');
export const diagnosticosApi = crud('diagnosticos');

/** Junta a mensagem principal e os erros de validação da API num texto só. */
export function textoDoErro(erro) {
  if (erro?.erros?.length) return erro.erros.join(' ');
  return erro?.message || 'Algo deu errado.';
}
