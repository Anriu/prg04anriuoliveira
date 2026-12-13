/**
 * Ficha do aluno: observações, diagnósticos (notas de 1 a 5) e progresso na teoria.
 * Usada pelo monitor (só os próprios alunos; a API confere) e também pela equipe.
 */
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Avatar, Badge, BarraProgresso, BotaoIcone, Botao, Card, Carregando, EstadoErro, useToast } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import ConfirmarExclusao from '../../../components/ConfirmarExclusao';
import FormGenerico from '../../../components/crud/FormGenerico';
import useDados from '../../../hooks/useDados';
import { api } from '../../../services/api';
import { diagnosticosApi, observacoesApi } from '../../../services/crud';
import { dataCurta, hojeIso } from '../../../utils/formato';
import { CAMPOS_DIAGNOSTICO, CAMPOS_OBSERVACAO, CRITERIOS, mediaDiagnostico, rotuloObservacao } from '../escola/constantes';
import estilos from './FichaAluno.module.css';

function FichaAluno() {
  const { id } = useParams();
  const avisar = useToast();
  const { dados, carregando, erro, recarregar } = useDados(async () => {
    const [alunos, observacoes, diagnosticos, progresso, licoes] = await Promise.all([
      api.get('/minhaconta/alunos').catch(() => []),
      api.get(`/observacoes/findbyaluno/${id}`),
      api.get(`/diagnosticos/findbyaluno/${id}`),
      api.get(`/teoria/progressoaluno/${id}`).catch(() => []),
      api.get('/teoria/listarlicoes', { publico: true }),
    ]);
    return { aluno: alunos.find((a) => String(a.id) === id), observacoes, diagnosticos, progresso, licoes };
  }, [id]);
  const [form, setForm] = useState(null);
  const [excluindo, setExcluindo] = useState(null);

  if (carregando && !dados) return <Carregando />;
  if (erro) return <EstadoErro erro={erro} aoTentar={recarregar} />;
  const { aluno, observacoes, diagnosticos, progresso, licoes } = dados;
  const nome = aluno?.nome ?? observacoes[0]?.aluno?.nome ?? diagnosticos[0]?.aluno?.nome ?? 'Aluno';
  const ultimo = diagnosticos[0];
  const feitas = progresso.filter((p) => p.tentativas > 0);
  const apis = { observacao: observacoesApi, diagnostico: diagnosticosApi };

  return (
    <>
      <p className={estilos.migalhas}>
        <Link to="/app/turma">Minha turma</Link> / {nome}
      </p>
      <div className={estilos.topo}>
        <Avatar nome={nome} tamanho={56} />
        <Cabecalho titulo={nome} subtitulo={[aluno?.instrumento?.nome, aluno?.matricula && `matrícula ${aluno.matricula}`].filter(Boolean).join(' · ') || 'Ficha do aluno'}>
          <Botao tipo="soft" icone="plus" onClick={() => setForm({ tipo: 'observacao', item: { data: hojeIso() } })}>
            Observação
          </Botao>
          <Botao icone="plus" onClick={() => setForm({ tipo: 'diagnostico', item: { data: hojeIso() } })}>
            Diagnóstico
          </Botao>
        </Cabecalho>
      </div>

      <div className={estilos.grade}>
        <Card titulo="Último diagnóstico" acao={ultimo && (ultimo.prontoParaBanda ? <Badge tipo="sucesso">Pronto para a banda</Badge> : <Badge>{dataCurta(ultimo.data)}</Badge>)}>
          {!ultimo && <p className="texto-secundario">Nenhum diagnóstico ainda.</p>}
          {ultimo && (
            <>
              <ul className={estilos.criterios}>
                {CRITERIOS.map(([c, rotulo]) => (
                  <li key={c}>
                    <span>{rotulo}</span>
                    <BarraProgresso valor={ultimo[c] ?? 0} maximo={5} rotulo={rotulo} />
                    <strong>{ultimo[c]}</strong>
                  </li>
                ))}
              </ul>
              <p className={estilos.media}>
                Média <strong>{mediaDiagnostico(ultimo).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</strong>
              </p>
              {ultimo.proximosPassos && <p className={estilos.passos}>{ultimo.proximosPassos}</p>}
            </>
          )}
        </Card>

        <Card titulo="Teoria musical" acao={<Badge tipo="info">{`${feitas.length} de ${licoes.length} lições`}</Badge>}>
          <BarraProgresso valor={feitas.length} maximo={licoes.length || 1} rotulo="Lições feitas" />
          <ul className={estilos.licoes}>
            {licoes.map((l) => {
              const p = progresso.find((x) => x.licao?.id === l.id);
              return (
                <li key={l.id}>
                  <span>{l.titulo}</span>
                  {p?.tentativas ? <Badge tipo={p.melhorNota >= 7 ? 'sucesso' : 'aviso'}>{`nota ${Number(p.melhorNota).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}`}</Badge> : <Badge>não fez</Badge>}
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <div className={estilos.grade}>
        <Card titulo={`Observações (${observacoes.length})`}>
          {observacoes.length === 0 && <p className="texto-secundario">Nenhuma observação.</p>}
          <ul className={estilos.registros}>
            {observacoes.map((o) => (
              <li key={o.id}>
                <div className={estilos.cabecalhoRegistro}>
                  <Badge>{rotuloObservacao(o.tipo)}</Badge>
                  <small className="texto-secundario">{dataCurta(o.data)}</small>
                  <span className={estilos.espaco} />
                  <BotaoIcone icone="edit" titulo="Editar observação" onClick={() => setForm({ tipo: 'observacao', item: o })} />
                  <BotaoIcone icone="trash" titulo="Excluir observação" perigo onClick={() => setExcluindo({ tipo: 'observacao', item: o })} />
                </div>
                <p>{o.texto}</p>
              </li>
            ))}
          </ul>
        </Card>
        <Card titulo={`Diagnósticos (${diagnosticos.length})`}>
          {diagnosticos.length === 0 && <p className="texto-secundario">Nenhum diagnóstico.</p>}
          <ul className={estilos.registros}>
            {diagnosticos.map((d) => (
              <li key={d.id}>
                <div className={estilos.cabecalhoRegistro}>
                  <strong>Média {mediaDiagnostico(d).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</strong>
                  <small className="texto-secundario">{dataCurta(d.data)}</small>
                  {d.prontoParaBanda && <Badge tipo="sucesso">Pronto</Badge>}
                  <span className={estilos.espaco} />
                  <BotaoIcone icone="edit" titulo="Editar diagnóstico" onClick={() => setForm({ tipo: 'diagnostico', item: d })} />
                  <BotaoIcone icone="trash" titulo="Excluir diagnóstico" perigo onClick={() => setExcluindo({ tipo: 'diagnostico', item: d })} />
                </div>
                {d.proximosPassos && <p>{d.proximosPassos}</p>}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {form && (
        <FormGenerico
          titulo={`${form.item.id ? 'Editar' : 'Nova'} ${form.tipo === 'observacao' ? 'observação' : 'diagnóstico'}`}
          descricao={nome}
          campos={form.tipo === 'observacao' ? CAMPOS_OBSERVACAO : CAMPOS_DIAGNOSTICO}
          item={form.item}
          aoFechar={() => setForm(null)}
          salvar={(corpo, novo) => {
            const final = { ...corpo, alunoId: Number(id) };
            return novo ? apis[form.tipo].salvar(final) : apis[form.tipo].atualizar({ ...final, id: form.item.id });
          }}
          aoSalvar={() => {
            setForm(null);
            avisar('Registro salvo');
            recarregar();
          }}
        />
      )}
      <ConfirmarExclusao
        item={excluindo ? (excluindo.tipo === 'observacao' ? 'esta observação' : 'este diagnóstico') : undefined}
        aoFechar={() => setExcluindo(null)}
        aoConfirmar={async () => {
          await apis[excluindo.tipo].excluir(excluindo.item.id);
          avisar('Registro excluído');
          recarregar();
        }}
      />
    </>
  );
}

export default FichaAluno;
