/** Faixa de aviso dentro de um formulário (info, erro ou sucesso). */
import PropTypes from 'prop-types';
import Icone from './Icone';
import estilos from './Aviso.module.css';

const ICONES = { info: 'shield', erro: 'x', sucesso: 'check', bloqueio: 'lock' };

function Aviso({ tipo = 'info', children, acao }) {
  return (
    <div className={`${estilos.aviso} ${estilos[tipo]}`} role={tipo === 'erro' ? 'alert' : 'status'}>
      <Icone nome={ICONES[tipo]} tamanho={18} />
      <div className={estilos.texto}>{children}</div>
      {acao}
    </div>
  );
}

Aviso.propTypes = { tipo: PropTypes.oneOf(['info', 'erro', 'sucesso', 'bloqueio']), children: PropTypes.node.isRequired, acao: PropTypes.node };
export default Aviso;
