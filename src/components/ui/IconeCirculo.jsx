/** Ícone verde dentro de um círculo em relevo (cards da página inicial e listas). */
import PropTypes from 'prop-types';
import Icone from './Icone';
import estilos from './IconeCirculo.module.css';

function IconeCirculo({ nome, tamanho = 40 }) {
  return (
    <span className={estilos.circulo} style={{ width: tamanho, height: tamanho }}>
      <Icone nome={nome} tamanho={Math.round(tamanho * 0.45)} />
    </span>
  );
}

IconeCirculo.propTypes = { nome: PropTypes.string.isRequired, tamanho: PropTypes.number };
export default IconeCirculo;
