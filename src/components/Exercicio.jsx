/**
 * Exercício de uma lição, uma questão por vez.
 * Aluno: no fim envia as respostas e vê a nota e a correção (a API guarda a tentativa).
 * Visitante: pode ler e marcar, mas precisa entrar para conferir.
 */
import { useState } from 'react';
import PropTypes from 'prop-types';
import { useLocation } from 'react-router-dom';
import { Aviso, Badge, Botao, Icone } from './ui';
import { useAuth } from '../context/AuthContext';
import { responderLicao } from '../services/teoriaService';
import estilos from './Exercicio.module.css';

function Resultado({ resultado, aoRefazer }) {
  const nota = Number(resultado.nota ?? 0);
  return (
    <div className={estilos.resultado}>
      <div className={estilos.placar}>
        <span className={estilos.nota}>{nota.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</span>
        <div>
          <strong>
            Você acertou {resultado.acertos} de {resultado.totalQuestoes}
          </strong>
          <small>{nota >= 7 ? 'Boa! A nota ficou salva no seu progresso.' : 'A nota ficou salva. Releia a lição e tente de novo.'}</small>
        </div>
      </div>
      <ol className={estilos.correcao}>
        {resultado.correcao.map((c, i) => (
          <li key={c.questaoId} className={c.acertou ? estilos.certa : estilos.errada}>
            <span className={estilos.marca}>
              <Icone nome={c.acertou ? 'check' : 'x'} tamanho={14} />
            </span>
            <div>
              <strong>
                {i + 1}. {c.enunciado}
              </strong>
              {c.explicacao && <p>{c.explicacao}</p>}
            </div>
          </li>
        ))}
      </ol>
      <Botao tipo="soft" onClick={aoRefazer}>
        Refazer exercício
      </Botao>
    </div>
  );
}

Resultado.propTypes = { resultado: PropTypes.object.isRequired, aoRefazer: PropTypes.func.isRequired };

function Exercicio({ licaoId, questoes, aoConcluir }) {
  const { sessao } = useAuth();
  const local = useLocation();
  const aluno = sessao?.perfil === 'ALUNO';
  const [indice, setIndice] = useState(0);
  const [respostas, setRespostas] = useState(() => questoes.map(() => null));
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [resultado, setResultado] = useState(null);

  if (questoes.length === 0) return null;

  const questao = questoes[indice];
  const ultima = indice === questoes.length - 1;
  const escolhida = respostas[indice];

  const escolher = (opcao) => setRespostas((atual) => atual.map((r, i) => (i === indice ? opcao : r)));

  const enviar = async () => {
    setEnviando(true);
    setErro('');
    try {
      setResultado(await responderLicao(licaoId, respostas));
      aoConcluir?.();
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  };

  const refazer = () => {
    setResultado(null);
    setRespostas(questoes.map(() => null));
    setIndice(0);
  };

  return (
    <section className={estilos.exercicio} aria-labelledby="titulo-exercicio">
      <div className={estilos.topo}>
        <span id="titulo-exercicio">{resultado ? 'Resultado do exercício' : `Exercício ${indice + 1} de ${questoes.length}`}</span>
        <Badge tipo="info">Vale nota</Badge>
      </div>

      {resultado ? (
        <Resultado resultado={resultado} aoRefazer={refazer} />
      ) : (
        <>
          <fieldset className={estilos.questao}>
            <legend>{questao.enunciado}</legend>
            <div className={estilos.opcoes}>
              {questao.alternativas.map((alt, i) => (
                <label key={i} className={`${estilos.opcao} ${escolhida === i ? estilos.marcada : ''}`}>
                  <input type="radio" name={`questao-${questao.id}`} checked={escolhida === i} onChange={() => escolher(i)} />
                  <span className={estilos.radio} aria-hidden="true" />
                  {alt}
                </label>
              ))}
            </div>
          </fieldset>

          {!sessao && (
            <Aviso tipo="bloqueio" acao={<Botao tamanho="p" para="/login" state={{ de: local.pathname }}>Entrar</Botao>}>
              Você está como visitante. Entre com sua conta de aluno para salvar a nota e o progresso.
            </Aviso>
          )}
          {sessao && !aluno && <Aviso>Só contas de aluno fazem o exercício valendo nota. Você pode ler e treinar à vontade.</Aviso>}
          {erro && <Aviso tipo="erro">{erro}</Aviso>}

          <div className={estilos.navegacao}>
            <Botao tipo="ghost" icone="voltar" disabled={indice === 0} onClick={() => setIndice((i) => i - 1)}>
              Anterior
            </Botao>
            {!ultima && (
              <Botao onClick={() => setIndice((i) => i + 1)} disabled={escolhida === null}>
                Próxima questão
              </Botao>
            )}
            {ultima && aluno && (
              <Botao onClick={enviar} carregando={enviando} disabled={respostas.some((r) => r === null)}>
                Conferir respostas
              </Botao>
            )}
            {ultima && !aluno && !sessao && (
              <Botao para="/login" state={{ de: local.pathname }}>
                Entrar para conferir
              </Botao>
            )}
          </div>
        </>
      )}
    </section>
  );
}

Exercicio.propTypes = { licaoId: PropTypes.number.isRequired, questoes: PropTypes.array.isRequired, aoConcluir: PropTypes.func };
export default Exercicio;
