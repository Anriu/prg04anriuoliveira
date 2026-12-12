/**
 * Mensagens rápidas no canto da tela ("Senha alterada com sucesso").
 * Uso: const avisar = useToast(); avisar('Salvo!');
 */
import { createContext, useCallback, useContext, useState } from 'react';
import PropTypes from 'prop-types';
import Icone from './Icone';
import estilos from './Toast.module.css';

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [mensagens, setMensagens] = useState([]);
  const avisar = useCallback((texto, tipo = 'sucesso') => {
    const id = Date.now() + Math.random();
    setMensagens((atual) => [...atual, { id, texto, tipo }]);
    setTimeout(() => setMensagens((atual) => atual.filter((m) => m.id !== id)), 4000);
  }, []);
  return (
    <ToastContext.Provider value={avisar}>
      {children}
      <div className={estilos.area} aria-live="polite">
        {mensagens.map((m) => (
          <div key={m.id} className={estilos.toast}>
            <span className={`${estilos.icone} ${estilos[m.tipo]}`}>
              <Icone nome={m.tipo === 'erro' ? 'x' : 'shield'} tamanho={14} />
            </span>
            {m.texto}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

ToastProvider.propTypes = { children: PropTypes.node.isRequired };
export const useToast = () => useContext(ToastContext);
