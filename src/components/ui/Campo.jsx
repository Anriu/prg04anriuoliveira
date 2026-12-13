/**
 * Campo de formulário afundado (Soft UI) com rótulo, dica e mensagem de erro.
 * Aceita input, select (com "opcoes") ou textarea (multilinha).
 */
import { useId } from 'react';
import PropTypes from 'prop-types';
import estilos from './Campo.module.css';

function Campo({ rotulo, erro, dica, opcoes, sugestoes, multilinha = false, className = '', ...resto }) {
  const id = useId();
  const idAjuda = `${id}-ajuda`;
  const props = {
    id,
    className: `${estilos.controle} ${erro ? estilos.comErro : ''}`,
    'aria-invalid': erro ? true : undefined,
    'aria-describedby': erro || dica ? idAjuda : undefined,
    ...resto,
  };
  let controle;
  if (opcoes) {
    controle = (
      <select {...props}>
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.rotulo}
          </option>
        ))}
      </select>
    );
  } else if (multilinha) {
    controle = <textarea rows={4} {...props} />;
  } else {
    controle = (
      <>
        <input {...props} list={sugestoes ? `${id}-sugestoes` : undefined} />
        {sugestoes && (
          <datalist id={`${id}-sugestoes`}>
            {sugestoes.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        )}
      </>
    );
  }
  return (
    <div className={`${estilos.campo} ${className}`}>
      {rotulo && <label htmlFor={id}>{rotulo}</label>}
      {controle}
      {(erro || dica) && (
        <small id={idAjuda} className={erro ? estilos.erro : estilos.dica}>
          {erro || dica}
        </small>
      )}
    </div>
  );
}

Campo.propTypes = {
  rotulo: PropTypes.string,
  erro: PropTypes.string,
  dica: PropTypes.string,
  multilinha: PropTypes.bool,
  sugestoes: PropTypes.arrayOf(PropTypes.string),
  className: PropTypes.string,
  opcoes: PropTypes.arrayOf(PropTypes.shape({ valor: PropTypes.oneOfType([PropTypes.string, PropTypes.number]), rotulo: PropTypes.string })),
};
export default Campo;
