/**
 * Admin > Materiais: materiais avulsos com estoque, entregas aos músicos e estantes.
 * A entrega desconta do estoque na API; excluir a entrega devolve.
 */
import { useState } from 'react';
import { Aviso, Badge } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import Abas from '../../../components/crud/Abas';
import PaginaCrud from '../../../components/crud/PaginaCrud';
import { useAuth } from '../../../context/AuthContext';
import { entregasMaterialApi, estantesApi, materiaisApi, pessoasApi } from '../../../services/crud';
import { dataCurta, hojeIso } from '../../../utils/formato';

const TIPOS = [
  { valor: 'Palheta', rotulo: 'Palheta' },
  { valor: 'OleoLubrificante', rotulo: 'Óleo lubrificante' },
  { valor: 'Baqueta', rotulo: 'Baqueta' },
  { valor: 'Pele', rotulo: 'Pele' },
  { valor: 'Bocal', rotulo: 'Bocal' },
];
const rotuloTipo = (t) => TIPOS.find((x) => x.valor === t)?.rotulo ?? t;
export const nomeMaterial = (m) => [rotuloTipo(m.tipo), m.marca, m.modelo].filter(Boolean).join(' · ');
const ESTOQUE_BAIXO = 5;

const CAMPOS_MATERIAL = [
  { nome: 'tipo', rotulo: 'Tipo', tipo: 'select', obrigatorio: true, meia: true, opcoes: TIPOS, bloqueadoNaEdicao: true },
  { nome: 'quantidadeEstoque', rotulo: 'Quantidade em estoque', tipo: 'numero', meia: true, min: 0 },
  { nome: 'marca', rotulo: 'Marca', tipo: 'texto', meia: true },
  { nome: 'modelo', rotulo: 'Modelo', tipo: 'texto', meia: true },
  { nome: 'tipoPalheta', rotulo: 'Tipo de palheta', tipo: 'texto', meia: true, mostrar: (f) => f.tipo === 'Palheta', sugestoes: ['simples', 'dupla'] },
  { nome: 'numeracao', rotulo: 'Numeração', tipo: 'texto', meia: true, mostrar: (f) => f.tipo === 'Palheta' },
  { nome: 'instrumentoIndicado', rotulo: 'Instrumento indicado', tipo: 'texto', meia: true, mostrar: (f) => f.tipo === 'Palheta' || f.tipo === 'Bocal' },
  { nome: 'tipoOleo', rotulo: 'Tipo de óleo', tipo: 'texto', meia: true, mostrar: (f) => f.tipo === 'OleoLubrificante', sugestoes: ['pistos', 'rotor', 'vara'] },
  { nome: 'volumeMl', rotulo: 'Volume (ml)', tipo: 'numero', meia: true, min: 1, mostrar: (f) => f.tipo === 'OleoLubrificante' },
  { nome: 'tipoBaqueta', rotulo: 'Tipo de baqueta', tipo: 'texto', meia: true, mostrar: (f) => f.tipo === 'Baqueta' },
  { nome: 'tipoPele', rotulo: 'Tipo de pele', tipo: 'texto', meia: true, mostrar: (f) => f.tipo === 'Pele' },
  { nome: 'diametro', rotulo: 'Diâmetro', tipo: 'texto', meia: true, mostrar: (f) => f.tipo === 'Pele' },
  { nome: 'tamanho', rotulo: 'Tamanho', tipo: 'texto', meia: true, mostrar: (f) => f.tipo === 'Bocal' },
];

/** Campos da entrega de material; "musicos" vem do aux de cada tela (admin: pessoas; monitor: seu naipe). */
export const CAMPOS_ENTREGA_MATERIAL = [
  { nome: 'musicoId', rotulo: 'Músico', tipo: 'select', obrigatorio: true, meia: true, opcoes: (aux) => aux.musicos.map((m) => ({ valor: String(m.id), rotulo: m.nome })), deItem: (i) => i.musico?.id },
  { nome: 'materialId', rotulo: 'Material', tipo: 'select', obrigatorio: true, meia: true, opcoes: (aux) => aux.materiais.map((m) => ({ valor: String(m.id), rotulo: `${nomeMaterial(m)} (${m.quantidadeEstoque} em estoque)` })), deItem: (i) => i.material?.id },
  { nome: 'quantidade', rotulo: 'Quantidade', tipo: 'numero', obrigatorio: true, meia: true, min: 1, padrao: '1', validar: (v) => (Number(v) > 0 ? null : 'Maior que zero.') },
  { nome: 'dataEntrega', rotulo: 'Data da entrega', tipo: 'data', meia: true, padrao: hojeIso(), max: hojeIso() },
];
export const paraCorpoEntrega = (c) => ({ ...c, musicoId: Number(c.musicoId), materialId: Number(c.materialId) });

