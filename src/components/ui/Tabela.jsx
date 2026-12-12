/**
 * Tabela de dados em cartão. No celular cada linha vira um bloco empilhado,
 * usando o rótulo da coluna (data-rotulo) para cada valor.
 */
import PropTypes from 'prop-types';
import estilos from './Tabela.module.css';

function Tabela({ colunas, linhas, chave = 'id', vazio }) {
  return (
    <div className={estilos.moldura}>
      <table className={estilos.tabela}>
        <thead>
          <tr>
            {colunas.map((c) => (
              <th key={c.titulo} scope="col" className={c.acoes ? estilos.acoes : ''}>
                {c.acoes ? <span className="sr-only">{c.titulo}</span> : c.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((linha) => (
            <tr key={linha[chave]}>
              {colunas.map((c) => (
                <td key={c.titulo} data-rotulo={c.acoes ? '' : c.titulo} className={c.acoes ? estilos.acoes : ''}>
                  {c.render ? c.render(linha) : (linha[c.campo] ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {linhas.length === 0 && vazio}
    </div>
  );
}

Tabela.propTypes = {
  colunas: PropTypes.arrayOf(PropTypes.shape({ titulo: PropTypes.string.isRequired, campo: PropTypes.string, render: PropTypes.func, acoes: PropTypes.bool })).isRequired,
  linhas: PropTypes.array.isRequired,
  chave: PropTypes.string,
  vazio: PropTypes.node,
};
export default Tabela;
