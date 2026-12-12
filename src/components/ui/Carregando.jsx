/** Estados de tela: carregando, erro e vazio (como na referência do protótipo). */
import PropTypes from 'prop-types';
import Icone from './Icone';
import Botao from './Botao';
import estilos from './Carregando.module.css';

export function Carregando({ texto = 'Carregando...' }) {
  return (
    <div className={estilos.estado} role="status">
      <span className={estilos.giro} aria-hidden="true" />
      <p>{texto}</p>
    </div>
  );
}

export function EstadoErro({ erro, aoTentar }) {
  return (
    <div className={estilos.estado} role="alert">
      <span className={`${estilos.icone} ${estilos.iconeErro}`}>
        <Icone nome="x" />
      </span>
      <p>{erro?.message || 'Não foi possível carregar.'}</p>
      {aoTentar && (
        <Botao tipo="soft" tamanho="p" onClick={aoTentar}>
          Tentar de novo
        </Botao>
      )}
    </div>
  );
}

export function EstadoVazio({ icone = 'search', titulo, texto, acao }) {
  return (
    <div className={estilos.estado}>
      <span className={estilos.icone}>
        <Icone nome={icone} />
      </span>
      <strong>{titulo}</strong>
      {texto && <p>{texto}</p>}
      {acao}
    </div>
  );
}

EstadoErro.propTypes = { erro: PropTypes.object, aoTentar: PropTypes.func };
EstadoVazio.propTypes = { icone: PropTypes.string, titulo: PropTypes.string.isRequired, texto: PropTypes.string, acao: PropTypes.node };
Carregando.propTypes = { texto: PropTypes.string };
