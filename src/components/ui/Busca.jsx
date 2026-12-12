/** Campo de busca afundado com ícone de lupa. */
import PropTypes from 'prop-types';
import Icone from './Icone';
import estilos from './Busca.module.css';

function Busca({ valor, aoMudar, placeholder = 'Buscar' }) {
  return (
    <label className={estilos.busca}>
      <Icone nome="search" tamanho={16} />
      <span className="sr-only">{placeholder}</span>
      <input type="search" value={valor} onChange={(e) => aoMudar(e.target.value)} placeholder={placeholder} />
    </label>
  );
}

Busca.propTypes = { valor: PropTypes.string.isRequired, aoMudar: PropTypes.func.isRequired, placeholder: PropTypes.string };
export default Busca;
