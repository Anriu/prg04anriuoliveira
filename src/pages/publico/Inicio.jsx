/**
 * Página inicial pública: o que é uma filarmônica, como a escola funciona,
 * as primeiras lições de teoria (vindas da API) e a Rede MGA.
 */
import { Link } from 'react-router-dom';
import { Badge, Botao, Icone, IconeCirculo } from '../../components/ui';
import Pauta from '../../components/Pauta';
import useDados from '../../hooks/useDados';
import useTituloPagina from '../../hooks/useTituloPagina';
import { listarLicoes, NIVEIS } from '../../services/teoriaService';
import estilos from './Inicio.module.css';

const NAIPES = [
  { icone: 'music', titulo: 'Madeiras', texto: 'Flauta, clarinete e saxofone. Fazem as melodias mais ágeis e os contracantos.' },
  { icone: 'award', titulo: 'Metais', texto: 'Trompete, trombone, bombardino e tuba. Dão força e brilho ao som da banda.' },
  { icone: 'clock', titulo: 'Percussão', texto: 'Caixa, bumbo e pratos. Seguram o ritmo e o andamento dos dobrados e marchas.' },
];

const PASSOS = [
  { titulo: 'Escola de música', texto: 'Aulas de teoria e de instrumento com os monitores de cada naipe.' },
  { titulo: 'Ensaios', texto: 'Os alunos entram nos ensaios quando o maestro libera as primeiras partituras.' },
  { titulo: 'Apresentações', texto: 'Músicos e alunos tocam juntos nas festas e eventos da cidade.' },
];

function Inicio() {
  useTituloPagina();
  const { dados: licoes, carregando, erro } = useDados(listarLicoes);
  const total = licoes?.length ?? 0;

  return (
    <>
      <section className={`container ${estilos.hero}`}>
        <div>
          <Badge tipo="sucesso">São Gabriel · Bahia</Badge>
          <h1>Música de banda feita pela comunidade de São Gabriel</h1>
          <p>
            A Filarmônica 25 de Fevereiro forma músicos, mantém viva a tradição das bandas do interior baiano e leva música às ruas, praças e festas da cidade.
          </p>
          <div className={estilos.botoes}>
            <Botao tamanho="g" para="/#filarmonica">
              Conheça a banda
            </Botao>
            <Botao tamanho="g" tipo="soft" para="/teoria">
              Aprender teoria musical
            </Botao>
          </div>
        </div>
        <div className={estilos.cartaoPauta}>
          <Pauta />
          <div className={estilos.rodapePauta}>
            <IconeCirculo nome="book" tamanho={36} />
            <div>
              <small>Teoria musical gratuita</small>
              <strong>{carregando ? 'Carregando lições...' : erro ? 'Lições abertas a todos' : `${total} ${total === 1 ? 'lição aberta' : 'lições abertas'} a todos`}</strong>
            </div>
            <Badge tipo="aviso">Grátis</Badge>
          </div>
        </div>
      </section>

      <section id="filarmonica" className={`container ${estilos.secao}`}>
        <div className={estilos.centro}>
          <h2>O que é uma filarmônica?</h2>
          <p>
            Filarmônica é uma banda de música civil, formada por instrumentos de sopro e percussão. Além de tocar em festas, procissões e retretas, ela funciona como
            escola: muita gente aprende a ler partitura e a tocar um instrumento dentro da banda.
          </p>
        </div>
        <div className={estilos.grade3}>
          {NAIPES.map((n) => (
            <article key={n.titulo} className={estilos.cartao}>
              <IconeCirculo nome={n.icone} />
              <h3>{n.titulo}</h3>
              <p>{n.texto}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="escola" className={`container ${estilos.secao}`}>
        <h2 id="apresentacoes">Do primeiro sopro ao palco</h2>
        <ol className={estilos.passos}>
          {PASSOS.map((p, i) => (
            <li key={p.titulo}>
              <span className={estilos.numero}>{i + 1}</span>
              <div>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={estilos.faixa}>
        <div className={`container ${estilos.teoria}`}>
          <div>
            <Badge tipo="info">Aberto a todos</Badge>
            <h2>Aprenda teoria musical de graça</h2>
            <p>Lições curtas sobre pauta, figuras, compasso e escalas. Entre com sua conta de aluno para fazer os exercícios e acompanhar sua nota.</p>
            <Botao tamanho="g" para={licoes?.[0] ? `/teoria/licao/${licoes[0].id}` : '/teoria'}>
              Começar a primeira lição
            </Botao>
          </div>
          <div className={estilos.grade2}>
            {(licoes ?? []).slice(0, 4).map((l) => (
              <Link key={l.id} to={`/teoria/licao/${l.id}`} className={estilos.licao}>
                <div className={estilos.licaoTopo}>
                  <IconeCirculo nome="book" tamanho={34} />
                  <Badge tipo={l.nivel === 'INICIANTE' ? 'sucesso' : 'neutro'}>{NIVEIS[l.nivel] ?? l.nivel}</Badge>
                </div>
                <strong>{l.titulo}</strong>
                <small>
                  <Icone nome="clock" tamanho={14} /> {l.minutosLeitura} min de leitura
                </small>
              </Link>
            ))}
            {!carregando && total === 0 && <p className="texto-secundario">{erro ? 'As lições aparecem aqui quando o servidor estiver no ar.' : 'As primeiras lições estão sendo preparadas.'}</p>}
          </div>
        </div>
      </section>

      <section id="rede" className="container">
        <div className={estilos.rede}>
          <IconeCirculo nome="users" tamanho={48} />
          <div>
            <h3>Parte da Rede MGA</h3>
            <p>A F25 integra a Rede MGA, que reúne filarmônicas regidas pelo mesmo maestro. Cada banda tem sua própria identidade visual e seu próprio acervo.</p>
          </div>
          <Botao tipo="soft" para="/login">
            Área da banda
          </Botao>
        </div>
      </section>
    </>
  );
}

export default Inicio;
