/** Tela provisória para as áreas que entram na próxima etapa. */
import { useLocation } from 'react-router-dom';
import { Card, EstadoVazio } from '../../components/ui';
import Cabecalho from '../../components/Cabecalho';
import { useAuth } from '../../context/AuthContext';
import { MENUS } from '../../config/menus';

function EmBreve() {
  const { sessao } = useAuth();
  const { pathname } = useLocation();
  const item = (MENUS[sessao.perfil] ?? []).find((i) => i.rota === pathname);
  return (
    <>
      <Cabecalho titulo={item?.rotulo ?? 'Em construção'} />
      <Card>
        <EstadoVazio icone="clock" titulo="Esta tela chega na próxima etapa" texto="O login e a conta já funcionam com a API. As telas de cada perfil estão sendo ligadas agora." />
      </Card>
    </>
  );
}

export default EmBreve;
