/** Linha de botões de filtro (chips), um ativo por vez. */
import PropTypes from 'prop-types';
import estilos from './Filtros.module.css';

function Filtros({ opcoes, valor, aoMudar, rotulo = 'Filtrar' }) {
  return (
    <div className={estilos.filtros} role="group" aria-label={rotulo}>
      {opcoes.map((o) => (
        <button key={o.valor} type="button" aria-pressed={valor === o.valor} className={`${estilos.chip} ${valor === o.valor ? estilos.ativo : ''}`} onClick={() => aoMudar(o.valor)}>
          {o.rotulo}
        </button>
      ))}
    </div>
  );
}

Filtros.propTypes = { opcoes: PropTypes.arrayOf(PropTypes.shape({ valor: PropTypes.string, rotulo: PropTypes.string })).isRequired, valor: PropTypes.string, aoMudar: PropTypes.func.isRequired, rotulo: PropTypes.string };
export default Filtros;
