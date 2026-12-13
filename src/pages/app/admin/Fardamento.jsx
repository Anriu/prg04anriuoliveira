/** Admin > Fardamento: peças em estoque, fardas (conjuntos de peças) e entregas aos músicos. */
import { useState } from 'react';
import { Badge } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import Abas from '../../../components/crud/Abas';
import PaginaCrud from '../../../components/crud/PaginaCrud';
import { useAuth } from '../../../context/AuthContext';
import { entregasFardaApi, fardasApi, pecasApi, pessoasApi } from '../../../services/crud';
import { dataCurta, ehFutura, enumTexto, hojeIso } from '../../../utils/formato';

const TIPOS_PECA = [
  ['BLAZER', 'Blazer'],
  ['BLUSA', 'Blusa'],
  ['CALCA', 'Calça'],
  ['CORDAO', 'Cordão'],
  ['GRAVATA', 'Gravata'],
  ['QUEPE', 'Quepe'],
  ['SAIA', 'Saia'],
].map(([valor, rotulo]) => ({ valor, rotulo }));
const STATUS = ['DISPONIVEL', 'OCUPADA', 'EM_MANUTENCAO', 'DANIFICADA', 'INATIVADA'].map((v) => ({ valor: v, rotulo: enumTexto(v) }));
const BADGE_STATUS = { DISPONIVEL: 'sucesso', OCUPADA: 'info', EM_MANUTENCAO: 'aviso', DANIFICADA: 'perigo', INATIVADA: 'neutro' };
const nomePeca = (p) => `${TIPOS_PECA.find((t) => t.valor === p.tipoPeca)?.rotulo ?? p.tipoPeca} ${p.tamanho}`;
const opcoesPecas = (aux) => aux.pecas.map((p) => ({ valor: String(p.id), rotulo: nomePeca(p) }));
const ids = (lista) => (lista ?? []).map((p) => p.id);

const ABAS = [
  { valor: 'pecas', rotulo: 'Peças' },
  { valor: 'fardas', rotulo: 'Fardas' },
  { valor: 'entregas', rotulo: 'Entregas' },
];

