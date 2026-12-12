/**
 * Login real na API: POST /auth/login devolve o token JWT; depois
 * GET /minhaconta/conta traz o nome da pessoa ligada ao usuário.
 */
import { api } from './api';
import { salvarSessao, apagarSessao } from './sessao';

/**
 * @param {{ login: string, senha: string }} credenciais
 * @returns {Promise<object>} a sessão (token, perfil, nome, login...).
 */
export async function entrar({ login, senha }) {
  const token = await api.post('/auth/login', { login: login.trim(), senha }, { publico: true });
  salvarSessao(token);
  try {
    const conta = await api.get('/minhaconta/conta');
    const sessao = { ...token, login: conta.login, nome: conta.pessoa?.nome || 'Administração' };
    salvarSessao(sessao);
    return sessao;
  } catch (erro) {
    apagarSessao();
    throw erro;
  }
}

/** Troca a senha e guarda o token novo (os antigos deixam de valer). */
export async function trocarSenha(sessaoAtual, senhaAtual, novaSenha) {
  const token = await api.put('/minhaconta/senha', { senhaAtual, novaSenha });
  const sessao = { ...sessaoAtual, ...token };
  salvarSessao(sessao);
  return sessao;
}

export function sair() {
  apagarSessao();
}
