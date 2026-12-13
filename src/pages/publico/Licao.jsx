/** Uma lição da trilha: texto, exemplo e exercício, com a trilha ao lado. */
import PropTypes from 'prop-types';
import { Link, useParams } from 'react-router-dom';
import { Badge, Carregando, EstadoErro, Icone } from '../../components/ui';
import ConteudoLicao from '../../components/ConteudoLicao';
import Exercicio from '../../components/Exercicio';
import Trilha from '../../components/Trilha';
import useDados from '../../hooks/useDados';
import useTituloPagina from '../../hooks/useTituloPagina';
import useTrilha from '../../hooks/useTrilha';
import { abrirLicao, NIVEIS } from '../../services/teoriaService';
import estilos from './Licao.module.css';

function Licao({ base = '/teoria/licao', emApp = false }) {
  const { id } = useParams();
  const trilha = useTrilha();
  const { dados: licao, carregando, erro, recarregar } = useDados(() => abrirLicao(id), [id]);
  useTituloPagina(licao?.titulo ?? 'Teoria musical');

  const posicao = trilha.licoes.findIndex((l) => String(l.id) === id);
  const anterior = posicao > 0 ? trilha.licoes[posicao - 1] : null;
  const proxima = posicao >= 0 ? trilha.licoes[posicao + 1] : null;

  return (
    <div className={emApp ? estilos.pagina : `container ${estilos.pagina}`}>
      <div className={estilos.lateral}>
        <Trilha licoes={trilha.licoes} feitas={trilha.feitas} base={base} />
      </div>

      <article className={estilos.principal}>
        <nav className={estilos.migalhas} aria-label="Você está em">
          <Link to={emApp ? base : '/teoria'}>Teoria musical</Link>
          <Icone nome="chevron" tamanho={14} />
          <span aria-current="page">Lição {licao?.ordem ?? ''}</span>
        </nav>

        {carregando && <Carregando texto="Abrindo lição..." />}
        {erro && <EstadoErro erro={erro} aoTentar={recarregar} />}

        {licao && !carregando && (
          <>
            <div className={estilos.meta}>
              <Badge>{NIVEIS[licao.nivel] ?? licao.nivel}</Badge>
              <span>
                <Icone nome="clock" tamanho={14} /> {licao.minutosLeitura} min de leitura
              </span>
            </div>
            <h1>{licao.titulo}</h1>
            <ConteudoLicao texto={licao.conteudo} />
            <Exercicio key={licao.id} licaoId={licao.id} questoes={licao.questoes ?? []} aoConcluir={trilha.recarregar} />
          </>
        )}

        <div className={estilos.rodape}>
          {anterior ? <Link to={`${base}/${anterior.id}`}>← {anterior.titulo}</Link> : <span />}
          {proxima && <Link to={`${base}/${proxima.id}`}>{proxima.titulo} →</Link>}
        </div>
      </article>
    </div>
  );
}

Licao.propTypes = { base: PropTypes.string, emApp: PropTypes.bool };

export default Licao;
