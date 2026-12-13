/**
 * Detalhe de uma partitura: dados, grade do maestro (PDF) e partes de cada voz,
 * com envio e abertura dos PDFs. Os PDFs protegidos são baixados com o token e abertos numa aba.
 */
import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Aviso, Badge, BotaoIcone, Botao, Card, Carregando, EstadoErro, EstadoVazio, Tabela, useToast } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import ConfirmarExclusao from '../../../components/ConfirmarExclusao';
import FormGenerico from '../../../components/crud/FormGenerico';
import useDados from '../../../hooks/useDados';
import { abrirPdf, api } from '../../../services/api';
import { partesApi, partiturasApi, textoDoErro } from '../../../services/crud';
import { NAIPES } from '../../../config/pessoas';
import { enumTexto } from '../../../utils/formato';
import { CAMPOS_PARTITURA } from './Repertorio';
import estilos from './Partitura.module.css';

const CAMPOS_PARTE = [
  { nome: 'voz', rotulo: 'Voz', tipo: 'texto', obrigatorio: true, meia: true, placeholder: 'Ex.: Clarinete 1', sugestoes: ['Flauta', 'Clarinete 1', 'Clarinete 2', 'Sax alto', 'Sax tenor', 'Trompete 1', 'Trompete 2', 'Trombone', 'Bombardino', 'Tuba', 'Caixa', 'Bumbo e pratos'] },
  { nome: 'naipe', rotulo: 'Naipe', tipo: 'texto', meia: true, sugestoes: NAIPES, dica: 'Igual ao naipe dos músicos, para eles verem a parte.' },
  { nome: 'paginaInicial', rotulo: 'Página inicial', tipo: 'numero', meia: true, min: 1, dica: 'Se o PDF tiver a obra inteira.' },
  { nome: 'paginaFinal', rotulo: 'Página final', tipo: 'numero', meia: true, min: 1, validar: (v, f) => (v && f.paginaInicial && Number(v) < Number(f.paginaInicial) ? 'Não pode ser menor que a inicial.' : null) },
];

