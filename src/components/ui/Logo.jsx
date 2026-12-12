/**
 * Marca da Filarmônica 25 de Fevereiro: a lira dentro de um círculo em relevo,
 * com o nome ao lado (como no cabeçalho do protótipo).
 */
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import estilos from './Logo.module.css';

function Logo({ para = '/', compacto = false }) {
  return (
    <Link to={para} className={estilos.logo} aria-label="Filarmônica 25 de Fevereiro, página inicial">
      <span className={estilos.circulo}>
        <img src="/lira.svg" alt="" width="22" height="24" />
      </span>
      {!compacto && (
        <span className={estilos.nome}>
          <small>Filarmônica</small>
          <strong>25 de Fevereiro</strong>
        </span>
      )}
    </Link>
  );
}

Logo.propTypes = { para: PropTypes.string, compacto: PropTypes.bool };
export default Logo;
