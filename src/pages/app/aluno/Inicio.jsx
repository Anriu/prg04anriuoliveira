/** Início do aluno: próximas aulas, progresso na teoria, partituras liberadas e atalho para opinar. */
import { Link } from 'react-router-dom';
import { BarraProgresso, Botao, Card, Carregando, EstadoErro, Icone, IconeCirculo } from '../../../components/ui';
import useTituloPagina from '../../../hooks/useTituloPagina';
import useDados from '../../../hooks/useDados';
import { api } from '../../../services/api';
import { listarLicoes, meuProgresso } from '../../../services/teoriaService';
import { dataComDia, hora } from '../../../utils/formato';
import estilos from './Inicio.module.css';

function Inicio() {
  useTituloPagina('Início');
  const { dados, carregando, erro, recarregar } = useDados(async () => {
    const [aulas, licoes, progresso, partes] = await Promise.all([api.get('/minhaconta/aulas'), listarLicoes(), meuProgresso(), api.get('/minhaconta/partes')]);
    return { aulas, licoes, progresso, partes };
  });
  if (carregando && !dados) return <Carregando />;
  if (erro) return <EstadoErro erro={erro} aoTentar={recarregar} />;

  const feitas = new Set(dados.progresso.filter((p) => p.tentativas > 0).map((p) => p.licao.id));
  const proximaLicao = dados.licoes.find((l) => !feitas.has(l.id));
  const proximaAula = [...dados.aulas].sort((a, b) => a.data.localeCompare(b.data))[0];
  const musicas = new Set(dados.partes.map((p) => p.partitura?.id)).size;

  return (
    <div className={estilos.pagina}>
      {proximaAula ? (
        <section className={estilos.destaque}>
          <small>PRÓXIMA AULA</small>
          <h2>{proximaAula.titulo}</h2>
          <p>
            <Icone nome="calendar" tamanho={18} /> {dataComDia(proximaAula.data)}
            {proximaAula.horarioInicio && ` · ${hora(proximaAula.horarioInicio)}`}
          </p>
          {proximaAula.monitor && (
            <p>
              <Icone nome="user" tamanho={18} /> {proximaAula.monitor.nome}
            </p>
          )}
          {proximaAula.objetivo && <p className={estilos.objetivo}>{proximaAula.objetivo}</p>}
        </section>
      ) : (
        <Card>
          <p className="texto-secundario">Nenhuma aula marcada pelo seu monitor por enquanto.</p>
        </Card>
      )}

      <Card titulo="Teoria musical" acao={<Link to="/app/licoes">Ver lições</Link>}>
        <div className={estilos.progresso}>
          <span>
            {feitas.size} de {dados.licoes.length} lições
          </span>
          <BarraProgresso valor={feitas.size} maximo={dados.licoes.length || 1} rotulo="Lições feitas" />
        </div>
        {proximaLicao && (
          <Botao para={`/app/licoes/${proximaLicao.id}`} icone="book">
            {feitas.size ? 'Continuar' : 'Começar'}: {proximaLicao.titulo}
          </Botao>
        )}
      </Card>

      <div className={estilos.atalhos}>
        <Link to="/app/partes" className={estilos.atalho}>
          <IconeCirculo nome="file" tamanho={40} />
          <div>
            <strong>Partituras liberadas</strong>
            <small>{musicas ? `${musicas} ${musicas === 1 ? 'música' : 'músicas'}` : 'Nenhuma ainda'}</small>
          </div>
          <Icone nome="chevron" tamanho={18} />
        </Link>
        <Link to="/app/opiniao" className={estilos.atalho}>
          <IconeCirculo nome="message" tamanho={40} />
          <div>
            <strong>Enviar opinião</strong>
            <small>Sugestões, elogios e notas para as músicas</small>
          </div>
          <Icone nome="chevron" tamanho={18} />
        </Link>
      </div>
    </div>
  );
}

export default Inicio;
