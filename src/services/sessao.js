/**
 * Guarda a sessão (token e dados do usuário) no localStorage.
 * O acesso ao storage é protegido porque alguns navegadores bloqueiam e lançam exceção.
 */
const CHAVE = 'f25:sessao';
const EVENTO_EXPIROU = 'f25:sessao-expirada';

/** @returns {object|null} a sessão salva, ou null se não houver ou se o token venceu. */
export function lerSessao() {
  try {
    const sessao = JSON.parse(localStorage.getItem(CHAVE));
    if (!sessao) return null;
    if (sessao.expiraEm && new Date(sessao.expiraEm) <= new Date()) {
      localStorage.removeItem(CHAVE);
      return null;
    }
    return sessao;
  } catch {
    return null;
  }
}

export function salvarSessao(sessao) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(sessao));
  } catch {
    /* storage indisponível: a sessão vale só enquanto a página estiver aberta */
  }
}

export function apagarSessao() {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    /* nada a fazer */
  }
}

export const lerToken = () => lerSessao()?.token ?? null;

/** Dispara um aviso global quando a API responde 401 para um token salvo. */
export function avisarSessaoExpirada() {
  window.dispatchEvent(new Event(EVENTO_EXPIROU));
}

export function aoExpirarSessao(funcao) {
  window.addEventListener(EVENTO_EXPIROU, funcao);
  return () => window.removeEventListener(EVENTO_EXPIROU, funcao);
}
