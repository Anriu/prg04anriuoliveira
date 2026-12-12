/** Círculo com as iniciais do nome. */
import PropTypes from 'prop-types';
import estilos from './Avatar.module.css';

export function iniciais(nome = '') {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (partes[0][0] + ultima).toUpperCase();
}

function Avatar({ nome, tamanho = 40 }) {
  return (
    <span className={estilos.avatar} style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.32 }} aria-hidden="true">
      {iniciais(nome)}
    </span>
  );
}

Avatar.propTypes = { nome: PropTypes.string, tamanho: PropTypes.number };
export default Avatar;
