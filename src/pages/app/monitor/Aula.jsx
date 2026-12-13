/**
 * Uma aula: plano com atividades para marcar como feitas e a chamada da turma (P/F/J).
 * O monitor registra; admin e maestro só consultam (a API também barra).
 */
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Avatar, Aviso, Botao, Campo, Card, Carregando, EstadoErro, EstadoVazio, useToast } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import { useAuth } from '../../../context/AuthContext';
import useDados from '../../../hooks/useDados';
import { api } from '../../../services/api';
import { aulasApi, textoDoErro } from '../../../services/crud';
import { dataComDia, hora } from '../../../utils/formato';
import { corpoDaAula } from './FormAula';
import estilos from './Aula.module.css';

const SITUACOES = [
  { valor: 'PRESENTE', curto: 'P', rotulo: 'Presente' },
  { valor: 'FALTA', curto: 'F', rotulo: 'Falta' },
  { valor: 'JUSTIFICADA', curto: 'J', rotulo: 'Justificada' },
];

function Aula() {
  const { id } = useParams();
  const { sessao } = useAuth();
  const avisar = useToast();
  const monitor = sessao.perfil === 'MONITOR';
  const { dados, carregando, erro, recarregar } = useDados(async () => {
    const [aula, chamada, alunos] = await Promise.all([aulasApi.buscar(id), api.get(`/aulas/chamada/${id}`), monitor ? api.get('/minhaconta/alunos') : Promise.resolve([])]);
    return { aula, chamada, alunos };
  }, [id]);
  const [presencas, setPresencas] = useState({});
  const [salvando, setSalvando] = useState(false);
  const [erroChamada, setErroChamada] = useState('');

  useEffect(() => {
    if (!dados) return;
    const mapa = {};
    dados.alunos.forEach((a) => {
      mapa[a.id] = { nome: a.nome, situacao: null, justificativa: '' };
    });
    dados.chamada.forEach((p) => {
      mapa[p.aluno.id] = { nome: p.aluno.nome, situacao: p.situacao, justificativa: p.justificativa ?? '' };
    });
    setPresencas(mapa);
  }, [dados]);

  if (carregando && !dados) return <Carregando />;
  if (erro) return <EstadoErro erro={erro} aoTentar={recarregar} />;
  const { aula } = dados;
  const lista = Object.entries(presencas).sort((a, b) => a[1].nome.localeCompare(b[1].nome));
  const resumo = SITUACOES.map((s) => ({ ...s, total: lista.filter(([, p]) => p.situacao === s.valor).length }));

  const marcar = (alunoId, situacao) => setPresencas((m) => ({ ...m, [alunoId]: { ...m[alunoId], situacao } }));
  const todosPresentes = () => setPresencas((m) => Object.fromEntries(Object.entries(m).map(([k, p]) => [k, { ...p, situacao: p.situacao ?? 'PRESENTE' }])));

  const salvarChamada = async () => {
    const marcados = lista.filter(([, p]) => p.situacao);
    if (!marcados.length) {
      setErroChamada('Marque pelo menos um aluno.');
      return;
    }
    setErroChamada('');
    setSalvando(true);
    try {
      await api.put(`/aulas/chamada/${id}`, {
        presencas: marcados.map(([alunoId, p]) => ({ alunoId: Number(alunoId), situacao: p.situacao, justificativa: p.situacao === 'JUSTIFICADA' ? p.justificativa || null : null })),
      });
      avisar('Chamada salva');
      recarregar();
    } catch (e) {
      setErroChamada(textoDoErro(e));
    } finally {
      setSalvando(false);
    }
  };

  const alternarAtividade = async (indice) => {
    const atividades = aula.atividades.map((a, i) => (i === indice ? { ...a, concluida: !a.concluida } : a));
    try {
      await aulasApi.atualizar({ ...corpoDaAula({ ...aula, atividades }), id: aula.id });
      recarregar();
    } catch (e) {
      avisar(textoDoErro(e), 'erro');
    }
  };

  return (
    <>
      <p className={estilos.migalhas}>
        <Link to={monitor ? '/app/aulas' : '/app/escola'}>{monitor ? 'Aulas' : 'Escola'}</Link> / {aula.titulo}
      </p>
      <Cabecalho titulo={aula.titulo} subtitulo={`${dataComDia(aula.data)}${aula.horarioInicio ? ` · ${hora(aula.horarioInicio)}${aula.horarioFim ? ` às ${hora(aula.horarioFim)}` : ''}` : ''}${aula.monitor ? ` · ${aula.monitor.nome}` : ''}`} />

      <div className={estilos.grade}>
        <Card titulo="Plano da aula">
          {aula.objetivo && (
            <p className={estilos.item}>
              <span>Objetivo</span>
              {aula.objetivo}
            </p>
          )}
          {aula.materialApoio && (
            <p className={estilos.item}>
              <span>Material</span>
              {aula.materialApoio}
            </p>
          )}
          <h3 className={estilos.subtitulo}>Atividades</h3>
          {!aula.atividades?.length && <p className="texto-secundario">Sem atividades no plano.</p>}
          <ul className={estilos.atividades}>
            {(aula.atividades ?? []).map((a, i) => (
              <li key={i}>
                <label>
                  <input type="checkbox" checked={Boolean(a.concluida)} disabled={!monitor} onChange={() => alternarAtividade(i)} />
                  <span className={a.concluida ? estilos.feita : ''}>{a.descricao}</span>
                </label>
                {a.minutos ? <small className="texto-secundario">{a.minutos} min</small> : null}
              </li>
            ))}
          </ul>
          {aula.observacaoGeral && <p className={estilos.obs}>{aula.observacaoGeral}</p>}
        </Card>

        <Card
          titulo="Chamada"
          acao={
            <div className={estilos.resumo}>
              {resumo.map((s) => (
                <span key={s.valor} className={estilos[`r${s.curto}`]}>
                  {s.curto} {s.total}
                </span>
              ))}
            </div>
          }
        >
          {lista.length === 0 && <EstadoVazio icone="users" titulo="Nenhum aluno na turma" />}
          {erroChamada && <Aviso tipo="erro">{erroChamada}</Aviso>}
          <ul className={estilos.chamada}>
            {lista.map(([alunoId, p]) => (
              <li key={alunoId}>
                <div className={estilos.aluno}>
                  <Avatar nome={p.nome} tamanho={32} />
                  <span className={estilos.nome}>{p.nome}</span>
                  <div className={estilos.botoes} role="radiogroup" aria-label={`Presença de ${p.nome}`}>
                    {SITUACOES.map((s) => (
                      <button
                        key={s.valor}
                        type="button"
                        role="radio"
                        aria-checked={p.situacao === s.valor}
                        aria-label={s.rotulo}
                        title={s.rotulo}
                        disabled={!monitor}
                        className={`${estilos.situacao} ${p.situacao === s.valor ? estilos[`ativo${s.curto}`] : ''}`}
                        onClick={() => marcar(alunoId, s.valor)}
                      >
                        {s.curto}
                      </button>
                    ))}
                  </div>
                </div>
                {p.situacao === 'JUSTIFICADA' && (
                  <Campo
                    rotulo="Justificativa"
                    value={p.justificativa}
                    disabled={!monitor}
                    onChange={(e) => setPresencas((m) => ({ ...m, [alunoId]: { ...m[alunoId], justificativa: e.target.value } }))}
                    placeholder="Ex.: atestado"
                  />
                )}
              </li>
            ))}
          </ul>
          {monitor && lista.length > 0 && (
            <div className={estilos.rodape}>
              <Botao tipo="ghost" onClick={todosPresentes}>
                Marcar todos presentes
              </Botao>
              <Botao onClick={salvarChamada} carregando={salvando}>
                Salvar chamada
              </Botao>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}

export default Aula;
