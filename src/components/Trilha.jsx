/** Lista lateral da trilha de teoria com o progresso do aluno. */
import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';
import { BarraProgresso, Icone } from './ui';
import estilos from './Trilha.module.css';

function Trilha({ licoes, feitas, base = '/teoria/licao' }) {
  return (
    <aside className={estilos.trilha}>
      <h2>Trilha de teoria</h2>
      <div className={estilos.progresso}>
        <span>Progresso</span>
        <strong>
          {feitas.size} de {licoes.length} lições
        </strong>
      </div>
      <BarraProgresso valor={feitas.size} maximo={licoes.length || 1} rotulo="Lições concluídas" />
      <ol className={estilos.lista}>
        {licoes.map((l, i) => (
          <li key={l.id}>
            <NavLink to={`${base}/${l.id}`} className={({ isActive }) => `${estilos.item} ${isActive ? estilos.ativo : ''}`}>
              {feitas.has(l.id) ? (
                <span className={estilos.feita}>
                  <Icone nome="check" tamanho={14} />
                </span>
              ) : (
                <span className={estilos.numero}>{l.ordem ?? i + 1}</span>
              )}
              {l.titulo}
            </NavLink>
          </li>
        ))}
      </ol>
    </aside>
  );
}

Trilha.propTypes = { licoes: PropTypes.array.isRequired, feitas: PropTypes.instanceOf(Set).isRequired, base: PropTypes.string };
export default Trilha;
