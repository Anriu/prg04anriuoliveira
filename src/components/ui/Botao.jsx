/**
 * Botão do UI Kit (Soft UI). Tipos: primario, secundario (amarelo), soft (relevo) e ghost.
 * Com "para" vira um link do React Router com a mesma aparência.
 */
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import Icone from './Icone';
import estilos from './Botao.module.css';

function Botao({ tipo = 'primario', tamanho = 'm', icone, para, carregando = false, larguraTotal = false, children, className = '', ...resto }) {
  const classes = [estilos.botao, estilos[tipo], estilos[tamanho], larguraTotal ? estilos.total : '', className].join(' ');
  const conteudo = (
    <>
      {carregando ? <span className={estilos.giro} aria-hidden="true" /> : icone && <Icone nome={icone} tamanho={tamanho === 'p' ? 16 : 18} />}
      {children && <span>{children}</span>}
    </>
  );
  if (para) {
    return (
      <Link to={para} className={classes} {...resto}>
        {conteudo}
      </Link>
    );
  }
  return (
    <button type="button" className={classes} disabled={carregando || resto.disabled} aria-busy={carregando || undefined} {...resto}>
      {conteudo}
    </button>
  );
}

Botao.propTypes = {
  tipo: PropTypes.oneOf(['primario', 'secundario', 'soft', 'ghost', 'perigo']),
  tamanho: PropTypes.oneOf(['p', 'm', 'g']),
  icone: PropTypes.string,
  para: PropTypes.string,
  carregando: PropTypes.bool,
  larguraTotal: PropTypes.bool,
  className: PropTypes.string,
  children: PropTypes.node,
};
export default Botao;
