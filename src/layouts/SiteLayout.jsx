/**
 * Moldura do site público: cabeçalho com menu e rodapé.
 * No celular o menu vira um painel aberto pelo botão de três linhas.
 */
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Botao, Icone, Logo } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import estilos from './SiteLayout.module.css';

const LINKS = [
  { para: '/#filarmonica', rotulo: 'A filarmônica' },
  { para: '/#escola', rotulo: 'Escola de música' },
  { para: '/teoria', rotulo: 'Teoria musical' },
  { para: '/#apresentacoes', rotulo: 'Apresentações' },
  { para: '/#rede', rotulo: 'Rede MGA' },
];

function SiteLayout() {
  const { sessao } = useAuth();
  const [menuAberto, setMenuAberto] = useState(false);
  const local = useLocation();

  useEffect(() => setMenuAberto(false), [local]);

  useEffect(() => {
    if (!local.hash) {
      window.scrollTo(0, 0);
      return;
    }
    document.getElementById(local.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  }, [local]);

  return (
    <div className={estilos.site}>
      <a href="#conteudo" className={estilos.pular}>
        Pular para o conteúdo
      </a>
      <header className={estilos.cabecalho}>
        <div className={`container ${estilos.barra}`}>
          <Logo />
          <nav className={`${estilos.nav} ${menuAberto ? estilos.aberto : ''}`} aria-label="Principal">
            {LINKS.map((l) => (
              <Link key={l.para} to={l.para} className={estilos.link}>
                {l.rotulo}
              </Link>
            ))}
            <NavLink to="/teoria" className={`${estilos.link} ${estilos.destaque}`}>
              Teoria grátis
            </NavLink>
          </nav>
          <div className={estilos.acoes}>
            {sessao ? (
              <Botao para="/app">Minha área</Botao>
            ) : (
              <>
                <Botao tipo="soft" para="/cadastro" className={estilos.criarConta}>
                  Criar conta
                </Botao>
                <Botao para="/login">Entrar</Botao>
              </>
            )}
            <button
              type="button"
              className={estilos.hamburguer}
              aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuAberto}
              onClick={() => setMenuAberto((a) => !a)}
            >
              <Icone nome={menuAberto ? 'x' : 'menu'} />
            </button>
          </div>
        </div>
      </header>

      <main id="conteudo" className={estilos.principal}>
        <Outlet />
      </main>

      <footer className={estilos.rodape}>
        <div className={`container ${estilos.rodapeBarra}`}>
          <Logo />
          <span>São Gabriel · Bahia</span>
          <span>© {new Date().getFullYear()} Filarmônica 25 de Fevereiro</span>
        </div>
      </footer>
    </div>
  );
}

export default SiteLayout;
