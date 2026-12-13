/**
 * Formulário montado a partir de uma lista de campos. Usado pelas telas de cadastro simples
 * (instrumentos, materiais, fardamento, partituras, apresentações...), para não repetir o mesmo código.
 *
 * Cada campo: { nome, rotulo, tipo, obrigatorio, opcoes, mostrar, meia, dica, sugestoes, min, max, bloqueadoNaEdicao, deItem }
 * tipo: texto | email | numero | data | hora | select | multiselect | booleano | textarea
 */
import { useState } from 'react';
import PropTypes from 'prop-types';
import { Aviso, Botao, Campo, Modal, Toggle } from '../ui';
import { textoDoErro } from '../../services/crud';
import estilos from './Crud.module.css';

/** Valor inicial do formulário a partir do registro (ou vazio, para novo). */
export function valoresIniciais(campos, item = {}) {
  const valores = {};
  campos.forEach((c) => {
    const bruto = c.deItem ? c.deItem(item) : item[c.nome];
    if (c.tipo === 'multiselect') valores[c.nome] = (bruto ?? []).map(String);
    else if (c.tipo === 'booleano') valores[c.nome] = Boolean(bruto ?? c.padrao ?? false);
    else if (c.tipo === 'hora') valores[c.nome] = bruto ? String(bruto).slice(0, 5) : '';
    else valores[c.nome] = bruto === null || bruto === undefined ? (c.padrao ?? '') : String(bruto);
  });
  return valores;
}

/** Converte o formulário no corpo que a API espera ('' vira null, números viram número). */
export function corpoDoFormulario(campos, form) {
  const corpo = {};
  campos.forEach((c) => {
    if (c.mostrar && !c.mostrar(form)) {
      corpo[c.nome] = c.tipo === 'multiselect' ? [] : null;
      return;
    }
    const v = form[c.nome];
    if (c.tipo === 'multiselect') corpo[c.nome] = v.map(Number);
    else if (c.tipo === 'booleano') corpo[c.nome] = v;
    else if (v === '' || v === undefined) corpo[c.nome] = null;
    else if (c.tipo === 'numero' || c.inteiroId) corpo[c.nome] = Number(String(v).replace(',', '.'));
    else corpo[c.nome] = typeof v === 'string' ? v.trim() : v;
  });
  return corpo;
}

function CampoGenerico({ campo, valor, erro, aux, form, novo, aoMudar }) {
  const opcoes = typeof campo.opcoes === 'function' ? campo.opcoes(aux, form) : campo.opcoes;
  const comum = { rotulo: campo.rotulo + (campo.obrigatorio ? '' : ' (opcional)'), erro, dica: campo.dica, disabled: !novo && campo.bloqueadoNaEdicao };

  if (campo.tipo === 'booleano') {
    return (
      <div className={estilos.linhaToggle}>
        <span>{campo.rotulo}</span>
        <Toggle ligado={valor} aoMudar={(v) => aoMudar(campo.nome, v)} />
      </div>
    );
  }
  if (campo.tipo === 'multiselect') {
    return (
      <fieldset className={estilos.multi}>
        <legend>{comum.rotulo}</legend>
        {opcoes.length === 0 && <small className="texto-secundario">{campo.vazio ?? 'Nada para escolher ainda.'}</small>}
        <div className={estilos.multiLista}>
          {opcoes.map((o) => {
            const marcado = valor.includes(String(o.valor));
            return (
              <label key={o.valor} className={`${estilos.opcao} ${marcado ? estilos.marcada : ''}`}>
                <input
                  type="checkbox"
                  checked={marcado}
                  onChange={() => aoMudar(campo.nome, marcado ? valor.filter((x) => x !== String(o.valor)) : [...valor, String(o.valor)])}
                />
                {o.rotulo}
              </label>
            );
          })}
        </div>
        {erro && <small className={estilos.erro}>{erro}</small>}
      </fieldset>
    );
  }
  if (campo.tipo === 'select') {
    return <Campo {...comum} value={valor} onChange={(e) => aoMudar(campo.nome, e.target.value)} opcoes={[{ valor: '', rotulo: campo.obrigatorio ? 'Escolha' : 'Nenhum' }, ...opcoes]} />;
  }
  const tipos = { texto: 'text', email: 'email', numero: 'number', data: 'date', hora: 'time' };
  return (
    <Campo
      {...comum}
      type={tipos[campo.tipo] ?? 'text'}
      multilinha={campo.tipo === 'textarea'}
      value={valor}
      onChange={(e) => aoMudar(campo.nome, e.target.value)}
      sugestoes={campo.sugestoes}
      placeholder={campo.placeholder}
      min={campo.min}
      max={campo.max}
      inputMode={campo.tipo === 'numero' ? 'decimal' : undefined}
    />
  );
}

