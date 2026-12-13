/**
 * Formulário de pessoa. Os campos mudam com o tipo, seguindo a herança da API:
 * Aluno (matrícula, instrumento, monitor) > Músico (+ naipe) > Monitor (+ bolsa); Maestro (+ contrato, salário).
 * O tipo pode ser trocado na edição (aluno vira músico, músico vira monitor). A API mantém
 * o mesmo cadastro e ajusta o perfil do login, que passa a valer no próximo acesso.
 */
import { useState } from 'react';
import PropTypes from 'prop-types';
import { Aviso, Botao, Campo, Modal } from '../../../components/ui';
import { pessoasApi, textoDoErro } from '../../../services/crud';
import { NAIPES, TIPOS_PESSOA } from '../../../config/pessoas';
import estilos from './Lista.module.css';

const paraTexto = (v) => (v === null || v === undefined ? '' : String(v));
const paraNumero = (v) => (v === '' ? null : Number(String(v).replace(',', '.')));
const paraId = (v) => (v === '' ? null : Number(v));

function FormPessoa({ pessoa, pessoas, instrumentos, aoFechar, aoSalvar }) {
  const nova = !pessoa.id;
  const [form, setForm] = useState({
    tipo: pessoa.tipo ?? 'Aluno',
    nome: paraTexto(pessoa.nome),
    cpf: paraTexto(pessoa.cpf),
    dataNascimento: paraTexto(pessoa.dataNascimento),
    anoEntrada: paraTexto(pessoa.anoEntrada ?? (pessoa.id ? '' : new Date().getFullYear())),
    instrumentoId: paraTexto(pessoa.instrumento?.id),
    monitorId: paraTexto(pessoa.monitor?.id),
    naipe: paraTexto(pessoa.naipe),
    bolsa: paraTexto(pessoa.bolsa),
    contrato: paraTexto(pessoa.contrato),
    salario: paraTexto(pessoa.salario),
  });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);

  const mudar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const { tipo } = form;
  const temMonitor = tipo === 'Aluno' || tipo === 'Musico';
  const temNaipe = tipo === 'Musico' || tipo === 'Monitor';
  const trocouTipo = !nova && tipo !== pessoa.tipo;
  const monitores = pessoas.filter((p) => p.tipo === 'Monitor' && p.id !== pessoa.id);

  const salvar = async (e) => {
    e.preventDefault();
    const novos = {};
    if (!form.nome.trim()) novos.nome = 'Informe o nome.';
    const ano = Number(form.anoEntrada);
    if (nova && form.anoEntrada && (!Number.isInteger(ano) || ano < 1900 || ano > new Date().getFullYear())) novos.anoEntrada = `Ano entre 1900 e ${new Date().getFullYear()}.`;
    if (form.cpf && !/^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/.test(form.cpf.trim())) novos.cpf = 'CPF com 11 dígitos (com ou sem pontos).';
    setErros(novos);
    setErroGeral('');
    if (Object.keys(novos).length) return;

    const corpo = {
      tipo,
      nome: form.nome.trim(),
      cpf: form.cpf.trim() || null,
      dataNascimento: form.dataNascimento.trim() || null,
      anoEntrada: form.anoEntrada ? Number(form.anoEntrada) : null,
      instrumentoId: paraId(form.instrumentoId),
      monitorId: temMonitor ? paraId(form.monitorId) : null,
      naipe: temNaipe ? form.naipe || null : null,
      bolsa: tipo === 'Monitor' ? (paraNumero(form.bolsa) ?? 0) : null,
      contrato: tipo === 'Maestro' ? form.contrato.trim() || null : null,
      salario: tipo === 'Maestro' ? (paraNumero(form.salario) ?? 0) : null,
    };
    setSalvando(true);
    try {
      const salva = nova ? await pessoasApi.salvar(corpo) : await pessoasApi.atualizar({ ...corpo, id: pessoa.id });
      aoSalvar(salva, nova);
    } catch (erro) {
      setErroGeral(textoDoErro(erro));
      setSalvando(false);
    }
  };

  return (
    <Modal
      aberto
      aoFechar={aoFechar}
      titulo={nova ? 'Nova pessoa' : `Editar ${pessoa.nome}`}
      descricao={nova ? 'Depois de salvar, você já pode criar o login dela.' : undefined}
      largura={620}
    >
      <form id="form-pessoa" className={estilos.formulario} onSubmit={salvar} noValidate>
        {erroGeral && <Aviso tipo="erro">{erroGeral}</Aviso>}
        <div className={estilos.grade2}>
          <Campo rotulo="Tipo" name="tipo" value={tipo} onChange={mudar} opcoes={TIPOS_PESSOA.map((t) => ({ valor: t.valor, rotulo: t.rotulo }))} dica={trocouTipo ? 'Se a pessoa tiver login, o acesso muda e ela precisa entrar de novo.' : undefined} />
          <Campo rotulo="Nome completo" name="nome" value={form.nome} onChange={mudar} erro={erros.nome} autoFocus />
        </div>
        <div className={estilos.grade2}>
          <Campo rotulo="CPF (opcional)" name="cpf" value={form.cpf} onChange={mudar} erro={erros.cpf} placeholder="000.000.000-00" inputMode="numeric" />
          <Campo rotulo="Nascimento (opcional)" name="dataNascimento" value={form.dataNascimento} onChange={mudar} placeholder="dd/mm/aaaa" />
        </div>
        <div className={estilos.grade2}>
          {nova ? (
            <Campo rotulo="Ano de entrada na banda" name="anoEntrada" value={form.anoEntrada} onChange={mudar} erro={erros.anoEntrada} inputMode="numeric" dica="A matrícula é gerada a partir deste ano." />
          ) : (
            <Campo rotulo="Matrícula" name="matricula" value={pessoa.matricula ?? ''} disabled readOnly dica={pessoa.anoEntrada ? `Entrou na banda em ${pessoa.anoEntrada}.` : undefined} />
          )}
          <Campo
            rotulo="Instrumento"
            name="instrumentoId"
            value={form.instrumentoId}
            onChange={mudar}
            opcoes={[{ valor: '', rotulo: 'Nenhum' }, ...instrumentos.map((i) => ({ valor: String(i.id), rotulo: `${i.nome}${i.numSerie ? ` · ${i.numSerie}` : ''}` }))]}
          />
        </div>
        {(temMonitor || temNaipe) && (
          <div className={estilos.grade2}>
            {temMonitor && (
              <Campo rotulo="Monitor responsável" name="monitorId" value={form.monitorId} onChange={mudar} opcoes={[{ valor: '', rotulo: 'Nenhum' }, ...monitores.map((m) => ({ valor: String(m.id), rotulo: m.nome }))]} />
            )}
            {temNaipe && <Campo rotulo="Naipe" name="naipe" value={form.naipe} onChange={mudar} sugestoes={NAIPES} placeholder="Ex.: Clarinetes" dica="Igual ao naipe escrito nas partituras." />}
          </div>
        )}
        {tipo === 'Monitor' && <Campo rotulo="Bolsa (R$)" name="bolsa" value={form.bolsa} onChange={mudar} inputMode="decimal" />}
        {tipo === 'Maestro' && (
          <div className={estilos.grade2}>
            <Campo rotulo="Contrato" name="contrato" value={form.contrato} onChange={mudar} />
            <Campo rotulo="Salário (R$)" name="salario" value={form.salario} onChange={mudar} inputMode="decimal" />
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <Botao tipo="soft" onClick={aoFechar}>
            Cancelar
          </Botao>
          <Botao type="submit" carregando={salvando}>
            {nova ? 'Cadastrar' : 'Salvar'}
          </Botao>
        </div>
      </form>
    </Modal>
  );
}

FormPessoa.propTypes = { pessoa: PropTypes.object.isRequired, pessoas: PropTypes.array.isRequired, instrumentos: PropTypes.array.isRequired, aoFechar: PropTypes.func.isRequired, aoSalvar: PropTypes.func.isRequired };
export default FormPessoa;
