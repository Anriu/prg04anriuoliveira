/**
 * Lições publicadas e, se o usuário for aluno, quais ele já fez.
 * @returns {{ licoes: object[], feitas: Set<number>, progresso: object[], carregando: boolean, erro: Error|null, recarregar: Function }}
 */
import { useAuth } from '../context/AuthContext';
import { listarLicoes, meuProgresso } from '../services/teoriaService';
import useDados from './useDados';

export default function useTrilha() {
  const { sessao } = useAuth();
  const aluno = sessao?.perfil === 'ALUNO';
  const { dados, carregando, erro, recarregar } = useDados(async () => {
    const [licoes, progresso] = await Promise.all([listarLicoes(), aluno ? meuProgresso() : Promise.resolve([])]);
    return { licoes, progresso };
  }, [aluno]);
  const progresso = dados?.progresso ?? [];
  const feitas = new Set(progresso.filter((p) => p.tentativas > 0).map((p) => p.licao.id));
  return { licoes: dados?.licoes ?? [], progresso, feitas, carregando, erro, recarregar };
}
