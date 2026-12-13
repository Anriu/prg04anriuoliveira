/**
 * Opiniões dos alunos (admin, maestro e monitor). O monitor recebe da API só as do seu naipe.
 * Abrir uma opinião nova marca como lida; dá para responder e ver a média das músicas avaliadas.
 */
import { useCallback, useState } from 'react';
import { Avatar, Aviso, Badge, BotaoIcone, Botao, Busca, Campo, Card, Carregando, EstadoErro, EstadoVazio, Filtros, Modal, Paginacao, useToast } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import ConfirmarExclusao from '../../../components/ConfirmarExclusao';
import { useAuth } from '../../../context/AuthContext';
import useDados from '../../../hooks/useDados';
import useListaLocal from '../../../hooks/useListaLocal';
import { api } from '../../../services/api';
import { textoDoErro } from '../../../services/crud';
import estilos from './Opinioes.module.css';

export const TIPOS_OPINIAO = {
  SUGESTAO: { rotulo: 'Sugestão', badge: 'info' },
  RECLAMACAO: { rotulo: 'Reclamação', badge: 'perigo' },
  ELOGIO: { rotulo: 'Elogio', badge: 'sucesso' },
  AVALIACAO_REPERTORIO: { rotulo: 'Avaliação de música', badge: 'aviso' },
};
export const SITUACAO = { NOVA: { rotulo: 'Nova', badge: 'aviso' }, LIDA: { rotulo: 'Lida', badge: 'neutro' }, RESPONDIDA: { rotulo: 'Respondida', badge: 'sucesso' } };
const dataHora = (v) => (v ? new Date(v).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '');
export const estrelas = (n) => '★'.repeat(n ?? 0) + '☆'.repeat(5 - (n ?? 0));

const FILTROS = [
  { valor: 'todos', rotulo: 'Todas' },
  { valor: 'NOVA', rotulo: 'Novas' },
  ...Object.entries(TIPOS_OPINIAO).map(([valor, t]) => ({ valor, rotulo: t.rotulo })),
];

function Detalhe({ opiniao, aoFechar, aoMudar }) {
  const avisar = useToast();
  const [resposta, setResposta] = useState(opiniao.resposta ?? '');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const tipo = TIPOS_OPINIAO[opiniao.tipo];

  const responder = async () => {
    if (!resposta.trim()) {
      setErro('Escreva a resposta.');
      return;
    }
    setSalvando(true);
    try {
      await api.put(`/opinioes/responder/${opiniao.id}`, { resposta: resposta.trim() });
      avisar('Resposta enviada');
      aoMudar();
      aoFechar();
    } catch (e) {
      setErro(textoDoErro(e));
      setSalvando(false);
    }
  };

  return (
    <Modal aberto aoFechar={aoFechar} titulo={tipo?.rotulo ?? 'Opinião'} descricao={`${opiniao.anonima ? 'Anônima' : opiniao.autor?.nome ?? 'Aluno'} · ${opiniao.naipe ?? 'sem naipe'} · ${dataHora(opiniao.dataEnvio)}`}>
      {opiniao.partitura && (
        <p className={estilos.musica}>
          {opiniao.partitura.nome} <span className={estilos.estrelas}>{estrelas(opiniao.nota)}</span>
        </p>
      )}
      <blockquote className={estilos.texto}>{opiniao.texto}</blockquote>
      {erro && <Aviso tipo="erro">{erro}</Aviso>}
      <Campo rotulo="Resposta para o aluno" multilinha value={resposta} onChange={(e) => setResposta(e.target.value)} dica={opiniao.anonima ? 'Opinião anônima: a resposta fica registrada, mas o aluno não é identificado.' : 'O aluno vê a resposta na área dele.'} />
      <div className={estilos.rodape}>
        <Botao tipo="soft" onClick={aoFechar}>
          Fechar
        </Botao>
        <Botao onClick={responder} carregando={salvando}>
          {opiniao.resposta ? 'Atualizar resposta' : 'Responder'}
        </Botao>
      </div>
    </Modal>
  );
}

