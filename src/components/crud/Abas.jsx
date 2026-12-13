/** Abas simples (Materiais / Entregas / Estantes...) dentro de uma tela. */
import PropTypes from 'prop-types';
import estilos from './Abas.module.css';

function Abas({ abas, ativa, aoMudar }) {
  return (
    <div className={estilos.abas} role="tablist">
      {abas.map((a) => (
        <button key={a.valor} type="button" role="tab" aria-selected={ativa === a.valor} className={`${estilos.aba} ${ativa === a.valor ? estilos.ativa : ''}`} onClick={() => aoMudar(a.valor)}>
          {a.rotulo}
        </button>
      ))}
    </div>
  );
}

Abas.propTypes = { abas: PropTypes.arrayOf(PropTypes.shape({ valor: PropTypes.string, rotulo: PropTypes.string })).isRequired, ativa: PropTypes.string.isRequired, aoMudar: PropTypes.func.isRequired };
export default Abas;
