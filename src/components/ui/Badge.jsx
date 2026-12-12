/** Etiqueta pequena de status (Sucesso, Aviso, Perigo, Info ou Neutro). */
import PropTypes from 'prop-types';
import estilos from './Badge.module.css';

function Badge({ tipo = 'neutro', children }) {
  return <span className={`${estilos.badge} ${estilos[tipo]}`}>{children}</span>;
}

Badge.propTypes = { tipo: PropTypes.oneOf(['sucesso', 'aviso', 'perigo', 'info', 'neutro']), children: PropTypes.node.isRequired };
export default Badge;
