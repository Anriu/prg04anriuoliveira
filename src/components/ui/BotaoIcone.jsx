/** Botão quadrado só com ícone (editar, bloquear, excluir...). O título vira o nome acessível. */
import PropTypes from 'prop-types';
import Icone from './Icone';
import estilos from './BotaoIcone.module.css';

function BotaoIcone({ icone, titulo, perigo = false, ...resto }) {
  return (
    <button type="button" className={`${estilos.botao} ${perigo ? estilos.perigo : ''}`} title={titulo} aria-label={titulo} {...resto}>
      <Icone nome={icone} tamanho={17} />
    </button>
  );
}

BotaoIcone.propTypes = { icone: PropTypes.string.isRequired, titulo: PropTypes.string.isRequired, perigo: PropTypes.bool };
export default BotaoIcone;
