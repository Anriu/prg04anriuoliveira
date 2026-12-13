/**
 * Primeira tela da área logada. Cada perfil tem o seu painel:
 * admin e maestro veem números e pendências da banda; monitor, a turma e as aulas;
 * músico e aluno têm um início no formato do celular.
 */
import { Link } from 'react-router-dom';
import { Badge, Card, Carregando, EstadoErro, StatCard } from '../../components/ui';
import Cabecalho from '../../components/Cabecalho';
import { useAuth } from '../../context/AuthContext';
import useDados from '../../hooks/useDados';
import { api } from '../../services/api';
import { apresentacoesApi, entregasFardaApi, instrumentosApi, materiaisApi, partiturasApi, pessoasApi, usuariosApi } from '../../services/crud';
import { dataComDia, ehFutura, hora } from '../../utils/formato';
import InicioMusico from './musico/Inicio';
import InicioAluno from './aluno/Inicio';
import estilos from './Painel.module.css';

const primeiroNome = (nome) => nome.split(' ')[0];
const proximas = (lista) => lista.filter((a) => ehFutura(a.data)).sort((a, b) => a.data.localeCompare(b.data));
const contar = (p) => p.catch(() => []);

function ListaApresentacoes({ apresentacoes }) {
  if (!apresentacoes.length) return <p className="texto-secundario">Nenhuma apresentação marcada.</p>;
  return (
    <ul className={estilos.lista}>
      {apresentacoes.slice(0, 4).map((a) => (
        <li key={a.id}>
          <span className={estilos.data}>{dataComDia(a.data).split(', ')[1]}</span>
          <div>
            <strong>{a.descricao || a.local}</strong>
            <small>
              {a.local}
              {a.horario ? ` · ${hora(a.horario)}` : ''} · {a.repertorio?.length ?? 0} músicas
            </small>
          </div>
        </li>
      ))}
    </ul>
  );
}

function PainelAdmin({ nome }) {
  const { dados, carregando, erro, recarregar } = useDados(async () => {
    const [pessoas, usuarios, instrumentos, materiais, apresentacoes, entregasFarda, pedidos] = await Promise.all([
      pessoasApi.listar(),
      usuariosApi.listar(),
      instrumentosApi.listar(),
      materiaisApi.listar(),
      contar(apresentacoesApi.listar()),
      contar(entregasFardaApi.listar()),
      api.get('/pedidoscadastro/findall?size=100').then((p) => p.content),
    ]);
    return { pessoas, usuarios, instrumentos, materiais, apresentacoes, entregasFarda, pedidos };
  });
  if (carregando && !dados) return <Carregando />;
  if (erro) return <EstadoErro erro={erro} aoTentar={recarregar} />;
  const baixo = dados.materiais.filter((m) => m.quantidadeEstoque <= 5);
  const atrasadas = dados.entregasFarda.filter((e) => e.dataDevolucaoPrevista && !ehFutura(e.dataDevolucaoPrevista));

  return (
    <>
      <Cabecalho titulo={`Olá, ${primeiroNome(nome)}`} subtitulo="Visão geral da banda" />
      <div className={estilos.stats}>
        <StatCard icone="users" valor={dados.pessoas.length} rotulo="Pessoas" detalhe={`${dados.pessoas.filter((p) => p.tipo === 'Aluno').length} alunos`} para="/app/pessoas" />
        <StatCard icone="shield" valor={dados.usuarios.filter((u) => u.ativo).length} rotulo="Contas ativas" detalhe={dados.pedidos.length ? `${dados.pedidos.length} pedido(s) de acesso` : undefined} alerta={dados.pedidos.length > 0} para="/app/usuarios" />
        <StatCard icone="music" valor={dados.instrumentos.length} rotulo="Instrumentos" para="/app/instrumentos" />
        <StatCard icone="package" valor={baixo.length} rotulo="Materiais com estoque baixo" alerta={baixo.length > 0} para="/app/materiais" />
      </div>
      <div className={estilos.grade}>
        <Card titulo="Próximas apresentações" acao={<Link to="/app/apresentacoes">Ver agenda</Link>}>
          <ListaApresentacoes apresentacoes={proximas(dados.apresentacoes)} />
        </Card>
        <Card titulo="Pendências">
          <ul className={estilos.lista}>
            <li>
              <div>
                <strong>Pedidos de acesso</strong>
                <small>Contas criadas pelo site aguardando aprovação</small>
              </div>
              <Badge tipo={dados.pedidos.length ? 'aviso' : 'sucesso'}>{String(dados.pedidos.length)}</Badge>
            </li>
            <li>
              <div>
                <strong>Fardas com devolução atrasada</strong>
                <small>Em Fardamento &gt; Entregas</small>
              </div>
              <Badge tipo={atrasadas.length ? 'perigo' : 'sucesso'}>{String(atrasadas.length)}</Badge>
            </li>
            <li>
              <div>
                <strong>Pessoas sem login</strong>
                <small>Cadastradas, mas ainda sem acesso ao sistema</small>
              </div>
              <Badge>{String(dados.pessoas.length - dados.usuarios.filter((u) => u.pessoa).length)}</Badge>
            </li>
          </ul>
        </Card>
      </div>
    </>
  );
}

