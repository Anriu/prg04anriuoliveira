/** Plano de aula: título, data, horários, objetivo, material e lista de atividades com minutos. */
import { useState } from 'react';
import PropTypes from 'prop-types';
import { Aviso, BotaoIcone, Botao, Campo, Modal } from '../../../components/ui';
import { aulasApi, textoDoErro } from '../../../services/crud';
import { hojeIso } from '../../../utils/formato';
import estilos from './FormAula.module.css';

const hhmm = (v) => (v ? String(v).slice(0, 5) : '');

/** Corpo do PUT/POST a partir de uma aula da API (usado também ao marcar atividades na tela da aula). */
export const corpoDaAula = (a) => ({
  titulo: a.titulo,
  data: a.data,
  horarioInicio: hhmm(a.horarioInicio) || null,
  horarioFim: hhmm(a.horarioFim) || null,
  objetivo: a.objetivo || null,
  materialApoio: a.materialApoio || null,
  observacaoGeral: a.observacaoGeral || null,
  atividades: (a.atividades ?? []).map((x) => ({ descricao: x.descricao, minutos: x.minutos ?? null, concluida: Boolean(x.concluida) })),
});

function FormAula({ aula, aoFechar, aoSalvar }) {
  const nova = !aula.id;
  const [form, setForm] = useState({
    titulo: aula.titulo ?? '',
    data: aula.data ?? hojeIso(),
    horarioInicio: hhmm(aula.horarioInicio),
    horarioFim: hhmm(aula.horarioFim),
    objetivo: aula.objetivo ?? '',
    materialApoio: aula.materialApoio ?? '',
    observacaoGeral: aula.observacaoGeral ?? '',
  });
  const [atividades, setAtividades] = useState(() => (aula.atividades?.length ? aula.atividades.map((x) => ({ ...x, minutos: x.minutos ?? '' })) : [{ descricao: '', minutos: '', concluida: false }]));
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);
  const mudar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const mudarAtividade = (i, campo, valor) => setAtividades((l) => l.map((a, j) => (j === i ? { ...a, [campo]: valor } : a)));
  const totalMinutos = atividades.reduce((s, a) => s + (Number(a.minutos) || 0), 0);

  const salvar = async (e) => {
    e.preventDefault();
    const novos = {};
    if (!form.titulo.trim()) novos.titulo = 'Dê um título para a aula.';
    if (!form.data) novos.data = 'Escolha a data.';
    if (form.horarioInicio && form.horarioFim && form.horarioFim <= form.horarioInicio) novos.horarioFim = 'O término precisa ser depois do início.';
    setErros(novos);
    setErroGeral('');
    if (Object.keys(novos).length) return;
    const corpo = corpoDaAula({ ...form, titulo: form.titulo.trim(), atividades: atividades.filter((a) => a.descricao.trim()).map((a) => ({ ...a, minutos: a.minutos === '' ? null : Number(a.minutos) })) });
    setSalvando(true);
    try {
      const salva = nova ? await aulasApi.salvar(corpo) : await aulasApi.atualizar({ ...corpo, id: aula.id });
      aoSalvar(salva, nova);
    } catch (falha) {
      setErroGeral(textoDoErro(falha));
      setSalvando(false);
    }
  };

  return (
    <Modal aberto aoFechar={aoFechar} titulo={nova ? 'Nova aula' : 'Editar aula'} largura={680}>
      <form className={estilos.form} onSubmit={salvar} noValidate>
        {erroGeral && <Aviso tipo="erro">{erroGeral}</Aviso>}
        <Campo rotulo="Título" name="titulo" value={form.titulo} onChange={mudar} erro={erros.titulo} placeholder="Ex.: Aula 14 · Leitura em 2/4" />
        <div className={estilos.tres}>
          <Campo rotulo="Data" name="data" type="date" value={form.data} onChange={mudar} erro={erros.data} />
          <Campo rotulo="Início" name="horarioInicio" type="time" value={form.horarioInicio} onChange={mudar} />
          <Campo rotulo="Término" name="horarioFim" type="time" value={form.horarioFim} onChange={mudar} erro={erros.horarioFim} />
        </div>
        <Campo rotulo="Objetivo (opcional)" name="objetivo" value={form.objetivo} onChange={mudar} />
        <Campo rotulo="Material de apoio (opcional)" name="materialApoio" value={form.materialApoio} onChange={mudar} placeholder="Ex.: Método Da Capo, pág. 12" />

        <fieldset className={estilos.atividades}>
          <legend>
            Atividades <small className="texto-secundario">{totalMinutos ? `· ${totalMinutos} min` : ''}</small>
          </legend>
          {atividades.map((a, i) => (
            <div key={i} className={estilos.atividade}>
              <Campo rotulo={`Atividade ${i + 1}`} className={estilos.descricao} value={a.descricao} onChange={(e) => mudarAtividade(i, 'descricao', e.target.value)} placeholder="Ex.: Aquecimento com notas longas" />
              <Campo rotulo="Min" className={estilos.minutos} type="number" min="0" value={a.minutos} onChange={(e) => mudarAtividade(i, 'minutos', e.target.value)} />
              <BotaoIcone icone="trash" titulo={`Remover atividade ${i + 1}`} perigo onClick={() => setAtividades((l) => l.filter((_, j) => j !== i))} />
            </div>
          ))}
          <Botao tipo="ghost" tamanho="p" icone="plus" onClick={() => setAtividades((l) => [...l, { descricao: '', minutos: '', concluida: false }])}>
            Adicionar atividade
          </Botao>
        </fieldset>

        <Campo rotulo="Observação geral (opcional)" name="observacaoGeral" multilinha value={form.observacaoGeral} onChange={mudar} />
        <div className={estilos.rodape}>
          <Botao tipo="soft" onClick={aoFechar}>
            Cancelar
          </Botao>
          <Botao type="submit" carregando={salvando}>
            {nova ? 'Criar aula' : 'Salvar'}
          </Botao>
        </div>
      </form>
    </Modal>
  );
}

FormAula.propTypes = { aula: PropTypes.object.isRequired, aoFechar: PropTypes.func.isRequired, aoSalvar: PropTypes.func.isRequired };
export default FormAula;
