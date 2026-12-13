/** Admin > Instrumentos (CRUD em /instrumentos). Os campos mudam com o tipo: Madeira, Metal ou Percussão. */
import { Badge } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import PaginaCrud from '../../../components/crud/PaginaCrud';
import { useAuth } from '../../../context/AuthContext';
import { instrumentosApi } from '../../../services/crud';

const TIPOS = ['Madeira', 'Metal', 'Percussão'];
const sopro = (f) => f.tipo === 'Madeira' || f.tipo === 'Metal';

/** Estados de conservação aceitos na tela (a API guarda como texto). */
const ESTADOS = ['Novo', 'Funcionando', 'Precisa de revisão', 'Em manutenção', 'Quebrado'];

export const CAMPOS_INSTRUMENTO = [
  { nome: 'tipo', rotulo: 'Tipo', tipo: 'select', obrigatorio: true, meia: true, opcoes: TIPOS.map((t) => ({ valor: t, rotulo: t })), bloqueadoNaEdicao: true, dica: 'Não muda depois do cadastro.' },
  { nome: 'nome', rotulo: 'Nome', tipo: 'texto', obrigatorio: true, meia: true, sugestoes: ['Flauta', 'Clarinete', 'Saxofone alto', 'Saxofone tenor', 'Trompete', 'Trombone', 'Bombardino', 'Tuba', 'Trompa', 'Caixa', 'Bumbo', 'Pratos'] },
  { nome: 'marca', rotulo: 'Marca', tipo: 'texto', meia: true },
  { nome: 'modelo', rotulo: 'Modelo', tipo: 'texto', meia: true },
  { nome: 'numSerie', rotulo: 'Número de série', tipo: 'texto', meia: true },
  { nome: 'estadoConservacao', rotulo: 'Estado de conservação', tipo: 'select', meia: true, opcoes: ESTADOS.map((e) => ({ valor: e, rotulo: e })) },
  { nome: 'tonalidade', rotulo: 'Tonalidade', tipo: 'select', meia: true, mostrar: sopro, opcoes: [
      // A API lê e devolve a tonalidade pelo nome legível ("Si Bemol"), não pela constante do enum.
      { valor: 'Dó', rotulo: 'Dó' },
      { valor: 'Si Bemol', rotulo: 'Si bemol' },
      { valor: 'Mi Bemol', rotulo: 'Mi bemol' },
      { valor: 'Fá', rotulo: 'Fá' },
    ] },
  { nome: 'tipoPalheta', rotulo: 'Tipo de palheta', tipo: 'texto', meia: true, mostrar: (f) => f.tipo === 'Madeira' },
  { nome: 'qtdPistoes', rotulo: 'Quantidade de pistões', tipo: 'numero', meia: true, min: 0, mostrar: (f) => f.tipo === 'Metal' },
  { nome: 'possuiRotor', rotulo: 'Possui rotor', tipo: 'booleano', mostrar: (f) => f.tipo === 'Metal' },
  { nome: 'tipoPele', rotulo: 'Tipo de pele', tipo: 'texto', meia: true, mostrar: (f) => f.tipo === 'Percussão' },
  { nome: 'tipoBaqueta', rotulo: 'Tipo de baqueta', tipo: 'texto', meia: true, mostrar: (f) => f.tipo === 'Percussão' },
];

const BADGE = { Madeira: 'sucesso', Metal: 'aviso', Percussão: 'info' };

function Instrumentos() {
  const { sessao } = useAuth();
  const admin = sessao.perfil === 'ADMIN';
  return (
    <>
      <Cabecalho titulo="Instrumentos" subtitulo="Acervo da banda" />
      <PaginaCrud
        api={instrumentosApi}
        listar={() => instrumentosApi.listar('nome,asc')}
        nome="instrumento"
        plural="instrumentos"
        icone="music"
        filtros={[{ valor: 'todos', rotulo: 'Todos' }, ...TIPOS.map((t) => ({ valor: t, rotulo: t }))]}
        combinaFiltro={(i, f) => i.tipo === f}
        textoBusca={(i) => `${i.nome} ${i.marca ?? ''} ${i.modelo ?? ''} ${i.numSerie ?? ''}`}
        rotuloItem={(i) => i.nome}
        podeEditar={admin}
        podeExcluir={admin}
        textoExclusao="Um instrumento que está com algum aluno não pode ser excluído."
        colunas={[
          { titulo: 'Nome', render: (i) => <strong style={{ fontWeight: 500 }}>{i.nome}</strong> },
          { titulo: 'Tipo', render: (i) => <Badge tipo={BADGE[i.tipo] ?? 'neutro'}>{i.tipo}</Badge> },
          { titulo: 'Marca / modelo', render: (i) => [i.marca, i.modelo].filter(Boolean).join(' · ') || '—' },
          { titulo: 'Nº de série', render: (i) => i.numSerie || '—' },
          { titulo: 'Estado', render: (i) => i.estadoConservacao || '—' },
        ]}
        campos={CAMPOS_INSTRUMENTO}
      />
    </>
  );
}

export default Instrumentos;
