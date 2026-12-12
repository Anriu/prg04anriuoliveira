/**
 * Pauta de cinco linhas com notas, desenhada em SVG (ilustração da página inicial
 * e exemplo das lições). Cada nota é [posição horizontal 0-100, linha 0-8].
 */
import PropTypes from 'prop-types';
import estilos from './Pauta.module.css';

const PADRAO = [[8, 6], [20, 5], [32, 7], [44, 3], [56, 4], [68, 2], [80, 5]];

function Pauta({ notas = PADRAO, compasso, barras = [] }) {
  const inicio = compasso ? 14 : 4;
  const x = (p) => inicio + (p / 100) * (100 - inicio - 2);
  const y = (linha) => 14 + linha * 6;
  return (
    <div className={estilos.moldura}>
      <svg viewBox="0 0 100 62" preserveAspectRatio="none" className={estilos.pauta} aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={inicio} x2="98" y1={y(i * 2)} y2={y(i * 2)} />
        ))}
        {barras.map((b) => (
          <line key={b} className={estilos.barra} x1={x(b)} x2={x(b)} y1={y(0)} y2={y(8)} />
        ))}
      </svg>
      {compasso && (
        <span className={estilos.compasso}>
          <b>{compasso[0]}</b>
          <b>{compasso[1]}</b>
        </span>
      )}
      {notas.map(([px, linha], i) => (
        <span key={i} className={estilos.nota} style={{ left: `${x(px)}%`, top: `${(y(linha) / 62) * 100}%` }} />
      ))}
    </div>
  );
}

Pauta.propTypes = {
  notas: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.number)),
  compasso: PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.number, PropTypes.string])),
  barras: PropTypes.arrayOf(PropTypes.number),
};
export default Pauta;