function PainelMaestro({ nome }) {
  const { dados, carregando, erro, recarregar } = useDados(async () => {
    const [partituras, apresentacoes, opinioes, prontos, pedidos] = await Promise.all([
      partiturasApi.listar('nome,asc'),
      apresentacoesApi.listar(),
      api.get('/opinioes/findall?size=500').then((p) => p.content),
      contar(api.get('/diagnosticos/listarprontosparabanda')),
      api.get('/pedidoscadastro/findall?size=100').then((p) => p.content),
    ]);
    return { partituras, apresentacoes, opinioes, prontos, pedidos };
  });
  if (carregando && !dados) return <Carregando />;
  if (erro) return <EstadoErro erro={erro} aoTentar={recarregar} />;
  const futuras = proximas(dados.apresentacoes);
  const novas = dados.opinioes.filter((o) => o.situacao === 'NOVA').length;
  const semPdf = dados.partituras.filter((p) => !p.partes?.length || p.partes.some((x) => !x.arquivo));

  return (
    <>
      <Cabecalho titulo={`Olá, ${primeiroNome(nome)}`} subtitulo="Repertório, agenda e escola" />
      <div className={estilos.stats}>
        <StatCard icone="file" valor={dados.partituras.length} rotulo="Partituras" detalhe={semPdf.length ? `${semPdf.length} com PDF faltando` : 'Todas com PDF'} para="/app/repertorio" />
        <StatCard icone="calendar" valor={futuras.length} rotulo="Apresentações marcadas" detalhe={futuras[0] ? `Próxima: ${dataComDia(futuras[0].data)}` : undefined} para="/app/apresentacoes" />
        <StatCard icone="message" valor={novas} rotulo="Opiniões sem ler" alerta={novas > 0} para="/app/opinioes" />
        <StatCard icone="award" valor={dados.prontos.length} rotulo="Alunos prontos para a banda" para="/app/escola" />
      </div>
      <div className={estilos.grade}>
        <Card titulo="Próximas apresentações" acao={<Link to="/app/apresentacoes">Ver agenda</Link>}>
          <ListaApresentacoes apresentacoes={futuras} />
        </Card>
        <Card titulo="Precisa de atenção">
          <ul className={estilos.lista}>
            {dados.pedidos.length > 0 && (
              <li>
                <div>
                  <strong>Pedidos de acesso</strong>
                  <small>Aprove em Músicos</small>
                </div>
                <Badge tipo="aviso">{String(dados.pedidos.length)}</Badge>
              </li>
            )}
            {semPdf.slice(0, 5).map((p) => (
              <li key={p.id}>
                <div>
                  <strong>{p.nome}</strong>
                  <small>{p.partes?.length ? 'Partes sem PDF' : 'Nenhuma parte cadastrada'}</small>
                </div>
                <Link to={`/app/repertorio/${p.id}`}>Abrir</Link>
              </li>
            ))}
            {!dados.pedidos.length && !semPdf.length && <p className="texto-secundario">Nada pendente.</p>}
          </ul>
        </Card>
      </div>
    </>
  );
}

