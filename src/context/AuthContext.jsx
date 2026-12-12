/**
 * Estado de autenticação compartilhado: quem está logado, entrar e sair.
 * Quando a API recusa o token (401), a sessão é encerrada e o usuário volta ao login.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { entrar as entrarApi, sair as sairApi, trocarSenha as trocarSenhaApi } from '../services/authService';
import { lerSessao, aoExpirarSessao } from '../services/sessao';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [sessao, setSessao] = useState(() => lerSessao());
  const navegar = useNavigate();

  const sair = useCallback(() => {
    sairApi();
    setSessao(null);
  }, []);

  useEffect(
    () =>
      aoExpirarSessao(() => {
        sair();
        navegar('/login', { state: { aviso: 'Sua sessão expirou. Entre de novo.' } });
      }),
    [sair, navegar],
  );

  const entrar = useCallback(async (credenciais) => {
    const nova = await entrarApi(credenciais);
    setSessao(nova);
    return nova;
  }, []);

  const trocarSenha = useCallback(
    async (senhaAtual, novaSenha) => setSessao(await trocarSenhaApi(sessao, senhaAtual, novaSenha)),
    [sessao],
  );

  const valor = useMemo(() => ({ sessao, entrar, sair, trocarSenha }), [sessao, entrar, sair, trocarSenha]);
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = { children: PropTypes.node.isRequired };

/** @returns {{ sessao: object|null, entrar: Function, sair: Function, trocarSenha: Function }} */
export const useAuth = () => useContext(AuthContext);
