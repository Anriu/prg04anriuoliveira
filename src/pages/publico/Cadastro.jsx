/**
 * Pedido de conta feito pela própria pessoa. A conta fica aguardando até
 * o admin ou o maestro aprovar e ligar a uma pessoa cadastrada.
 */
import { useState } from 'react';
import { Aviso, Botao, Campo, Logo } from '../../components/ui';
import useTituloPagina from '../../hooks/useTituloPagina';
import { api } from '../../services/api';
import { textoDoErro } from '../../services/crud';
import estilos from './Recuperacao.module.css';

const VAZIO = { nome: '', login: '', senha: '', confirmar: '' };

function Cadastro() {
  useTituloPagina('Criar conta');
  const [form, setForm] = useState(VAZIO);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviado, setEnviado] = useState('');
  const [enviando, setEnviando] = useState(false);

  const mudar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const enviar = async (e) => {
    e.preventDefault();
    const novos = {};
    if (!form.nome.trim()) novos.nome = 'Informe seu nome completo.';
    if (!/^\S+@\S+\.\S+$/.test(form.login.trim())) novos.login = 'Informe um e-mail válido.';
    if (form.senha.length < 8) novos.senha = 'Use pelo menos 8 caracteres.';
    if (form.confirmar !== form.senha) novos.confirmar = 'As senhas não conferem.';
    setErros(novos);
    setErroGeral('');
    if (Object.keys(novos).length) return;
    setEnviando(true);
    try {
      const resposta = await api.post('/auth/cadastro', { nome: form.nome.trim(), login: form.login.trim(), senha: form.senha }, { publico: true });
      setEnviado(resposta.message);
      setForm(VAZIO);
    } catch (falha) {
      setErroGeral(textoDoErro(falha));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className={estilos.pagina}>
      <form className={estilos.cartao} onSubmit={enviar} noValidate>
        <Logo />
        <h1>Criar conta</h1>
        {enviado ? (
          <>
            <Aviso tipo="sucesso">{enviado}</Aviso>
            <p className={estilos.dica}>A coordenação confere seu nome e libera o acesso de acordo com a sua função na banda (aluno, músico...).</p>
            <Botao tamanho="g" larguraTotal para="/login">
              Ir para o login
            </Botao>
          </>
        ) : (
          <>
            <p className={estilos.dica}>Para alunos e músicos da banda. Sua conta passa pela aprovação da coordenação antes do primeiro acesso.</p>
            {erroGeral && <Aviso tipo="erro">{erroGeral}</Aviso>}
            <Campo rotulo="Nome completo" name="nome" autoComplete="name" value={form.nome} onChange={mudar} erro={erros.nome} autoFocus />
            <Campo rotulo="E-mail" name="login" type="email" autoComplete="email" value={form.login} onChange={mudar} erro={erros.login} placeholder="voce@email.com" />
            <Campo rotulo="Senha" name="senha" type="password" autoComplete="new-password" value={form.senha} onChange={mudar} erro={erros.senha} />
            <Campo rotulo="Confirmar senha" name="confirmar" type="password" autoComplete="new-password" value={form.confirmar} onChange={mudar} erro={erros.confirmar} />
            <Botao type="submit" tamanho="g" larguraTotal carregando={enviando}>
              Pedir acesso
            </Botao>
            <Botao tipo="ghost" para="/login" larguraTotal>
              Já tenho conta
            </Botao>
          </>
        )}
      </form>
    </main>
  );
}

export default Cadastro;
