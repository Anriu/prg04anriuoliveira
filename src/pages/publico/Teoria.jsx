/** Lista pública das lições de teoria musical. */
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Badge, BarraProgresso, Carregando, EstadoErro, EstadoVazio, Icone, IconeCirculo } from '../../components/ui';
import useTituloPagina from '../../hooks/useTituloPagina';
import useTrilha from '../../hooks/useTrilha';
import { useAuth } from '../../context/AuthContext';
import { NIVEIS } from '../../services/teoriaService';
import estilos from './Teoria.module.css';

/** @param base caminho das lições: no site é /teoria/licao; na área do aluno, /app/licoes. */
function Teoria({ base = '/teoria/licao', emApp = false }) {
  useTituloPagina('Teoria musical');
  const { sessao } = useAuth();
  const { licoes, feitas, carregando, erro, recarregar } = useTrilha();

  return (
    <div className={emApp ? '' : `container ${estilos.pagina}`}>
      <Badge tipo="info">Aberto a todos</Badge>
      <h1>Teoria musical</h1>
      <p className={estilos.intro}>
        Comece pela primeira lição e siga a trilha. Qualquer pessoa pode ler. Os exercícios valem nota para quem entra com a conta de aluno.
      </p>

      {sessao?.perfil === 'ALUNO' && licoes.length > 0 && (
        <div className={estilos.progresso}>
          <span>
            Você concluiu <strong>{feitas.size}</strong> de {licoes.length} lições
          </span>
          <BarraProgresso valor={feitas.size} maximo={licoes.length} />
        </div>
      )}

      {carregando && <Carregando texto="Carregando lições..." />}
      {erro && <EstadoErro erro={erro} aoTentar={recarregar} />}
      {!carregando && !erro && licoes.length === 0 && <EstadoVazio icone="book" titulo="Nenhuma lição publicada ainda" texto="Volte em breve." />}

      <ol className={estilos.grade}>
        {licoes.map((l, i) => (
          <li key={l.id}>
            <Link to={`${base}/${l.id}`} className={estilos.licao}>
              <div className={estilos.topo}>
                <IconeCirculo nome={feitas.has(l.id) ? 'check' : 'book'} tamanho={38} />
                <Badge tipo={l.nivel === 'INICIANTE' ? 'sucesso' : 'neutro'}>{NIVEIS[l.nivel] ?? l.nivel}</Badge>
              </div>
              <small>Lição {l.ordem ?? i + 1}</small>
              <strong>{l.titulo}</strong>
              <span className={estilos.tempo}>
                <Icone nome="clock" tamanho={14} /> {l.minutosLeitura} min de leitura
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

Teoria.propTypes = { base: PropTypes.string, emApp: PropTypes.bool };

export default Teoria;
