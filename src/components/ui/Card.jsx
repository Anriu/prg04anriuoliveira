/** Superfície em relevo usada em quase todas as telas. */
import PropTypes from 'prop-types';
import estilos from './Card.module.css';

function Card({ como: Tag = 'section', titulo, acao, className = '', children, ...resto }) {
  return (
    <Tag className={`${estilos.card} ${className}`} {...resto}>
      {(titulo || acao) && (
        <header className={estilos.cabecalho}>
          {titulo && <h2>{titulo}</h2>}
          {acao}
        </header>
      )}
      {children}
    </Tag>
  );
}

Card.propTypes = { como: PropTypes.elementType, titulo: PropTypes.node, acao: PropTypes.node, className: PropTypes.string, children: PropTypes.node };
export default Card;
