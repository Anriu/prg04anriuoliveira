/**
 * Modal "Novo usuário" do protótipo. O login é ligado a uma pessoa já cadastrada
 * e o perfil vem do tipo dela; sem pessoa, a conta é de administrador.
 * Também serve para editar (sem senha) e para só redefinir a senha (soSenha).
 */
import { useState } from 'react';
import PropTypes from 'prop-types';
import { Aviso, Botao, Campo, Modal, Toggle } from '../../../components/ui';
import { textoDoErro, usuariosApi } from '../../../services/crud';
import { tipoPessoa } from '../../../config/pessoas';
import estilos from './Lista.module.css';

function FormUsuario({ usuario, soSenha = false, pessoaInicial, pessoas, usuarios, aoFechar, aoSalvar }) {
  const novo = !usuario;
  const ocupadas = new Set(usuarios.filter((u) => u.pessoa && u.id !== usuario?.id).map((u) => u.pessoa.id));
  const livres = pessoas.filter((p) => !ocupadas.has(p.id));

  const [form, setForm] = useState({
    pessoaId: String(usuario?.pessoa?.id ?? pessoaInicial ?? ''),
    login: usuario?.login ?? '',
    senha: '',
    confirmar: '',
    ativo: usuario?.ativo ?? true,
    admin: usuario?.perfil === 'ADMIN' && Boolean(usuario?.pessoa),
  });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);

  const pessoa = pessoas.find((p) => String(p.id) === form.pessoaId);
  const perfil = !pessoa ? 'ADMIN' : form.admin && pessoa.tipo === 'Maestro' ? 'ADMIN' : tipoPessoa(pessoa.tipo).perfil;
  const pedeSenha = novo || soSenha;
  const mudar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const salvar = async (e) => {
    e.preventDefault();
    const novos = {};
    if (!soSenha && !/^\S+@\S+\.\S+$/.test(form.login.trim())) novos.login = 'Informe um e-mail válido.';
    if (pedeSenha && form.senha.length < 8) novos.senha = 'Use pelo menos 8 caracteres.';
    if (pedeSenha && form.confirmar !== form.senha) novos.confirmar = 'As senhas não conferem';
    setErros(novos);
    setErroGeral('');
    if (Object.keys(novos).length) return;

    const corpo = {
      login: form.login.trim(),
      perfil,
      pessoaId: pessoa ? pessoa.id : null,
      ativo: form.ativo,
      ...(pedeSenha ? { senha: form.senha } : {}),
    };
    setSalvando(true);
    try {
      if (novo) await usuariosApi.salvar(corpo);
      else await usuariosApi.atualizar({ ...corpo, id: usuario.id });
      aoSalvar(novo ? 'Usuário criado' : soSenha ? 'Senha redefinida' : 'Usuário atualizado');
    } catch (erro) {
      setErroGeral(textoDoErro(erro));
      setSalvando(false);
    }
  };

  const titulo = novo ? 'Novo usuário' : soSenha ? 'Redefinir senha' : 'Editar usuário';
  const descricao = novo
    ? 'Ligue o login a uma pessoa já cadastrada. O perfil vem do tipo da pessoa.'
    : soSenha
      ? `Defina uma senha nova para ${usuario.login}. Ela sai de todos os aparelhos.`
      : undefined;

  return (
    <Modal aberto aoFechar={aoFechar} titulo={titulo} descricao={descricao}>
      <form className={estilos.formulario} onSubmit={salvar} noValidate>
        {erroGeral && <Aviso tipo="erro">{erroGeral}</Aviso>}
        {!soSenha && (
          <>
            <Campo
              rotulo="Pessoa"
              name="pessoaId"
              value={form.pessoaId}
              onChange={mudar}
              opcoes={[
                { valor: '', rotulo: 'Nenhuma (conta de administração)' },
                ...livres.map((p) => ({ valor: String(p.id), rotulo: `${p.nome} · ${tipoPessoa(p.tipo).rotulo}${p.instrumento ? ` · ${p.instrumento.nome}` : ''}` })),
              ]}
            />
            <Aviso tipo="sucesso">Perfil definido: {perfil}</Aviso>
            {pessoa?.tipo === 'Maestro' && (
              <div className={estilos.linhaToggle}>
                <span>Dar acesso de administração ao maestro</span>
                <Toggle ligado={form.admin} aoMudar={(v) => setForm((f) => ({ ...f, admin: v }))} />
              </div>
            )}
            <Campo rotulo="Login (e-mail)" name="login" type="email" value={form.login} onChange={mudar} erro={erros.login} placeholder="nome@f25.com" autoComplete="off" />
          </>
        )}
        {pedeSenha && (
          <>
            <Campo rotulo={soSenha ? 'Nova senha' : 'Senha inicial'} name="senha" type="password" value={form.senha} onChange={mudar} erro={erros.senha} autoComplete="new-password" />
            <Campo rotulo="Confirmar senha" name="confirmar" type="password" value={form.confirmar} onChange={mudar} erro={erros.confirmar} autoComplete="new-password" />
          </>
        )}
        {!soSenha && (
          <div className={estilos.linhaToggle}>
            <span>Conta ativa</span>
            <Toggle ligado={form.ativo} aoMudar={(v) => setForm((f) => ({ ...f, ativo: v }))} />
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <Botao tipo="soft" onClick={aoFechar}>
            Cancelar
          </Botao>
          <Botao type="submit" carregando={salvando}>
            {novo ? 'Criar usuário' : 'Salvar'}
          </Botao>
        </div>
      </form>
    </Modal>
  );
}

FormUsuario.propTypes = {
  usuario: PropTypes.object,
  soSenha: PropTypes.bool,
  pessoaInicial: PropTypes.number,
  pessoas: PropTypes.array.isRequired,
  usuarios: PropTypes.array.isRequired,
  aoFechar: PropTypes.func.isRequired,
  aoSalvar: PropTypes.func.isRequired,
};
export default FormUsuario;
