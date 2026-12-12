/** Telas de acesso negado (403) e página não encontrada (404). */
import PropTypes from 'prop-types';
import { Botao, Icone } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import useTituloPagina from '../../hooks/useTituloPagina';
import estilos from './Erro.module.css';

const TEXTOS = {
  403: { icone: 'lock', titulo: 'Acesso negado', texto: 'Seu perfil não tem permissão para abrir esta área. Se precisar dela, fale com a coordenação.' },
  404: { icone: 'search', titulo: 'Página não encontrada', texto: 'O endereço pode ter mudado ou não existe mais.' },
};

function Erro({ codigo }) {
  const { sessao } = useAuth();
  const t = TEXTOS[codigo];
  useTituloPagina(t.titulo);
  return (
    <main className={estilos.pagina}>
      <span className={estilos.icone}>
        <Icone nome={t.icone} tamanho={36} />
      </span>
      <span className={estilos.codigo}>{codigo}</span>
      <h1>{t.titulo}</h1>
      <p>{t.texto}</p>
      <div className={estilos.botoes}>
        {sessao && <Botao para="/app">Voltar à minha área</Botao>}
        <Botao tipo={sessao ? 'soft' : 'primario'} para="/">
          Ir para o início
        </Botao>
      </div>
    </main>
  );
}

Erro.propTypes = { codigo: PropTypes.oneOf([403, 404]).isRequired };
export default Erro;
