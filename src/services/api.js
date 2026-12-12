/**
 * Cliente HTTP da API do back-end (Spring Boot).
 *
 * O endereço vem de VITE_API_URL (configurado na Vercel); sem ele, usa a API local.
 * Todas as chamadas mandam o token salvo no login. Os erros chegam no formato
 * ErrorResponse da API ({ status, message, errors }) e viram um ErroApi.
 */
import { lerToken, avisarSessaoExpirada } from './sessao';

export const URL_API = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');

/** Erro de uma chamada à API, com o status HTTP e a lista de erros de validação. */
export class ErroApi extends Error {
  constructor(status, mensagem, erros = []) {
    super(mensagem);
    this.status = status;
    this.erros = erros;
  }
}

/**
 * Faz uma requisição à API.
 *
 * @param {string} caminho rota começando com "/" (ex.: "/instrumentos/findall").
 * @param {{ metodo?: string, corpo?: any, arquivo?: FormData, publico?: boolean, binario?: boolean }} opcoes
 * @returns {Promise<any>} o JSON da resposta (ou um Blob, se binario).
 */
export async function chamarApi(caminho, { metodo = 'GET', corpo, arquivo, publico = false, binario = false } = {}) {
  const cabecalhos = {};
  const token = lerToken();
  if (token && !publico) cabecalhos.Authorization = `Bearer ${token}`;
  if (corpo !== undefined) cabecalhos['Content-Type'] = 'application/json';

  let resposta;
  try {
    resposta = await fetch(`${URL_API}${caminho}`, {
      method: metodo,
      headers: cabecalhos,
      body: arquivo ?? (corpo !== undefined ? JSON.stringify(corpo) : undefined),
    });
  } catch {
    throw new ErroApi(0, 'Não foi possível falar com o servidor. Se ele estava parado, pode levar até 1 minuto para acordar.');
  }

  if (resposta.status === 401 && token && !publico) {
    avisarSessaoExpirada();
  }

  if (!resposta.ok) {
    let dados = {};
    try {
      dados = await resposta.json();
    } catch {
      /* resposta sem corpo */
    }
    throw new ErroApi(resposta.status, dados.message || mensagemPadrao(resposta.status), dados.errors || []);
  }

  if (binario) return resposta.blob();
  const texto = await resposta.text();
  return texto ? JSON.parse(texto) : null;
}

/** Mensagens para quando a API não manda corpo de erro. */
function mensagemPadrao(status) {
  if (status === 401) return 'Faça login para continuar.';
  if (status === 403) return 'Seu perfil não tem permissão para esta ação.';
  if (status === 404) return 'Registro não encontrado.';
  return 'Algo deu errado. Tente de novo.';
}

/** Atalhos usados pelas páginas. */
export const api = {
  get: (caminho, opcoes) => chamarApi(caminho, opcoes),
  post: (caminho, corpo, opcoes) => chamarApi(caminho, { ...opcoes, metodo: 'POST', corpo }),
  put: (caminho, corpo, opcoes) => chamarApi(caminho, { ...opcoes, metodo: 'PUT', corpo }),
  delete: (caminho) => chamarApi(caminho, { metodo: 'DELETE' }),
  enviarArquivo: (caminho, arquivo) => {
    const dados = new FormData();
    dados.append('arquivo', arquivo);
    return chamarApi(caminho, { metodo: 'POST', arquivo: dados });
  },
};

/**
 * Baixa um PDF protegido e abre numa nova aba.
 * O link direto não serve porque o navegador não mandaria o token.
 */
export async function abrirPdf(caminho) {
  const blob = await chamarApi(caminho, { binario: true });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