function Partitura() {
  const { id } = useParams();
  const avisar = useToast();
  const { dados, carregando, erro, recarregar } = useDados(async () => {
    const [partitura, partes] = await Promise.all([partiturasApi.buscar(id), api.get(`/partesinstrumentais/findbypartitura?partituraId=${id}`)]);
    return { partitura, partes };
  }, [id]);
  const [editandoPartitura, setEditandoPartitura] = useState(false);
  const [editandoParte, setEditandoParte] = useState(null);
  const [excluindo, setExcluindo] = useState(null);
  const [enviando, setEnviando] = useState(null);
  const arquivoRef = useRef(null);
  const destinoRef = useRef(null);

  const escolherPdf = (destino) => {
    destinoRef.current = destino;
    arquivoRef.current.value = '';
    arquivoRef.current.click();
  };

  const enviarPdf = async (e) => {
    const arquivo = e.target.files?.[0];
    const destino = destinoRef.current;
    if (!arquivo || !destino) return;
    if (arquivo.type !== 'application/pdf') {
      avisar('Escolha um arquivo PDF.', 'erro');
      return;
    }
    setEnviando(destino.chave);
    try {
      await api.enviarArquivo(destino.rota, arquivo);
      avisar('PDF enviado');
      recarregar();
    } catch (falha) {
      avisar(textoDoErro(falha), 'erro');
    } finally {
      setEnviando(null);
    }
  };

  const abrir = async (rota) => {
    try {
      await abrirPdf(rota);
    } catch (falha) {
      avisar(textoDoErro(falha), 'erro');
    }
  };

  if (carregando && !dados) return <Carregando />;
  if (erro) return <EstadoErro erro={erro} aoTentar={recarregar} />;
  const { partitura, partes } = dados;

  return (
    <>
      <input ref={arquivoRef} type="file" accept="application/pdf" hidden onChange={enviarPdf} />
      <nav className={estilos.migalhas}>
        <Link to="/app/repertorio">Repertório</Link> / <span>{partitura.nome}</span>
      </nav>
      <Cabecalho titulo={partitura.nome} subtitulo={[partitura.compositor, partitura.arranjador && `arr. ${partitura.arranjador}`].filter(Boolean).join(' · ') || 'Partitura'}>
        <Botao tipo="soft" icone="edit" onClick={() => setEditandoPartitura(true)}>
          Editar dados
        </Botao>
        <Botao icone="plus" onClick={() => setEditandoParte({})}>
          Nova parte
        </Botao>
      </Cabecalho>

      <div className={estilos.grade}>
        <Card titulo="Dados">
          <dl className={estilos.dados}>
            <dt>Estilo</dt>
            <dd>{partitura.estilo || '—'}</dd>
            <dt>Formato</dt>
            <dd>{partitura.tipo === 'MUSICA_UNICA' ? 'Música única' : enumTexto(partitura.tipo)}</dd>
            <dt>Ano</dt>
            <dd>{partitura.anoPublicacao || '—'}</dd>
          </dl>
        </Card>
        <Card titulo="Grade do maestro">
          {partitura.gradeMaestro ? <Aviso tipo="sucesso">PDF enviado</Aviso> : <Aviso>Ainda sem PDF da grade.</Aviso>}
          <div className={estilos.botoes}>
            {partitura.gradeMaestro && (
              <Botao tipo="soft" icone="eye" onClick={() => abrir(`/partituras/downloadgrade/${partitura.id}`)}>
                Abrir
              </Botao>
            )}
            <Botao tipo="soft" icone="upload" carregando={enviando === 'grade'} onClick={() => escolherPdf({ chave: 'grade', rota: `/partituras/uploadgrade/${partitura.id}` })}>
              {partitura.gradeMaestro ? 'Trocar PDF' : 'Enviar PDF'}
            </Botao>
          </div>
        </Card>
      </div>

      <h2 className={estilos.titulo}>Partes ({partes.length})</h2>
      <Tabela
        linhas={partes}
        vazio={<EstadoVazio icone="file" titulo="Nenhuma parte cadastrada" texto="Cadastre uma parte para cada voz e envie o PDF." />}
        colunas={[
          { titulo: 'Voz', render: (p) => <strong style={{ fontWeight: 500 }}>{p.voz}</strong> },
          { titulo: 'Naipe', render: (p) => p.naipe || '—' },
          { titulo: 'Páginas', render: (p) => (p.paginaInicial ? `${p.paginaInicial}${p.paginaFinal && p.paginaFinal !== p.paginaInicial ? `–${p.paginaFinal}` : ''}` : '—') },
          { titulo: 'PDF', render: (p) => (p.arquivo ? <Badge tipo="sucesso">Enviado</Badge> : <Badge tipo="aviso">Falta</Badge>) },
          { titulo: 'Alunos', render: (p) => (p.liberadaParaAlunos ? <Badge tipo="info">Liberada</Badge> : <Badge>Fechada</Badge>) },
          {
            titulo: 'Ações',
            acoes: true,
            render: (p) => (
              <>
                {p.arquivo && <BotaoIcone icone="eye" titulo={`Abrir PDF de ${p.voz}`} onClick={() => abrir(`/partesinstrumentais/downloadarquivo/${p.id}`)} />}
                <BotaoIcone icone="upload" titulo={`Enviar PDF de ${p.voz}`} disabled={enviando === p.id} onClick={() => escolherPdf({ chave: p.id, rota: `/partesinstrumentais/uploadarquivo/${p.id}` })} />
                <BotaoIcone icone="edit" titulo={`Editar ${p.voz}`} onClick={() => setEditandoParte(p)} />
                <BotaoIcone icone="trash" titulo={`Excluir ${p.voz}`} perigo onClick={() => setExcluindo(p)} />
              </>
            ),
          },
        ]}
      />

      {editandoPartitura && (
        <FormGenerico
          titulo="Editar partitura"
          campos={CAMPOS_PARTITURA}
          item={partitura}
          aoFechar={() => setEditandoPartitura(false)}
          salvar={(corpo) => partiturasApi.atualizar({ ...corpo, id: partitura.id })}
          aoSalvar={() => {
            setEditandoPartitura(false);
            avisar('Partitura atualizada');
            recarregar();
          }}
        />
      )}
      {editandoParte && (
        <FormGenerico
          titulo={editandoParte.id ? `Editar ${editandoParte.voz}` : 'Nova parte'}
          descricao="Depois de salvar, envie o PDF pelo botão de envio na tabela."
          campos={CAMPOS_PARTE}
          item={editandoParte}
          aoFechar={() => setEditandoParte(null)}
          salvar={(corpo, novo) => {
            const final = { ...corpo, partituraId: partitura.id };
            return novo ? partesApi.salvar(final) : partesApi.atualizar({ ...final, id: editandoParte.id });
          }}
          aoSalvar={(_, novo) => {
            setEditandoParte(null);
            avisar(novo ? 'Parte cadastrada' : 'Parte atualizada');
            recarregar();
          }}
        />
      )}
      <ConfirmarExclusao
        item={excluindo?.voz}
        descricao="O PDF da parte também é apagado."
        aoFechar={() => setExcluindo(null)}
        aoConfirmar={async () => {
          await partesApi.excluir(excluindo.id);
          avisar('Parte excluída');
          recarregar();
        }}
      />
    </>
  );
}

export default Partitura;
