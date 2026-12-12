/** Barra de progresso afundada com preenchimento verde. */
import PropTypes from 'prop-types';
import estilos from './BarraProgresso.module.css';

function BarraProgresso({ valor, maximo = 100, rotulo }) {
  const porcentagem = maximo > 0 ? Math.min(100, Math.round((valor / maximo) * 100)) : 0;
  return (
    <div className={estilos.trilho} role="progressbar" aria-valuenow={valor} aria-valuemin={0} aria-valuemax={maximo} aria-label={rotulo}>
      <span style={{ width: `${porcentagem}%` }} />
    </div>
  );
}

BarraProgresso.propTypes = { valor: PropTypes.number.isRequired, maximo: PropTypes.number, rotulo: PropTypes.string };
export default BarraProgresso;
