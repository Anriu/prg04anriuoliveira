/**
 * Partituras do usuário logado (GET /minhaconta/partes), agrupadas por música.
 * Músico/monitor: as do seu naipe. Aluno: as liberadas para estudo.
 * O monitor também libera ou fecha cada parte para os alunos.
 */
import { useCallback, useState } from 'react';
import { Badge, Botao, Busca, Card, Carregando, EstadoErro, EstadoVazio, IconeCirculo, Toggle, useToast } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import { useAuth } from '../../../context/AuthContext';
import useDados from '../../../hooks/useDados';
import { abrirPdf, api } from '../../../services/api';
import { textoDoErro } from '../../../services/crud';
import estilos from './MinhasPartituras.module.css';

const normalizar = (t) => (t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const TITULOS = {
  MONITOR: ['Partituras do naipe', 'Abra as partes e libere para os seus alunos estudarem'],
  ALUNO: ['Partituras liberadas', 'Partes que o seu monitor liberou para estudo'],
  MUSICO: ['Minhas partituras', 'Partes do seu naipe'],
};

function MinhasPartituras() {
  const { sessao } = useAuth();
  const avisar = useToast();
  const { dados, carregando, erro, recarregar } = useDados(() => api.get('/minhaconta/partes'));
  const [busca, setBusca] = useState('');
  const [abrindo, setAbrindo] = useState(null);
  const monitor = sessao.perfil === 'MONITOR';
  const [titulo, subtitulo] = TITULOS[sessao.perfil] ?? ['Partituras', 'Todas as partes do repertório'];

  const abrir = useCallback(
    async (parte) => {
      setAbrindo(parte.id);
      try {
        await abrirPdf(`/minhaconta/downloadparte/${parte.id}`);
      } catch (e) {
        avisar(e.status === 404 ? 'Esta parte ainda não tem PDF.' : textoDoErro(e), 'erro');
      } finally {
        setAbrindo(null);
      }
    },
    [avisar],
  );

  const liberar = async (parte, liberada) => {
    try {
      await api.put(`/partesinstrumentais/liberar/${parte.id}?liberada=${liberada}`);
      avisar(liberada ? 'Liberada para os alunos' : 'Fechada para os alunos');
      recarregar();
    } catch (e) {
      avisar(textoDoErro(e), 'erro');
    }
  };

  const termo = normalizar(busca.trim());
  const grupos = new Map();
  (dados ?? [])
    .filter((p) => !termo || normalizar(`${p.partitura?.nome} ${p.partitura?.compositor} ${p.voz}`).includes(termo))
    .forEach((p) => {
      const chave = p.partitura?.id ?? 0;
      if (!grupos.has(chave)) grupos.set(chave, { partitura: p.partitura, partes: [] });
      grupos.get(chave).partes.push(p);
    });
  const lista = [...grupos.values()].sort((a, b) => (a.partitura?.nome ?? '').localeCompare(b.partitura?.nome ?? ''));

  return (
    <>
      <Cabecalho titulo={titulo} subtitulo={subtitulo}>
        <Busca valor={busca} aoMudar={setBusca} placeholder="Buscar música" />
      </Cabecalho>
      {carregando && !dados && <Carregando />}
      {erro && <EstadoErro erro={erro} aoTentar={recarregar} />}
      {dados && lista.length === 0 && (
        <Card>
          <EstadoVazio
            icone="file"
            titulo={busca ? 'Nada encontrado' : 'Nenhuma partitura ainda'}
            texto={sessao.perfil === 'ALUNO' ? 'Quando o monitor liberar uma parte, ela aparece aqui.' : 'Confira se o seu naipe está preenchido no cadastro e igual ao das partituras.'}
          />
        </Card>
      )}
      <div className={estilos.grade}>
        {lista.map(({ partitura, partes }) => (
          <Card key={partitura?.id ?? 'x'} className={estilos.musica}>
            <div className={estilos.cabecalho}>
              <IconeCirculo nome="file" tamanho={40} />
              <div>
                <strong>{partitura?.nome}</strong>
                {partitura?.compositor && <small>{partitura.compositor}</small>}
              </div>
            </div>
            <ul className={estilos.partes}>
              {partes.map((p) => (
                <li key={p.id}>
                  <div className={estilos.parte}>
                    <span>{p.voz}</span>
                    {p.paginaInicial && <small>p. {p.paginaFinal && p.paginaFinal !== p.paginaInicial ? `${p.paginaInicial}–${p.paginaFinal}` : p.paginaInicial}</small>}
                  </div>
                  {monitor && <Toggle ligado={Boolean(p.liberadaParaAlunos)} aoMudar={(v) => liberar(p, v)} rotulo="Alunos" />}
                  {p.arquivo ? (
                    <Botao tipo="soft" tamanho="p" icone="download" carregando={abrindo === p.id} onClick={() => abrir(p)}>
                      Abrir
                    </Botao>
                  ) : (
                    <Badge tipo="aviso">Sem PDF</Badge>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </>
  );
}

export default MinhasPartituras;
