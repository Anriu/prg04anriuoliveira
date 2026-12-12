/** Pergunta antes de excluir. A exclusão é definitiva, então o botão fica vermelho. */
import { useState } from 'react';
import PropTypes from 'prop-types';
import { Aviso, Botao, Modal } from './ui';
import { textoDoErro } from '../services/crud';

function ConfirmarExclusao({ item, descricao, aoConfirmar, aoFechar }) {
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState('');

  const confirmar = async () => {
    setExcluindo(true);
    setErro('');
    try {
      await aoConfirmar();
      aoFechar();
    } catch (e) {
      setErro(e.status === 409 ? 'Não dá para excluir: este registro está ligado a outros dados.' : textoDoErro(e));
      setExcluindo(false);
    }
  };

  return (
    <Modal
      aberto={Boolean(item)}
      aoFechar={aoFechar}
      titulo={`Excluir ${item ?? ''}?`}
      largura={460}
      rodape={
        <>
          <Botao tipo="soft" onClick={aoFechar}>
            Cancelar
          </Botao>
          <Botao tipo="perigo" onClick={confirmar} carregando={excluindo}>
            Excluir
          </Botao>
        </>
      }
    >
      <p className="texto-secundario">{descricao || 'Essa ação não pode ser desfeita.'}</p>
      {erro && <Aviso tipo="erro">{erro}</Aviso>}
    </Modal>
  );
}

ConfirmarExclusao.propTypes = { item: PropTypes.string, descricao: PropTypes.string, aoConfirmar: PropTypes.func.isRequired, aoFechar: PropTypes.func.isRequired };
export default ConfirmarExclusao;