function PainelMonitor({ nome }) {
  const { dados, carregando, erro, recarregar } = useDados(async () => {
    const [alunos, aulas, partes, opinioes] = await Promise.all([
      api.get('/minhaconta/alunos'),
      api.get('/aulas/minhas'),
      api.get('/minhaconta/partes'),
      contar(api.get('/opinioes/findall?size=500').then((p) => p.content)),
    ]);
    return { alunos, aulas, partes, opinioes };
  });
  if (carregando && !dados) return <Carregando />;
  if (erro) return <EstadoErro erro={erro} aoTentar={recarregar} />;
  const futuras = proximas(dados.aulas);
  const novas = dados.opinioes.filter((o) => o.situacao === 'NOVA').length;

  return (
    <>
      <Cabecalho titulo={`Olá, ${primeiroNome(nome)}`} subtitulo="Sua turma e suas aulas" />
      <div className={estilos.stats}>
        <StatCard icone="users" valor={dados.alunos.length} rotulo="Alunos na turma" para="/app/turma" />
        <StatCard icone="clipboard" valor={futuras.length} rotulo="Aulas marcadas" detalhe={futuras[0] ? `Próxima: ${dataComDia(futuras[0].data)}` : 'Planeje a próxima'} para="/app/aulas" />
        <StatCard icone="file" valor={dados.partes.filter((p) => p.liberadaParaAlunos).length} rotulo="Partes liberadas aos alunos" detalhe={`de ${dados.partes.length} do naipe`} para="/app/partes" />
        <StatCard icone="message" valor={novas} rotulo="Opiniões sem ler" alerta={novas > 0} para="/app/opinioes" />
      </div>
      <div className={estilos.grade}>
        <Card titulo="Próximas aulas" acao={<Link to="/app/aulas">Ver todas</Link>}>
          {!futuras.length && <p className="texto-secundario">Nenhuma aula marcada.</p>}
          <ul className={estilos.lista}>
            {futuras.slice(0, 4).map((a) => (
              <li key={a.id}>
                <span className={estilos.data}>{dataComDia(a.data).split(', ')[1]}</span>
                <div>
                  <strong>{a.titulo}</strong>
                  <small>{a.horarioInicio ? hora(a.horarioInicio) : 'Sem horário'}</small>
                </div>
                <Link to={`/app/aulas/${a.id}`}>Chamada</Link>
              </li>
            ))}
          </ul>
        </Card>
        <Card titulo="Turma" acao={<Link to="/app/turma">Ver turma</Link>}>
          {!dados.alunos.length && <p className="texto-secundario">Nenhum aluno ligado a você ainda.</p>}
          <ul className={estilos.lista}>
            {dados.alunos.slice(0, 6).map((a) => (
              <li key={a.id}>
                <div>
                  <strong>{a.nome}</strong>
                  <small>{a.instrumento?.nome ?? 'Sem instrumento'}</small>
                </div>
                <Link to={`/app/turma/${a.id}`}>Ficha</Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

function Painel() {
  const { sessao } = useAuth();
  if (sessao.perfil === 'ADMIN') return <PainelAdmin nome={sessao.nome} />;
  if (sessao.perfil === 'MAESTRO') return <PainelMaestro nome={sessao.nome} />;
  if (sessao.perfil === 'MONITOR') return <PainelMonitor nome={sessao.nome} />;
  if (sessao.perfil === 'MUSICO') return <InicioMusico />;
  return <InicioAluno />;
}

export default Painel;
