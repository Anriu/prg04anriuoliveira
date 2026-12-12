/**
 * Janela modal com fundo escurecido. Fecha no X, no Esc ou clicando fora.
 * Usa <dialog> nativo, que já cuida do foco e da acessibilidade.
 */
import { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import Icone from './Icone';
import estilos from './Modal.module.css';

function Modal({ titulo, descricao, aberto, aoFechar, children, rodape, largura = 560 }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (aberto && !dialogo.open) dialogo.showModal();
    if (!aberto && dialogo.open) dialogo.close();
  }, [aberto]);

  return (
    <dialog
      ref={ref}
      className={estilos.modal}
      style={{ maxWidth: largura }}
      onClose={aoFechar}
      onCancel={(e) => {
        e.preventDefault();
        aoFechar();
      }}
      onClick={(e) => e.target === ref.current && aoFechar()}
      aria-labelledby="titulo-modal"
    >
      {aberto && (
        <div className={estilos.corpo}>
          <header className={estilos.cabecalho}>
            <h2 id="titulo-modal">{titulo}</h2>
            <button type="button" className={estilos.fechar} onClick={aoFechar} aria-label="Fechar">
              <Icone nome="x" tamanho={18} />
            </button>
          </header>
          {descricao && <p className={estilos.descricao}>{descricao}</p>}
          {children}
          {rodape && <footer className={estilos.rodape}>{rodape}</footer>}
        </div>
      )}
    </dialog>
  );
}

Modal.propTypes = {
  titulo: PropTypes.string.isRequired,
  descricao: PropTypes.string,
  aberto: PropTypes.bool.isRequired,
  aoFechar: PropTypes.func.isRequired,
  children: PropTypes.node,
  rodape: PropTypes.node,
  largura: PropTypes.number,
};
export default Modal;
