/** Cartão de número do painel (ícone, valor grande e rótulo). Com "para", vira link. */
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import IconeCirculo from './IconeCirculo';
import estilos from './StatCard.module.css';

function StatCard({ icone, valor, rotulo, detalhe, para, alerta = false }) {
  const conteudo = (
    <>
      <IconeCirculo nome={icone} tamanho={44} />
      <div>
        <strong className={alerta ? estilos.alerta : ''}>{valor}</strong>
        <span>{rotulo}</span>
        {detalhe && <small>{detalhe}</small>}
      </div>
    </>
  );
  return para ? (
    <Link to={para} className={`${estilos.card} ${estilos.link}`}>
      {conteudo}
    </Link>
  ) : (
    <div className={estilos.card}>{conteudo}</div>
  );
}

StatCard.propTypes = { icone: PropTypes.string.isRequired, valor: PropTypes.node.isRequired, rotulo: PropTypes.string.isRequired, detalhe: PropTypes.string, para: PropTypes.string, alerta: PropTypes.bool };
export default StatCard;
