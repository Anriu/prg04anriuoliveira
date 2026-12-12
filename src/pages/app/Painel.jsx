/**
 * Primeira tela de cada perfil. Nesta etapa mostra atalhos para as áreas do menu;
 * os painéis completos de cada perfil chegam na próxima etapa.
 */
import { Link } from 'react-router-dom';
import { IconeCirculo, Icone } from '../../components/ui';
import Cabecalho from '../../components/Cabecalho';
import { useAuth } from '../../context/AuthContext';
import { MENUS, NOMES_PERFIL } from '../../config/menus';
import estilos from './Painel.module.css';

function Painel() {
  const { sessao } = useAuth();
  const atalhos = (MENUS[sessao.perfil] ?? []).filter((i) => i.rota !== '/app');
  return (
    <>
      <Cabecalho titulo={`Olá, ${sessao.nome.split(' ')[0]}`} subtitulo={`Área de ${NOMES_PERFIL[sessao.perfil]?.toLowerCase()}`} />
      <div className={estilos.grade}>
        {atalhos.map((a) => (
          <Link key={a.rota} to={a.rota} className={estilos.atalho}>
            <IconeCirculo nome={a.icone} tamanho={44} />
            <strong>{a.rotulo}</strong>
            <Icone nome="chevron" tamanho={18} />
          </Link>
        ))}
      </div>
    </>
  );
}

export default Painel;