function Opinioes() {
  const { sessao } = useAuth();
  const avisar = useToast();
  const { dados, carregando, erro, recarregar } = useDados(async () => {
    const [pagina, medias] = await Promise.all([api.get('/opinioes/findall?size=500&sort=dataEnvio,desc'), api.get('/opinioes/mediasrepertorio')]);
    return { opinioes: pagina.content, medias };
  });
  const [aberta, setAberta] = useState(null);
  const [excluindo, setExcluindo] = useState(null);
  const lista = useListaLocal(
    dados?.opinioes,
    useCallback((o, f) => (f === 'NOVA' ? o.situacao === 'NOVA' : o.tipo === f), []),
    useCallback((o) => `${o.texto} ${o.partitura?.nome ?? ''} ${o.naipe ?? ''}`, []),
  );

  const abrir = async (o) => {
    setAberta(o);
    if (o.situacao === 'NOVA') {
      try {
        await api.put(`/opinioes/marcarlida/${o.id}`);
        recarregar();
      } catch {
        /* marcar como lida é só conveniência */
      }
    }
  };

  const novas = dados?.opinioes.filter((o) => o.situacao === 'NOVA').length ?? 0;

  return (
    <>
      <Cabecalho titulo={sessao.perfil === 'MONITOR' ? 'Opiniões do naipe' : 'Opiniões dos alunos'} subtitulo={novas ? `${novas} sem ler` : 'Sugestões, reclamações, elogios e avaliações do repertório'}>
        <Busca valor={lista.busca} aoMudar={lista.setBusca} />
      </Cabecalho>
      <Filtros opcoes={FILTROS} valor={lista.filtro} aoMudar={lista.setFiltro} />
      {carregando && !dados && <Carregando />}
      {erro && <EstadoErro erro={erro} aoTentar={recarregar} />}
      {dados && (
        <div className={estilos.grade}>
          <div>
            {lista.visiveis.length === 0 && (
              <Card>
                <EstadoVazio icone="message" titulo="Nenhuma opinião por aqui" />
              </Card>
            )}
            <ul className={estilos.lista}>
              {lista.visiveis.map((o) => (
                <li key={o.id} className={o.situacao === 'NOVA' ? estilos.nova : ''}>
                  <button type="button" className={estilos.item} onClick={() => abrir(o)}>
                    <Avatar nome={o.anonima ? '?' : o.autor?.nome} tamanho={36} />
                    <div className={estilos.corpo}>
                      <div className={estilos.linha}>
                        <strong>{o.anonima ? 'Anônima' : o.autor?.nome ?? 'Aluno'}</strong>
                        <Badge tipo={TIPOS_OPINIAO[o.tipo]?.badge}>{TIPOS_OPINIAO[o.tipo]?.rotulo}</Badge>
                        <Badge tipo={SITUACAO[o.situacao]?.badge}>{SITUACAO[o.situacao]?.rotulo}</Badge>
                      </div>
                      {o.partitura && (
                        <small className={estilos.musica}>
                          {o.partitura.nome} <span className={estilos.estrelas}>{estrelas(o.nota)}</span>
                        </small>
                      )}
                      <p>{o.texto}</p>
                      <small className="texto-secundario">
                        {o.naipe ?? 'sem naipe'} · {dataHora(o.dataEnvio)}
                      </small>
                    </div>
                  </button>
                  {sessao.perfil === 'ADMIN' && <BotaoIcone icone="trash" titulo="Excluir opinião" perigo onClick={() => setExcluindo(o)} />}
                </li>
              ))}
            </ul>
            <Paginacao pagina={lista.pagina} totalPaginas={lista.totalPaginas} mostrando={lista.visiveis.length} total={lista.total} nome="opiniões" aoMudar={lista.setPagina} />
          </div>
          <Card titulo="Notas do repertório">
            {dados.medias.length === 0 && <p className="texto-secundario">Nenhuma música avaliada ainda.</p>}
            <ul className={estilos.medias}>
              {dados.medias.map((m) => (
                <li key={m.partituraId}>
                  <span>{m.nome}</span>
                  <strong>{Number(m.media).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</strong>
                  <small className="texto-secundario">{m.quantidade} votos</small>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
      {aberta && <Detalhe opiniao={aberta} aoFechar={() => setAberta(null)} aoMudar={recarregar} />}
      <ConfirmarExclusao
        item={excluindo ? 'esta opinião' : undefined}
        aoFechar={() => setExcluindo(null)}
        aoConfirmar={async () => {
          await api.delete(`/opinioes/delete/${excluindo.id}`);
          avisar('Opinião excluída');
          recarregar();
        }}
      />
    </>
  );
}

export default Opinioes;
