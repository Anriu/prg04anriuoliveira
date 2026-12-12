/** Interruptor liga/desliga (checkbox com aparência de toggle). */
import PropTypes from 'prop-types';
import estilos from './Toggle.module.css';

function Toggle({ ligado, aoMudar, rotulo, desabilitado = false }) {
  return (
    <label className={estilos.toggle}>
      <input type="checkbox" checked={ligado} onChange={(e) => aoMudar(e.target.checked)} disabled={desabilitado} />
      <span className={estilos.trilho} aria-hidden="true" />
      <span className={rotulo ? '' : 'sr-only'}>{rotulo || (ligado ? 'Ligado' : 'Desligado')}</span>
    </label>
  );
}

Toggle.propTypes = { ligado: PropTypes.bool.isRequired, aoMudar: PropTypes.func.isRequired, rotulo: PropTypes.string, desabilitado: PropTypes.bool };
export default Toggle;
