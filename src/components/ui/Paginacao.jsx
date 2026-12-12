/** Rodapé de lista: "Mostrando X de Y" e botões de página. */
import PropTypes from 'prop-types';
import Botao from './Botao';
import estilos from './Paginacao.module.css';

function Paginacao({ pagina, totalPaginas, mostrando, total, nome, aoMudar }) {
  return (
    <div className={estilos.paginacao}>
      <span>
        Mostrando {mostrando} de {total} {nome}
      </span>
      {totalPaginas > 1 && (
        <nav aria-label="Páginas" className={estilos.botoes}>
          <Botao tipo="soft" tamanho="p" disabled={pagina === 0} onClick={() => aoMudar(pagina - 1)}>
            Anterior
          </Botao>
          {Array.from({ length: totalPaginas }, (_, i) => (
            <Botao key={i} tipo={i === pagina ? 'primario' : 'soft'} tamanho="p" aria-current={i === pagina ? 'page' : undefined} onClick={() => aoMudar(i)}>
              {String(i + 1)}
            </Botao>
          )).slice(Math.max(0, pagina - 2), pagina + 3)}
          <Botao tipo="soft" tamanho="p" disabled={pagina >= totalPaginas - 1} onClick={() => aoMudar(pagina + 1)}>
            Próxima
          </Botao>
        </nav>
      )}
    </div>
  );
}

Paginacao.propTypes = { pagina: PropTypes.number.isRequired, totalPaginas: PropTypes.number.isRequired, mostrando: PropTypes.number.isRequired, total: PropTypes.number.isRequired, nome: PropTypes.string.isRequired, aoMudar: PropTypes.func.isRequired };
export default Paginacao;
