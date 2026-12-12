/**
 * Guarda de rota: sem sessão manda para o login; com perfil fora da lista, para o 403.
 * A API também barra o acesso; isto só evita mostrar telas que o perfil não pode usar.
 */
import PropTypes from 'prop-types';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function RotaProtegida({ perfis }) {
  const { sessao } = useAuth();
  const local = useLocation();
  if (!sessao) return <Navigate to="/login" replace state={{ de: local.pathname }} />;
  if (perfis && !perfis.includes(sessao.perfil)) return <Navigate to="/acesso-negado" replace />;
  return <Outlet />;
}

RotaProtegida.propTypes = { perfis: PropTypes.arrayOf(PropTypes.string) };
export default RotaProtegida;
