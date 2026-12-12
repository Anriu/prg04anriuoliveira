/**
 * Pedido de recuperação de senha. A API responde sempre igual, exista a conta ou não,
 * então a tela mostra a mesma mensagem nos dois casos.
 */
import { useState } from 'react';
import { Aviso, Botao, Campo, Logo } from '../../components/ui';
import useTituloPagina from '../../hooks/useTituloPagina';
import { api } from '../../services/api';
import { textoDoErro } from '../../services/crud';
import estilos from './Recuperacao.module.css';

function EsqueciSenha() {
  useTituloPagina('Esqueci minha senha');
  const [login, setLogin] = useState('');
  const [erro, setErro] = useState('');
  const [enviado, setEnviado] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(login.trim())) {
      setErro('Informe o e-mail da sua conta.');
      return;
    }
    setErro('');
    setEnviando(true);
    try {
      const resposta = await api.post('/auth/esqueciasenha', { login: login.trim() }, { publico: true });
      setEnviado(resposta.message);
    } catch (falha) {
      setErro(textoDoErro(falha));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className={estilos.pagina}>
      <form className={estilos.cartao} onSubmit={enviar} noValidate>
        <Logo />
        <h1>Esqueci minha senha</h1>
        {enviado ? (
          <>
            <Aviso tipo="sucesso">{enviado}</Aviso>
            <p className={estilos.dica}>O link vale por 30 minutos. Se não chegar, olhe a caixa de spam ou peça de novo daqui a 2 minutos.</p>
          </>
        ) : (
          <>
            <p className={estilos.dica}>Digite o e-mail da sua conta. Vamos mandar um link para você criar uma senha nova.</p>
            <Campo rotulo="E-mail" type="email" autoComplete="username" value={login} onChange={(e) => setLogin(e.target.value)} erro={erro} placeholder="voce@f25.com" autoFocus />
            <Botao type="submit" tamanho="g" larguraTotal carregando={enviando}>
              Enviar link
            </Botao>
          </>
        )}
        <Botao tipo="ghost" para="/login" larguraTotal>
          Voltar para o login
        </Botao>
      </form>
    </main>
  );
}

export default EsqueciSenha;
