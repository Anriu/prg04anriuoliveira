/**
 * Mostra o texto de uma lição. O conteúdo é texto simples com algumas marcas:
 *   linha em branco  -> novo parágrafo
 *   "## Título"      -> subtítulo
 *   "- item"         -> lista
 *   "::exemplo Título | 2/4" -> cartão com uma pauta de exemplo (fórmula opcional)
 * Não usamos HTML vindo da API, para não abrir brecha de XSS.
 */
import PropTypes from 'prop-types';
import Pauta from './Pauta';
import estilos from './ConteudoLicao.module.css';

const NOTAS_EXEMPLO = [[6, 6], [18, 3], [38, 7], [52, 4], [70, 3], [88, 5]];

function Exemplo({ titulo, compasso }) {
  const formula = compasso?.split('/').map((n) => n.trim());
  return (
    <figure className={estilos.exemplo}>
      <figcaption>{titulo}</figcaption>
      <Pauta notas={NOTAS_EXEMPLO} compasso={formula} barras={formula ? [30, 62, 100] : []} />
      {formula && (
        <div className={estilos.legenda}>
          <span>
            <b>{formula[0]}</b> tempos em cada compasso
          </span>
          <span>
            <b>{formula[1]}</b> indica a figura que vale um tempo
          </span>
        </div>
      )}
    </figure>
  );
}

Exemplo.propTypes = { titulo: PropTypes.string, compasso: PropTypes.string };

function ConteudoLicao({ texto = '' }) {
  const blocos = texto.replace(/\r/g, '').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className={estilos.conteudo}>
      {blocos.map((bloco, i) => {
        if (bloco.startsWith('## ')) return <h2 key={i}>{bloco.slice(3)}</h2>;
        if (bloco.startsWith('::exemplo')) {
          const [titulo, compasso] = bloco.replace('::exemplo', '').split('|').map((p) => p.trim());
          return <Exemplo key={i} titulo={titulo} compasso={compasso} />;
        }
        const linhas = bloco.split('\n');
        if (linhas.every((l) => l.trim().startsWith('- '))) {
          return (
            <ul key={i}>
              {linhas.map((l, j) => (
                <li key={j}>{l.trim().slice(2)}</li>
              ))}
            </ul>
          );
        }
        return <p key={i}>{linhas.join(' ')}</p>;
      })}
    </div>
  );
}

ConteudoLicao.propTypes = { texto: PropTypes.string };
export default ConteudoLicao;
