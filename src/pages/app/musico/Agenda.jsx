/** Agenda: apresentações em que o músico foi escalado (ou as próximas, para os outros perfis). */
import { useState } from 'react';
import { Badge, Card, Carregando, EstadoErro, EstadoVazio, Filtros, Icone } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import useDados from '../../../hooks/useDados';
import { api } from '../../../services/api';
import { dataComDia, ehFutura, hora } from '../../../utils/formato';
import estilos from './Agenda.module.css';

function Agenda() {
  const { dados, carregando, erro, recarregar } = useDados(() => api.get('/minhaconta/apresentacoes'));
  const [filtro, setFiltro] = useState('proximas');
  const lista = (dados ?? [])
    .filter((a) => (filtro === 'proximas' ? ehFutura(a.data) : !ehFutura(a.data)))
    .sort((a, b) => (filtro === 'proximas' ? a.data.localeCompare(b.data) : b.data.localeCompare(a.data)));

  return (
    <>
      <Cabecalho titulo="Agenda" subtitulo="Apresentações em que você foi escalado" />
      <Filtros
        opcoes={[
          { valor: 'proximas', rotulo: 'Próximas' },
          { valor: 'passadas', rotulo: 'Anteriores' },
        ]}
        valor={filtro}
        aoMudar={setFiltro}
      />
      {carregando && !dados && <Carregando />}
      {erro && <EstadoErro erro={erro} aoTentar={recarregar} />}
      {dados && lista.length === 0 && (
        <Card>
          <EstadoVazio icone="calendar" titulo={filtro === 'proximas' ? 'Nenhuma apresentação marcada' : 'Nenhuma apresentação anterior'} />
        </Card>
      )}
      <ul className={estilos.lista}>
        {lista.map((a) => (
          <li key={a.id}>
            <Card>
              <div className={estilos.topo}>
                <div className={estilos.data}>
                  <strong>{dataComDia(a.data)}</strong>
                  {a.horario && <small>{hora(a.horario)}</small>}
                </div>
                <div className={estilos.info}>
                  <h3>{a.descricao || a.local}</h3>
                  <p>
                    <Icone nome="pin" tamanho={16} /> {a.local}
                  </p>
                </div>
                {ehFutura(a.data) && <Badge tipo="sucesso">Confirmada</Badge>}
              </div>
              {a.repertorio?.length > 0 && (
                <ol className={estilos.repertorio}>
                  {a.repertorio.map((p) => (
                    <li key={p.id}>{p.nome}</li>
                  ))}
                </ol>
              )}
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}

export default Agenda;
