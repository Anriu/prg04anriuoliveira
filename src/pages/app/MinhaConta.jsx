/** Dados da conta (GET /minhaconta/conta) e troca de senha (PUT /minhaconta/senha). */
import { useState } from 'react';
import { Aviso, Avatar, Badge, Botao, Campo, Card, Carregando, EstadoErro, useToast } from '../../components/ui';
import Cabecalho from '../../components/Cabecalho';
import { useAuth } from '../../context/AuthContext';
import useDados from '../../hooks/useDados';
import { api } from '../../services/api';
import estilos from './MinhaConta.module.css';

const VAZIO = { senhaAtual: '', novaSenha: '', confirmar: '' };

function MinhaConta() {
  const { trocarSenha } = useAuth();
  const avisar = useToast();
  const { dados: conta, carregando, erro, recarregar } = useDados(() => api.get('/minhaconta/conta'));
  const [form, setForm] = useState(VAZIO);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);

  const mudar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const salvar = async (e) => {
    e.preventDefault();
    const novos = {};
    if (!form.senhaAtual) novos.senhaAtual = 'Informe a senha atual.';
    if (form.novaSenha.length < 8) novos.novaSenha = 'Use pelo menos 8 caracteres.';
    if (form.confirmar !== form.novaSenha) novos.confirmar = 'As senhas não conferem.';
    setErros(novos);
    setErroGeral('');
    if (Object.keys(novos).length) return;
    setSalvando(true);
    try {
      await trocarSenha(form.senhaAtual, form.novaSenha);
      setForm(VAZIO);
      avisar('Senha alterada com sucesso');
    } catch (erroApi) {
      setErroGeral(erroApi.erros?.[0] || erroApi.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <Cabecalho titulo="Minha conta" subtitulo="Dados de acesso e senha" />
      <div className={estilos.grade}>
        <Card className={estilos.perfil}>
          {carregando && <Carregando />}
          {erro && <EstadoErro erro={erro} aoTentar={recarregar} />}
          {conta && (
            <>
              <div className={estilos.identidade}>
                <Avatar nome={conta.pessoa?.nome || conta.login} tamanho={52} />
                <div>
                  <strong>{conta.pessoa?.nome || 'Administração'}</strong>
                  <Badge tipo="info">{conta.perfil}</Badge>
                </div>
              </div>
              <dl className={estilos.dados}>
                <dt>Login</dt>
                <dd>{conta.login}</dd>
                <dt>Pessoa vinculada</dt>
                <dd>{conta.pessoa ? `${conta.pessoa.nome} · ${conta.pessoa.tipo}` : 'Nenhuma'}</dd>
                <dt>Conta</dt>
                <dd>{conta.ativo ? 'Ativa' : 'Desativada'}</dd>
              </dl>
            </>
          )}
        </Card>

        <Card como="form" titulo="Alterar senha" onSubmit={salvar} noValidate className={estilos.senha}>
          {erroGeral && <Aviso tipo="erro">{erroGeral}</Aviso>}
          <Campo rotulo="Senha atual" name="senhaAtual" type="password" autoComplete="current-password" value={form.senhaAtual} onChange={mudar} erro={erros.senhaAtual} />
          <Campo rotulo="Nova senha" name="novaSenha" type="password" autoComplete="new-password" value={form.novaSenha} onChange={mudar} erro={erros.novaSenha} />
          <Campo rotulo="Confirmar nova senha" name="confirmar" type="password" autoComplete="new-password" value={form.confirmar} onChange={mudar} erro={erros.confirmar} />
          <Aviso>Use pelo menos 8 caracteres. Depois de trocar, você continua conectado neste aparelho e sai dos outros.</Aviso>
          <div className={estilos.acoes}>
            <Botao type="submit" carregando={salvando}>
              Salvar nova senha
            </Botao>
          </div>
        </Card>
      </div>
    </>
  );
}

export default MinhaConta;