CampoGenerico.propTypes = { campo: PropTypes.object.isRequired, valor: PropTypes.any, erro: PropTypes.string, aux: PropTypes.object, form: PropTypes.object, novo: PropTypes.bool, aoMudar: PropTypes.func.isRequired };

function FormGenerico({ titulo, descricao, campos, item, aux, salvar, aoFechar, aoSalvar, largura = 620 }) {
  const novo = !item?.id;
  const [form, setForm] = useState(() => valoresIniciais(campos, item ?? {}));
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);
  const visiveis = campos.filter((c) => !c.mostrar || c.mostrar(form));

  const aoMudar = (nome, valor) => setForm((f) => ({ ...f, [nome]: valor }));

  const enviar = async (e) => {
    e.preventDefault();
    const novos = {};
    visiveis.forEach((c) => {
      const v = form[c.nome];
      if (c.obrigatorio && (c.tipo === 'multiselect' ? v.length === 0 : v === '' || v === undefined)) novos[c.nome] = 'Campo obrigatório.';
      if (c.tipo === 'numero' && v !== '' && Number.isNaN(Number(String(v).replace(',', '.')))) novos[c.nome] = 'Digite um número.';
      if (c.validar) {
        const msg = c.validar(v, form);
        if (msg) novos[c.nome] = msg;
      }
    });
    setErros(novos);
    setErroGeral('');
    if (Object.keys(novos).length) return;
    setSalvando(true);
    try {
      const salvo = await salvar(corpoDoFormulario(campos, form), novo);
      aoSalvar(salvo, novo);
    } catch (erro) {
      setErroGeral(textoDoErro(erro));
      setSalvando(false);
    }
  };

  return (
    <Modal aberto aoFechar={aoFechar} titulo={titulo} descricao={descricao} largura={largura}>
      <form className={estilos.formulario} onSubmit={enviar} noValidate>
        {erroGeral && <Aviso tipo="erro">{erroGeral}</Aviso>}
        <div className={estilos.grade}>
          {visiveis.map((c) => (
            <div key={c.nome} className={c.meia ? '' : estilos.inteira}>
              <CampoGenerico campo={c} valor={form[c.nome]} erro={erros[c.nome]} aux={aux} form={form} novo={novo} aoMudar={aoMudar} />
            </div>
          ))}
        </div>
        <div className={estilos.rodape}>
          <Botao tipo="soft" onClick={aoFechar}>
            Cancelar
          </Botao>
          <Botao type="submit" carregando={salvando}>
            {novo ? 'Cadastrar' : 'Salvar'}
          </Botao>
        </div>
      </form>
    </Modal>
  );
}

FormGenerico.propTypes = {
  titulo: PropTypes.string.isRequired,
  descricao: PropTypes.string,
  campos: PropTypes.array.isRequired,
  item: PropTypes.object,
  aux: PropTypes.object,
  salvar: PropTypes.func.isRequired,
  aoFechar: PropTypes.func.isRequired,
  aoSalvar: PropTypes.func.isRequired,
  largura: PropTypes.number,
};
export default FormGenerico;
