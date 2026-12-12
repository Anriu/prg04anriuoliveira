/** Tela aberta pelo link do e-mail: cria a senha nova com o código da URL. */
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Aviso, Botao, Campo, Logo } from '../../components/ui';
import useTituloPagina from '../../hooks/useTituloPagina';
import { api } from '../../services/api';
import { textoDoErro } from '../../services/crud';
import estilos from './Recuperacao.module.css';

function RedefinirSenha() {
  useTituloPagina('Criar senha nova');
  const [parametros] = useSearchParams();
  const codigo = parametros.get('codigo') ?? '';
  const [form, setForm] = useState({ senha: '', confirmar: '' });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [pronto, setPronto] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const mudar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const salvar = async (e) => {
    e.preventDefault();
    const novos = {};
    if (form.senha.length < 8) novos.senha = 'Use pelo menos 8 caracteres.';
    if (form.confirmar !== form.senha) novos.confirmar = 'As senhas não conferem.';
    setErros(novos);
    setErroGeral('');
    if (Object.keys(novos).length) return;
    setSalvando(true);
    try {
      await api.post('/auth/redefinirsenha', { token: codigo, novaSenha: form.senha }, { publico: true });
      setPronto(true);
    } catch (falha) {
      setErroGeral(textoDoErro(falha));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <main className={estilos.pagina}>
      <form className={estilos.cartao} onSubmit={salvar} noValidate>
        <Logo />
        <h1>Criar senha nova</h1>
        {!codigo && <Aviso tipo="erro">Este link está incompleto. Abra o link do e-mail de novo ou peça outro.</Aviso>}
        {pronto ? (
          <>
            <Aviso tipo="sucesso">Senha alterada. Você já pode entrar com a senha nova.</Aviso>
            <Botao tamanho="g" larguraTotal para="/login">
              Ir para o login
            </Botao>
          </>
        ) : (
          codigo && (
            <>
              {erroGeral && (
                <Aviso tipo="erro">
                  {erroGeral} <a href="/esqueci-senha">Pedir outro link</a>
                </Aviso>
              )}
              <Campo rotulo="Nova senha" name="senha" type="password" autoComplete="new-password" value={form.senha} onChange={mudar} erro={erros.senha} autoFocus />
              <Campo rotulo="Confirmar nova senha" name="confirmar" type="password" autoComplete="new-password" value={form.confirmar} onChange={mudar} erro={erros.confirmar} />
              <Botao type="submit" tamanho="g" larguraTotal carregando={salvando}>
                Salvar senha nova
              </Botao>
            </>
          )
        )}
        {!pronto && (
          <Botao tipo="ghost" para="/login" larguraTotal>
            Voltar para o login
          </Botao>
        )}
      </form>
    </main>
  );
}

export default RedefinirSenha;