export const COLUNAS_ENTREGA_MATERIAL = [
  { titulo: 'Data', render: (e) => dataCurta(e.dataEntrega) },
  { titulo: 'Músico', render: (e) => e.musico?.nome ?? '—' },
  { titulo: 'Material', render: (e) => (e.material ? nomeMaterial(e.material) : '—') },
  { titulo: 'Quantidade', campo: 'quantidade' },
];

const ABAS = [
  { valor: 'materiais', rotulo: 'Materiais' },
  { valor: 'entregas', rotulo: 'Entregas' },
  { valor: 'estantes', rotulo: 'Estantes' },
];

function Materiais() {
  const { sessao } = useAuth();
  const admin = sessao.perfil === 'ADMIN';
  const [aba, setAba] = useState('materiais');

  return (
    <>
      <Cabecalho titulo="Materiais" subtitulo="Estoque, entregas aos músicos e estantes" />
      <Abas abas={ABAS} ativa={aba} aoMudar={setAba} />

      {aba === 'materiais' && (
        <PaginaCrud
          api={materiaisApi}
          nome="material"
          plural="materiais"
          icone="package"
          filtros={[{ valor: 'todos', rotulo: 'Todos' }, { valor: 'baixo', rotulo: 'Estoque baixo' }, ...TIPOS]}
          combinaFiltro={(m, f) => (f === 'baixo' ? m.quantidadeEstoque <= ESTOQUE_BAIXO : m.tipo === f)}
          textoBusca={(m) => `${nomeMaterial(m)} ${m.instrumentoIndicado ?? ''}`}
          rotuloItem={nomeMaterial}
          podeEditar={admin}
          podeExcluir={admin}
          textoExclusao="Material que já foi entregue a alguém não pode ser excluído."
          topo={(dados) => {
            const baixos = dados.itens.filter((m) => m.quantidadeEstoque <= ESTOQUE_BAIXO).length;
            return baixos > 0 ? (
              <div style={{ marginBottom: 16 }}>
                <Aviso tipo="erro">
                  {baixos} {baixos === 1 ? 'material está' : 'materiais estão'} com {ESTOQUE_BAIXO} unidades ou menos.
                </Aviso>
              </div>
            ) : null;
          }}
          colunas={[
            { titulo: 'Material', render: (m) => <strong style={{ fontWeight: 500 }}>{nomeMaterial(m)}</strong> },
            { titulo: 'Detalhe', render: (m) => [m.tipoPalheta, m.numeracao, m.instrumentoIndicado, m.tipoOleo, m.volumeMl && `${m.volumeMl} ml`, m.tipoBaqueta, m.tipoPele, m.diametro, m.tamanho].filter(Boolean).join(' · ') || '—' },
            { titulo: 'Estoque', render: (m) => <Badge tipo={m.quantidadeEstoque <= ESTOQUE_BAIXO ? 'perigo' : 'sucesso'}>{m.quantidadeEstoque} un.</Badge> },
          ]}
          campos={CAMPOS_MATERIAL}
        />
      )}

      {aba === 'entregas' && (
        <PaginaCrud
          api={entregasMaterialApi}
          listar={() => entregasMaterialApi.listar('dataEntrega,desc')}
          carregarAux={async () => {
            const [pessoas, materiais] = await Promise.all([pessoasApi.listar('nome,asc'), materiaisApi.listar()]);
            return { musicos: pessoas.filter((p) => p.tipo === 'Musico' || p.tipo === 'Monitor'), materiais };
          }}
          nome="entrega"
        feminino
          plural="entregas"
          icone="package"
          textoBusca={(e) => `${e.musico?.nome ?? ''} ${e.material ? nomeMaterial(e.material) : ''}`}
          rotuloItem={(e) => `a entrega para ${e.musico?.nome ?? 'o músico'}`}
          podeEditar={admin}
          podeExcluir={admin}
          textoExclusao="A quantidade volta para o estoque."
          colunas={COLUNAS_ENTREGA_MATERIAL}
          campos={CAMPOS_ENTREGA_MATERIAL}
          paraCorpo={paraCorpoEntrega}
        />
      )}

      {aba === 'estantes' && (
        <PaginaCrud
          api={estantesApi}
          nome="estante"
        feminino
          plural="estantes"
          icone="package"
          textoBusca={(e) => `${e.modelo} ${e.observacoes ?? ''}`}
          rotuloItem={(e) => `a estante ${e.modelo}`}
          podeEditar={admin}
          podeExcluir={admin}
          colunas={[
            { titulo: 'Modelo', campo: 'modelo' },
            { titulo: 'Observações', render: (e) => e.observacoes || '—' },
          ]}
          campos={[
            { nome: 'modelo', rotulo: 'Modelo', tipo: 'texto', obrigatorio: true, sugestoes: ['Dobrável', 'Fixa', 'De mesa'] },
            { nome: 'observacoes', rotulo: 'Observações', tipo: 'texto' },
          ]}
        />
      )}
    </>
  );
}

export default Materiais;
