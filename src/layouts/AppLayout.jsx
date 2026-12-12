/**
 * Moldura da área logada. No computador: menu lateral com a pessoa logada no rodapé.
 * No celular: cabeçalho com saudação e abas fixas embaixo (como as telas de Músico e Aluno).
 */
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Avatar, Icone, Logo } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { MENUS, NOMES_PERFIL } from '../config/menus';
import estilos from './AppLayout.module.css';

function AppLayout() {
  const { sessao, sair } = useAuth();
  const navegar = useNavigate();
  const menu = MENUS[sessao.perfil] ?? [];
  const primeiroNome = sessao.nome.split(' ')[0];

  const encerrar = () => {
    sair();
    navegar('/login');
  };

  return (
    <div className={estilos.app}>
      <aside className={estilos.lateral}>
        <Logo para="/app" />
        <p className={estilos.titulo}>MENU</p>
        <nav aria-label="Menu da área" className={estilos.menu}>
          {menu.map((item) => (
            <NavLink key={item.rota} to={item.rota} end={item.rota === '/app'} className={({ isActive }) => `${estilos.item} ${isActive ? estilos.ativo : ''}`}>
              <Icone nome={item.icone} tamanho={20} />
              {item.rotulo}
            </NavLink>
          ))}
        </nav>
        <div className={estilos.pessoa}>
          <Avatar nome={sessao.nome} tamanho={34} />
          <div className={estilos.pessoaTexto}>
            <strong>{sessao.nome}</strong>
            <small>{sessao.perfil}</small>
          </div>
          <button type="button" className={estilos.sair} onClick={encerrar} aria-label="Sair" title="Sair">
            <Icone nome="logout" tamanho={18} />
          </button>
        </div>
      </aside>

      <header className={estilos.topoCelular}>
        <Avatar nome={sessao.nome} tamanho={38} />
        <div>
          <small>{NOMES_PERFIL[sessao.perfil]}</small>
          <strong>Olá, {primeiroNome}</strong>
        </div>
        <button type="button" className={estilos.sair} onClick={encerrar} aria-label="Sair">
          <Icone nome="logout" tamanho={18} />
        </button>
      </header>

      <main className={estilos.conteudo} id="conteudo">
        <Outlet />
      </main>

      <nav className={estilos.abas} aria-label="Menu da área">
        {menu.slice(0, 5).map((item) => (
          <NavLink key={item.rota} to={item.rota} end={item.rota === '/app'} className={({ isActive }) => `${estilos.aba} ${isActive ? estilos.abaAtiva : ''}`}>
            <Icone nome={item.icone} tamanho={20} />
            <span>{item.curto}</span>
          </NavLink>
        ))}
        {menu.length > 5 && (
          <NavLink to="/app/conta" className={({ isActive }) => `${estilos.aba} ${isActive ? estilos.abaAtiva : ''}`}>
            <Icone nome="user" tamanho={20} />
            <span>Conta</span>
          </NavLink>
        )}
      </nav>
    </div>
  );
}

export default AppLayout;
