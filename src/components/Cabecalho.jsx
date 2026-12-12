/** Título e subtítulo de uma tela da área logada, com espaço para ações à direita. */
import PropTypes from 'prop-types';
import useTituloPagina from '../hooks/useTituloPagina';
import estilos from './Cabecalho.module.css';

function Cabecalho({ titulo, subtitulo, children }) {
  useTituloPagina(titulo);
  return (
    <header className={estilos.cabecalho}>
      <div>
        <h1>{titulo}</h1>
        {subtitulo && <p>{subtitulo}</p>}
      </div>
      {children && <div className={estilos.acoes}>{children}</div>}
    </header>
  );
}

Cabecalho.propTypes = { titulo: PropTypes.string.isRequired, subtitulo: PropTypes.string, children: PropTypes.node };
export default Cabecalho;