function Fardamento() {
  const { sessao } = useAuth();
  const admin = sessao.perfil === 'ADMIN';
  const [aba, setAba] = useState('pecas');

  return (
    <>
      <Cabecalho titulo="Fardamento" subtitulo="Peças, fardas e entregas aos músicos" />
      <Abas abas={ABAS} ativa={aba} aoMudar={setAba} />

      {aba === 'pecas' && (
        <PaginaCrud
          api={pecasApi}
          nome="peça"
        feminino
          plural="peças"
          icone="shirt"
          filtros={[{ valor: 'todos', rotulo: 'Todas' }, ...TIPOS_PECA]}
          combinaFiltro={(p, f) => p.tipoPeca === f}
          textoBusca={(p) => `${nomePeca(p)} ${p.observacoes ?? ''}`}
          rotuloItem={nomePeca}
          podeEditar={admin}
          podeExcluir={admin}
          textoExclusao="Peça usada em alguma farda ou entrega não pode ser excluída."
          colunas={[
            { titulo: 'Peça', render: (p) => <strong style={{ fontWeight: 500 }}>{nomePeca(p)}</strong> },
            { titulo: 'Estoque', render: (p) => `${p.quantidadeEstoque ?? 0} un.` },
            { titulo: 'Situação', render: (p) => (p.statusFarda ? <Badge tipo={BADGE_STATUS[p.statusFarda]}>{enumTexto(p.statusFarda)}</Badge> : '—') },
            { titulo: 'Observações', render: (p) => p.observacoes || '—' },
          ]}
          campos={[
            { nome: 'tipoPeca', rotulo: 'Peça', tipo: 'select', obrigatorio: true, meia: true, opcoes: TIPOS_PECA },
            { nome: 'tamanho', rotulo: 'Tamanho', tipo: 'texto', obrigatorio: true, meia: true, sugestoes: ['PP', 'P', 'M', 'G', 'GG', 'XG'] },
            { nome: 'quantidadeEstoque', rotulo: 'Quantidade em estoque', tipo: 'numero', meia: true, min: 0 },
            { nome: 'statusFarda', rotulo: 'Situação', tipo: 'select', meia: true, opcoes: STATUS, padrao: 'DISPONIVEL' },
            { nome: 'observacoes', rotulo: 'Observações', tipo: 'texto' },
          ]}
        />
      )}

      {aba === 'fardas' && (
        <PaginaCrud
          api={fardasApi}
          carregarAux={async () => ({ pecas: await pecasApi.listar() })}
          nome="farda"
        feminino
          plural="fardas"
          icone="shirt"
          filtros={[
            { valor: 'todos', rotulo: 'Todas' },
            { valor: 'MASCULINA', rotulo: 'Masculinas' },
            { valor: 'FEMININA', rotulo: 'Femininas' },
          ]}
          combinaFiltro={(f, filtro) => f.tipoFarda === filtro}
          textoBusca={(f) => f.nome}
          rotuloItem={(f) => f.nome}
          podeEditar={admin}
          podeExcluir={admin}
          colunas={[
            { titulo: 'Nome', render: (f) => <strong style={{ fontWeight: 500 }}>{f.nome}</strong> },
            { titulo: 'Tipo', render: (f) => enumTexto(f.tipoFarda) },
            { titulo: 'Peças', render: (f) => (f.pecas?.length ? f.pecas.map(nomePeca).join(', ') : '—') },
          ]}
          campos={[
            { nome: 'nome', rotulo: 'Nome', tipo: 'texto', obrigatorio: true, meia: true, sugestoes: ['Farda de gala', 'Farda de passeio'] },
            { nome: 'tipoFarda', rotulo: 'Tipo', tipo: 'select', meia: true, opcoes: [{ valor: 'MASCULINA', rotulo: 'Masculina' }, { valor: 'FEMININA', rotulo: 'Feminina' }] },
            { nome: 'pecaIds', rotulo: 'Peças da farda', tipo: 'multiselect', opcoes: opcoesPecas, deItem: (f) => ids(f.pecas), vazio: 'Cadastre peças na aba Peças.' },
          ]}
        />
      )}

      {aba === 'entregas' && (
        <PaginaCrud
          api={entregasFardaApi}
          listar={() => entregasFardaApi.listar('dataEntrega,desc')}
          carregarAux={async () => {
            const [pessoas, pecas] = await Promise.all([pessoasApi.listar('nome,asc'), pecasApi.listar()]);
            return { musicos: pessoas.filter((p) => p.tipo === 'Musico' || p.tipo === 'Monitor'), pecas };
          }}
          nome="entrega"
        feminino
          plural="entregas"
          icone="shirt"
          filtros={[
            { valor: 'todos', rotulo: 'Todas' },
            { valor: 'atrasadas', rotulo: 'Devolução atrasada' },
          ]}
          combinaFiltro={(e) => e.dataDevolucaoPrevista && !ehFutura(e.dataDevolucaoPrevista)}
          textoBusca={(e) => e.musico?.nome ?? ''}
          rotuloItem={(e) => `a entrega para ${e.musico?.nome ?? 'o músico'}`}
          podeEditar={admin}
          podeExcluir={admin}
          colunas={[
            { titulo: 'Entrega', render: (e) => dataCurta(e.dataEntrega) },
            { titulo: 'Músico', render: (e) => e.musico?.nome ?? '—' },
            { titulo: 'Peças', render: (e) => (e.pecasEntregues?.length ? e.pecasEntregues.map(nomePeca).join(', ') : '—') },
            {
              titulo: 'Devolução',
              render: (e) =>
                e.dataDevolucaoPrevista ? <Badge tipo={ehFutura(e.dataDevolucaoPrevista) ? 'neutro' : 'perigo'}>{dataCurta(e.dataDevolucaoPrevista)}</Badge> : '—',
            },
          ]}
          campos={[
            { nome: 'musicoId', rotulo: 'Músico', tipo: 'select', obrigatorio: true, opcoes: (aux) => aux.musicos.map((m) => ({ valor: String(m.id), rotulo: m.nome })), deItem: (e) => e.musico?.id },
            { nome: 'dataEntrega', rotulo: 'Data da entrega', tipo: 'data', meia: true, padrao: hojeIso(), max: hojeIso() },
            { nome: 'dataDevolucaoPrevista', rotulo: 'Devolução prevista', tipo: 'data', meia: true, validar: (v, f) => (v && f.dataEntrega && v < f.dataEntrega ? 'Não pode ser antes da entrega.' : null) },
            { nome: 'pecaIds', rotulo: 'Peças entregues', tipo: 'multiselect', opcoes: opcoesPecas, deItem: (e) => ids(e.pecasEntregues) },
          ]}
          paraCorpo={(c) => ({ ...c, musicoId: Number(c.musicoId) })}
        />
      )}
    </>
  );
}

export default Fardamento;
