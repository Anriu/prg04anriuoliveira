/** Meu material: materiais e peças de farda que o músico recebeu. */
import { Badge, Card, Carregando, EstadoErro, EstadoVazio, IconeCirculo } from '../../../components/ui';
import Cabecalho from '../../../components/Cabecalho';
import useDados from '../../../hooks/useDados';
import { api } from '../../../services/api';
import { dataCurta, ehFutura, enumTexto } from '../../../utils/formato';
import estilos from './MeuMaterial.module.css';

function MeuMaterial() {
  const { dados, carregando, erro, recarregar } = useDados(async () => {
    const [materiais, fardas] = await Promise.all([api.get('/minhaconta/entregasmaterial'), api.get('/minhaconta/entregasfarda')]);
    const porData = (a, b) => String(b.dataEntrega).localeCompare(String(a.dataEntrega));
    return { materiais: [...materiais].sort(porData), fardas: [...fardas].sort(porData) };
  });

  if (carregando && !dados) return <Carregando />;
  if (erro) return <EstadoErro erro={erro} aoTentar={recarregar} />;

  return (
    <>
      <Cabecalho titulo="Meu material" subtitulo="O que a banda entregou para você" />
      <div className={estilos.grade}>
        <Card titulo="Materiais">
          {dados.materiais.length === 0 && <EstadoVazio icone="package" titulo="Nenhum material recebido" />}
          <ul className={estilos.lista}>
            {dados.materiais.map((e) => (
              <li key={e.id}>
                <IconeCirculo nome="package" tamanho={38} />
                <div>
                  <strong>{[e.material?.tipo === 'OleoLubrificante' ? 'Óleo lubrificante' : e.material?.tipo, e.material?.marca, e.material?.modelo].filter(Boolean).join(' · ')}</strong>
                  <small>{e.quantidade} un.</small>
                </div>
                <small>{dataCurta(e.dataEntrega)}</small>
              </li>
            ))}
          </ul>
        </Card>
        <Card titulo="Fardamento">
          {dados.fardas.length === 0 && <EstadoVazio icone="shirt" titulo="Nenhuma peça de farda recebida" />}
          <ul className={estilos.lista}>
            {dados.fardas.map((e) => (
              <li key={e.id}>
                <IconeCirculo nome="shirt" tamanho={38} />
                <div>
                  <strong>{(e.pecasEntregues ?? []).map((p) => `${enumTexto(p.tipoPeca)} ${p.tamanho}`).join(', ') || 'Peças'}</strong>
                  <small>Recebido em {dataCurta(e.dataEntrega)}</small>
                </div>
                {e.dataDevolucaoPrevista && <Badge tipo={ehFutura(e.dataDevolucaoPrevista) ? 'neutro' : 'perigo'}>{`Devolver até ${dataCurta(e.dataDevolucaoPrevista)}`}</Badge>}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

export default MeuMaterial;
