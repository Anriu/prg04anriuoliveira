/** Maestro/Admin > Repertório: partituras da banda. Cada uma abre a tela com as partes e os PDFs. */
import { useNavigate } from 'react-router-dom';
import { Badge, BotaoIcone } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import PaginaCrud from '../../../components/crud/PaginaCrud';
import { partiturasApi } from '../../../services/crud';
import { enumTexto } from '../../../utils/formato';

export const TIPOS_MUSICA = ['MUSICA_UNICA', 'POT_POURRI', 'MEDLEY', 'FANTASIA'].map((v) => ({ valor: v, rotulo: v === 'MUSICA_UNICA' ? 'Música única' : enumTexto(v) }));

export const CAMPOS_PARTITURA = [
  { nome: 'nome', rotulo: 'Nome', tipo: 'texto', obrigatorio: true },
  { nome: 'compositor', rotulo: 'Compositor', tipo: 'texto', meia: true },
  { nome: 'arranjador', rotulo: 'Arranjador', tipo: 'texto', meia: true },
  { nome: 'estilo', rotulo: 'Estilo', tipo: 'texto', meia: true, sugestoes: ['Dobrado', 'Marcha', 'Hino', 'Valsa', 'Frevo', 'Popular', 'Religiosa'] },
  { nome: 'tipo', rotulo: 'Formato', tipo: 'select', meia: true, opcoes: TIPOS_MUSICA, padrao: 'MUSICA_UNICA' },
  { nome: 'anoPublicacao', rotulo: 'Ano de publicação', tipo: 'numero', meia: true, min: 1000, max: 2100, validar: (v) => (v && (v < 1000 || v > 2100) ? 'Entre 1000 e 2100.' : null) },
];

function Repertorio() {
  const navegar = useNavigate();
  return (
    <>
      <Cabecalho titulo="Repertório" subtitulo="Partituras, partes de cada naipe e grade do maestro" />
      <PaginaCrud
        api={partiturasApi}
        listar={() => partiturasApi.listar('nome,asc')}
        nome="partitura"
        feminino
        plural="partituras"
        icone="file"
        filtros={[{ valor: 'todos', rotulo: 'Todas' }, { valor: 'sempdf', rotulo: 'Partes sem PDF' }, ...TIPOS_MUSICA]}
        combinaFiltro={(p, f) => (f === 'sempdf' ? (p.partes ?? []).some((x) => !x.arquivo) || !p.partes?.length : p.tipo === f)}
        textoBusca={(p) => `${p.nome} ${p.compositor ?? ''} ${p.arranjador ?? ''} ${p.estilo ?? ''}`}
        rotuloItem={(p) => p.nome}
        textoExclusao="As partes e os PDFs também são apagados. Partitura que está no repertório de uma apresentação não pode ser excluída."
        acoesExtras={(p) => <BotaoIcone icone="eye" titulo={`Abrir ${p.nome}`} onClick={() => navegar(`/app/repertorio/${p.id}`)} />}
        colunas={[
          { titulo: 'Música', render: (p) => <strong style={{ fontWeight: 500 }}>{p.nome}</strong> },
          { titulo: 'Compositor', render: (p) => p.compositor || '—' },
          { titulo: 'Estilo', render: (p) => p.estilo || '—' },
          { titulo: 'Partes', render: (p) => `${p.partes?.length ?? 0}` },
          {
            titulo: 'PDFs',
            render: (p) => {
              const total = p.partes?.length ?? 0;
              const comPdf = (p.partes ?? []).filter((x) => x.arquivo).length;
              if (!total) return <Badge>Sem partes</Badge>;
              return comPdf === total ? <Badge tipo="sucesso">Completo</Badge> : <Badge tipo="aviso">{total - comPdf} faltando</Badge>;
            },
          },
        ]}
        campos={CAMPOS_PARTITURA}
      />
    </>
  );
}

export default Repertorio;
