/**
 * Monitor > Entregas de material: o que foi entregue aos músicos do seu naipe e registro de novas entregas.
 * A API desconta do estoque e só aceita músicos do naipe do monitor.
 */
import Cabecalho from '../../../components/Cabecalho';
import PaginaCrud from '../../../components/crud/PaginaCrud';
import { api } from '../../../services/api';
import { entregasMaterialApi, materiaisApi } from '../../../services/crud';
import { COLUNAS_ENTREGA_MATERIAL, CAMPOS_ENTREGA_MATERIAL, nomeMaterial, paraCorpoEntrega } from '../admin/Materiais';

function Entregas() {
  return (
    <>
      <Cabecalho titulo="Entregas de material" subtitulo="Palhetas, óleos e outros materiais entregues ao seu naipe" />
      <PaginaCrud
        api={entregasMaterialApi}
        listar={async () => {
          const [entregas, musicos] = await Promise.all([entregasMaterialApi.listar('dataEntrega,desc'), api.get('/minhaconta/musicosdonaipe')]);
          const ids = new Set(musicos.map((m) => m.id));
          return entregas.filter((e) => ids.has(e.musico?.id));
        }}
        carregarAux={async () => {
          const [musicos, materiais] = await Promise.all([api.get('/minhaconta/musicosdonaipe'), materiaisApi.listar()]);
          return { musicos, materiais };
        }}
        nome="entrega"
        feminino
        plural="entregas"
        icone="package"
        textoBusca={(e) => `${e.musico?.nome ?? ''} ${e.material ? nomeMaterial(e.material) : ''}`}
        rotuloItem={(e) => `a entrega para ${e.musico?.nome}`}
        podeCriar
        podeEditar={false}
        podeExcluir={false}
        colunas={COLUNAS_ENTREGA_MATERIAL}
        campos={CAMPOS_ENTREGA_MATERIAL}
        paraCorpo={paraCorpoEntrega}
      />
    </>
  );
}

export default Entregas;
