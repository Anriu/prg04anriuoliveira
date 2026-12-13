/** Login real: POST /auth/login. Depois manda para a área do perfil (ou para onde o usuário tentou ir). */
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Aviso, Botao, Campo, IconeCirculo, Logo } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import useTituloPagina from '../../hooks/useTituloPagina';
import estilos from './Login.module.css';

const PERFIS = [
  { icone: 'shield', titulo: 'Administração', texto: 'Usuários, cadastros e estoque' },
  { icone: 'music', titulo: 'Maestro', texto: 'Repertório, partituras e apresentações' },
  { icone: 'clipboard', titulo: 'Monitores', texto: 'Aulas, chamada e entregas do naipe' },
  { icone: 'users', titulo: 'Músicos', texto: 'Suas partituras e a agenda' },
  { icone: 'graduation', titulo: 'Alunos', texto: 'Partituras liberadas, teoria e opiniões' },
];

function Login() {
  useTituloPagina('Entrar');
  const { sessao, entrar } = useAuth();
  const navegar = useNavigate();
  const local = useLocation();
  const [form, setForm] = useState({ login: '', senha: '' });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (sessao && !enviando) return <Navigate to={local.state?.de || '/app'} replace />;

  const mudar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const enviar = async (e) => {
    e.preventDefault();
    const novos = {};
    if (!form.login.trim()) novos.login = 'Informe o login.';
    if (!form.senha) novos.senha = 'Informe a senha.';
    setErros(novos);
    setErroGeral('');
    if (Object.keys(novos).length) return;
    setEnviando(true);
    try {
      await entrar(form);
      navegar(local.state?.de || '/app', { replace: true });
    } catch (erro) {
      setErroGeral(erro.status === 401 ? 'Login ou senha incorretos.' : erro.message);
      setEnviando(false);
    }
  };

  return (
    <main className={estilos.pagina}>
      <section className={estilos.apresentacao}>
        <Logo />
        <h1>Área da banda</h1>
        <p>Partituras, ensaios, aulas, chamadas e materiais em um só lugar. Cada pessoa vê apenas o que faz parte da sua função.</p>
        <ul className={estilos.perfis}>
          {PERFIS.map((p) => (
            <li key={p.titulo}>
              <IconeCirculo nome={p.icone} tamanho={32} />
              <div>
                <strong>{p.titulo}</strong>
                <small>{p.texto}</small>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <form className={estilos.cartao} onSubmit={enviar} noValidate>
        <h2>Entrar</h2>
        <p className={estilos.dica}>Use o e-mail e a senha da sua conta.</p>
        {local.state?.aviso && <Aviso>{local.state.aviso}</Aviso>}
        {erroGeral && <Aviso tipo="erro">{erroGeral}</Aviso>}
        <Campo rotulo="Login (e-mail)" name="login" type="email" autoComplete="username" placeholder="voce@f25.com" value={form.login} onChange={mudar} erro={erros.login} />
        <Campo rotulo="Senha" name="senha" type="password" autoComplete="current-password" placeholder="••••••••" value={form.senha} onChange={mudar} erro={erros.senha} />
        <Link to="/esqueci-senha" className={estilos.esqueci}>
          Esqueci minha senha
        </Link>
        <Botao type="submit" tamanho="g" larguraTotal carregando={enviando}>
          Entrar
        </Botao>
        <p className={estilos.criar}>
          Ainda não tem conta? <Link to="/cadastro">Criar conta</Link>
        </p>
        <Botao tipo="ghost" para="/" larguraTotal>
          Voltar ao site
        </Botao>
      </form>
    </main>
  );
}

export default Login;
