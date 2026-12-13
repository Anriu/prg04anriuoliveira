/**
 * Aluno > Enviar opinião: sugestão, reclamação, elogio ou nota para uma música.
 * Pode ser anônima (aí nem a coordenação sabe quem escreveu). Embaixo, as opiniões
 * identificadas que o aluno já mandou, com as respostas.
 */
import { useState } from 'react';
import { Aviso, Badge, Botao, Campo, Card, Toggle, useToast } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import useDados from '../../../hooks/useDados';
import { api } from '../../../services/api';
import { textoDoErro } from '../../../services/crud';
import { SITUACAO, TIPOS_OPINIAO, estrelas } from '../comum/Opinioes';
import estilos from './Opiniao.module.css';

const VAZIO = { tipo: 'SUGESTAO', texto: '', nota: 0, partituraId: '', anonima: false };

function Opiniao() {
  const avisar = useToast();
  const { dados, recarregar } = useDados(async () => {
    const [minhas, partes, apresentacoes] = await Promise.all([api.get('/opinioes/minhas'), api.get('/minhaconta/partes'), api.get('/minhaconta/apresentacoes')]);
    const musicas = new Map();
    partes.forEach((p) => p.partitura && musicas.set(p.partitura.id, p.partitura.nome));
    apresentacoes.forEach((a) => (a.repertorio ?? []).forEach((p) => musicas.set(p.id, p.nome)));
    return { minhas, musicas: [...musicas.entries()].sort((a, b) => a[1].localeCompare(b[1])) };
  });
  const [form, setForm] = useState(VAZIO);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const avaliacao = form.tipo === 'AVALIACAO_REPERTORIO';

  const enviar = async (e) => {
    e.preventDefault();
    const novos = {};
    if (!form.texto.trim()) novos.texto = 'Escreva sua opinião.';
    if (avaliacao && !form.partituraId) novos.partituraId = 'Escolha a música.';
    if (avaliacao && !form.nota) novos.nota = 'Dê uma nota de 1 a 5.';
    setErros(novos);
    setErroGeral('');
    if (Object.keys(novos).length) return;
    setEnviando(true);
    try {
      await api.post('/opinioes/enviar', {
        tipo: form.tipo,
        texto: form.texto.trim(),
        anonima: form.anonima,
        nota: avaliacao ? form.nota : null,
        partituraId: avaliacao ? Number(form.partituraId) : null,
      });
      avisar(form.anonima ? 'Opinião anônima enviada' : 'Opinião enviada');
      setForm(VAZIO);
      recarregar();
    } catch (falha) {
      setErroGeral(textoDoErro(falha));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <Cabecalho titulo="Enviar opinião" subtitulo="O maestro e o monitor do seu naipe leem tudo" />
      <div className={estilos.grade}>
        <Card como="form" onSubmit={enviar} noValidate className={estilos.form}>
          {erroGeral && <Aviso tipo="erro">{erroGeral}</Aviso>}
          <fieldset className={estilos.tipos}>
            <legend>Sobre o quê?</legend>
            {Object.entries(TIPOS_OPINIAO).map(([valor, t]) => (
              <label key={valor} className={`${estilos.tipo} ${form.tipo === valor ? estilos.marcado : ''}`}>
                <input type="radio" name="tipo" value={valor} checked={form.tipo === valor} onChange={() => setForm((f) => ({ ...f, tipo: valor }))} />
                {t.rotulo}
              </label>
            ))}
          </fieldset>
          {avaliacao && (
            <>
              <Campo
                rotulo="Música"
                value={form.partituraId}
                onChange={(e) => setForm((f) => ({ ...f, partituraId: e.target.value }))}
                erro={erros.partituraId}
                opcoes={[{ valor: '', rotulo: dados?.musicas.length ? 'Escolha' : 'Nenhuma música disponível' }, ...(dados?.musicas ?? []).map(([id, nome]) => ({ valor: String(id), rotulo: nome }))]}
              />
              <fieldset className={estilos.notas}>
                <legend>Nota</legend>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" aria-label={`${n} de 5`} aria-pressed={form.nota >= n} className={form.nota >= n ? estilos.cheia : ''} onClick={() => setForm((f) => ({ ...f, nota: n }))}>
                    ★
                  </button>
                ))}
                {erros.nota && <small className={estilos.erro}>{erros.nota}</small>}
              </fieldset>
            </>
          )}
          <Campo rotulo="Sua opinião" multilinha value={form.texto} onChange={(e) => setForm((f) => ({ ...f, texto: e.target.value }))} erro={erros.texto} placeholder="Escreva com calma. Seja específico para ajudar a banda a melhorar." />
          <div className={estilos.anonima}>
            <div>
              <strong>Enviar como anônima</strong>
              <small>Ninguém vê quem escreveu, nem a coordenação. Você também não recebe a resposta aqui.</small>
            </div>
            <Toggle ligado={form.anonima} aoMudar={(v) => setForm((f) => ({ ...f, anonima: v }))} />
          </div>
          <Botao type="submit" tamanho="g" larguraTotal carregando={enviando}>
            Enviar
          </Botao>
        </Card>

        <Card titulo="Minhas opiniões">
          {!dados?.minhas.length && <p className="texto-secundario">As opiniões identificadas que você enviar aparecem aqui, com a resposta.</p>}
          <ul className={estilos.minhas}>
            {(dados?.minhas ?? []).map((o) => (
              <li key={o.id}>
                <div className={estilos.linha}>
                  <Badge tipo={TIPOS_OPINIAO[o.tipo]?.badge}>{TIPOS_OPINIAO[o.tipo]?.rotulo}</Badge>
                  <Badge tipo={SITUACAO[o.situacao]?.badge}>{SITUACAO[o.situacao]?.rotulo}</Badge>
                </div>
                {o.partitura && (
                  <small>
                    {o.partitura.nome} <span className={estilos.estrelas}>{estrelas(o.nota)}</span>
                  </small>
                )}
                <p>{o.texto}</p>
                {o.resposta && (
                  <p className={estilos.resposta}>
                    <strong>Resposta:</strong> {o.resposta}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

export default Opiniao;
