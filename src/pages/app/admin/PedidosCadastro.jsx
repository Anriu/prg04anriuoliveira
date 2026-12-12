/**
 * Pedidos de conta feitos pelo site, aguardando aprovação.
 * Aprovar = ligar o pedido a uma pessoa cadastrada (o perfil vem do tipo dela).
 * Se a pessoa ainda não existe, dá para cadastrá-la ali mesmo.
 */
import { useState } from 'react';
import PropTypes from 'prop-types';
import { Avatar, Aviso, Botao, Campo, Card, Modal, useToast } from '../../../components/ui';
import ConfirmarExclusao from '../../../components/ConfirmarExclusao';
import FormPessoa from './FormPessoa';
import { api } from '../../../services/api';
import { textoDoErro } from '../../../services/crud';
import { tipoPessoa } from '../../../config/pessoas';
import estilos from './PedidosCadastro.module.css';

function Aprovar({ pedido, pessoas, usuarios, instrumentos, podeCadastrarPessoa, aoFechar, aoAprovar, aoNovaPessoa }) {
  const ocupadas = new Set(usuarios.filter((u) => u.pessoa).map((u) => u.pessoa.id));
  const livres = pessoas.filter((p) => !ocupadas.has(p.id));
  const parecida = livres.find((p) => p.nome.toLowerCase() === pedido.nome.toLowerCase());
  const [pessoaId, setPessoaId] = useState(parecida ? String(parecida.id) : '');
  const [criando, setCriando] = useState(false);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const escolhida = livres.find((p) => String(p.id) === pessoaId);

  const aprovar = async () => {
    if (!pessoaId) {
      setErro('Escolha a pessoa ligada a esta conta.');
      return;
    }
    setSalvando(true);
    setErro('');
    try {
      await api.put(`/pedidoscadastro/aprovar/${pedido.id}`, { pessoaId: Number(pessoaId) });
      aoAprovar();
    } catch (e) {
      setErro(textoDoErro(e));
      setSalvando(false);
    }
  };

  if (criando) {
    return (
      <FormPessoa
        pessoa={{ nome: pedido.nome, tipo: 'Aluno' }}
        pessoas={pessoas}
        instrumentos={instrumentos}
        aoFechar={() => setCriando(false)}
        aoSalvar={(nova) => {
          aoNovaPessoa();
          setPessoaId(String(nova.id));
          setCriando(false);
        }}
      />
    );
  }

  return (
    <Modal aberto aoFechar={aoFechar} titulo="Aprovar acesso" descricao={`${pedido.nome} · ${pedido.login}`}>
      {erro && <Aviso tipo="erro">{erro}</Aviso>}
      <Campo
        rotulo="Pessoa ligada à conta"
        value={pessoaId}
        onChange={(e) => setPessoaId(e.target.value)}
        opcoes={[{ valor: '', rotulo: 'Escolha' }, ...livres.map((p) => ({ valor: String(p.id), rotulo: `${p.nome} · ${tipoPessoa(p.tipo).rotulo}` }))]}
        dica={podeCadastrarPessoa ? 'Não achou? Cadastre a pessoa primeiro.' : 'Só aparecem pessoas que ainda não têm login.'}
      />
      {escolhida && <Aviso tipo="sucesso">Perfil definido: {tipoPessoa(escolhida.tipo).perfil}</Aviso>}
      <div className={estilos.acoes}>
        {podeCadastrarPessoa && (
          <Botao tipo="ghost" icone="plus" onClick={() => setCriando(true)}>
            Cadastrar pessoa
          </Botao>
        )}
        <span className={estilos.espaco} />
        <Botao tipo="soft" onClick={aoFechar}>
          Cancelar
        </Botao>
        <Botao onClick={aprovar} carregando={salvando}>
          Aprovar
        </Botao>
      </div>
    </Modal>
  );
}

Aprovar.propTypes = {
  pedido: PropTypes.object.isRequired,
  pessoas: PropTypes.array.isRequired,
  usuarios: PropTypes.array.isRequired,
  instrumentos: PropTypes.array.isRequired,
  podeCadastrarPessoa: PropTypes.bool,
  aoFechar: PropTypes.func.isRequired,
  aoAprovar: PropTypes.func.isRequired,
  aoNovaPessoa: PropTypes.func.isRequired,
};

function PedidosCadastro({ pedidos, pessoas, usuarios, instrumentos, podeCadastrarPessoa = true, aoMudar }) {
  const avisar = useToast();
  const [aprovando, setAprovando] = useState(null);
  const [recusando, setRecusando] = useState(null);
  if (!pedidos.length) return null;

  return (
    <Card titulo={`Pedidos de acesso (${pedidos.length})`} className={estilos.cartao}>
      <ul className={estilos.lista}>
        {pedidos.map((p) => (
          <li key={p.id}>
            <Avatar nome={p.nome} tamanho={36} />
            <div className={estilos.texto}>
              <strong>{p.nome}</strong>
              <small>
                {p.login} · pedido em {new Date(p.criadoEm).toLocaleDateString('pt-BR')}
              </small>
            </div>
            <Botao tipo="ghost" tamanho="p" onClick={() => setRecusando(p)}>
              Recusar
            </Botao>
            <Botao tamanho="p" onClick={() => setAprovando(p)}>
              Aprovar
            </Botao>
          </li>
        ))}
      </ul>
      {aprovando && (
        <Aprovar
          pedido={aprovando}
          pessoas={pessoas}
          usuarios={usuarios}
          instrumentos={instrumentos}
          podeCadastrarPessoa={podeCadastrarPessoa}
          aoFechar={() => setAprovando(null)}
          aoNovaPessoa={aoMudar}
          aoAprovar={() => {
            avisar(`Acesso de ${aprovando.nome} aprovado`);
            setAprovando(null);
            aoMudar();
          }}
        />
      )}
      <ConfirmarExclusao
        item={recusando ? `o pedido de ${recusando.nome}` : undefined}
        descricao="O pedido é apagado. A pessoa pode pedir de novo depois."
        aoFechar={() => setRecusando(null)}
        aoConfirmar={async () => {
          await api.delete(`/pedidoscadastro/delete/${recusando.id}`);
          avisar('Pedido recusado');
          aoMudar();
        }}
      />
    </Card>
  );
}

PedidosCadastro.propTypes = {
  pedidos: PropTypes.array.isRequired,
  pessoas: PropTypes.array.isRequired,
  usuarios: PropTypes.array.isRequired,
  instrumentos: PropTypes.array.isRequired,
  podeCadastrarPessoa: PropTypes.bool,
  aoMudar: PropTypes.func.isRequired,
};
export default PedidosCadastro;
