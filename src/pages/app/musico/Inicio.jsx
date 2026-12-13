/**
 * Início do músico (como no protótipo mobile): próxima apresentação em destaque,
 * as partituras dele para essa apresentação e a última entrega de material.
 */
import { Link } from 'react-router-dom';
import { Badge, Botao, Card, Carregando, EstadoErro, Icone, IconeCirculo, useToast } from '../../../components/ui';
import useTituloPagina from '../../../hooks/useTituloPagina';
import useDados from '../../../hooks/useDados';
import { abrirPdf, api } from '../../../services/api';
import { textoDoErro } from '../../../services/crud';
import { dataComDia, dataCurta, ehFutura, hora } from '../../../utils/formato';
import estilos from './Inicio.module.css';

function Inicio() {
  useTituloPagina('Início');
  const avisar = useToast();
  const { dados, carregando, erro, recarregar } = useDados(async () => {
    const [apresentacoes, partes, entregas] = await Promise.all([api.get('/minhaconta/apresentacoes'), api.get('/minhaconta/partes'), api.get('/minhaconta/entregasmaterial')]);
    return { apresentacoes, partes, entregas };
  });

  if (carregando && !dados) return <Carregando />;
  if (erro) return <EstadoErro erro={erro} aoTentar={recarregar} />;

  const proxima = dados.apresentacoes.filter((a) => ehFutura(a.data)).sort((a, b) => a.data.localeCompare(b.data))[0];
  const idsRepertorio = new Set((proxima?.repertorio ?? []).map((p) => p.id));
  const partesDaProxima = dados.partes.filter((p) => idsRepertorio.has(p.partitura?.id));
  const ultimaEntrega = [...dados.entregas].sort((a, b) => String(b.dataEntrega).localeCompare(String(a.dataEntrega)))[0];

  const abrir = async (parte) => {
    try {
      await abrirPdf(`/minhaconta/downloadparte/${parte.id}`);
    } catch (e) {
      avisar(textoDoErro(e), 'erro');
    }
  };

  return (
    <div className={estilos.pagina}>
      {proxima ? (
        <section className={estilos.destaque}>
          <small>PRÓXIMA APRESENTAÇÃO</small>
          <h2>{proxima.descricao || proxima.local}</h2>
          <p>
            <Icone nome="calendar" tamanho={18} /> {dataComDia(proxima.data)}
            {proxima.horario && ` · ${hora(proxima.horario)}`}
          </p>
          <p>
            <Icone nome="pin" tamanho={18} /> {proxima.local}
          </p>
          <Badge tipo="aviso">{`${proxima.repertorio?.length ?? 0} músicas`}</Badge>
        </section>
      ) : (
        <Card>
          <p className="texto-secundario">Nenhuma apresentação marcada para você por enquanto.</p>
        </Card>
      )}

      {proxima && (
        <section>
          <div className={estilos.titulo}>
            <h2>Partituras para essa apresentação</h2>
            <Link to="/app/partes">Ver todas</Link>
          </div>
          {partesDaProxima.length === 0 && <p className="texto-secundario">Nenhuma parte do seu naipe nesse repertório ainda.</p>}
          <ul className={estilos.lista}>
            {partesDaProxima.map((p) => (
              <li key={p.id}>
                <IconeCirculo nome="file" tamanho={40} />
                <div>
                  <strong>{p.partitura?.nome}</strong>
                  <small>
                    {p.voz}
                    {p.paginaInicial ? ` · p. ${p.paginaInicial}${p.paginaFinal && p.paginaFinal !== p.paginaInicial ? `–${p.paginaFinal}` : ''}` : ''}
                  </small>
                </div>
                {p.arquivo ? (
                  <button type="button" className={estilos.baixar} onClick={() => abrir(p)} aria-label={`Abrir ${p.partitura?.nome}`}>
                    <Icone nome="download" tamanho={20} />
                  </button>
                ) : (
                  <Badge tipo="aviso">Sem PDF</Badge>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {ultimaEntrega && (
        <Card className={estilos.entrega}>
          <IconeCirculo nome="package" tamanho={40} />
          <div>
            <small>Última entrega recebida</small>
            <strong>
              {[ultimaEntrega.material?.tipo, ultimaEntrega.material?.marca].filter(Boolean).join(' ')} · {ultimaEntrega.quantidade} un.
            </strong>
          </div>
          <small>{dataCurta(ultimaEntrega.dataEntrega)}</small>
        </Card>
      )}

      <div className={estilos.atalhos}>
        <Botao tipo="soft" icone="calendar" para="/app/agenda">
          Agenda
        </Botao>
        <Botao tipo="soft" icone="package" para="/app/entregas">
          Meu material
        </Botao>
      </div>
    </div>
  );
}

export default Inicio;
