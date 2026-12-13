/**
 * Rotas do sistema. O site público fica na raiz; a área logada fica em /app,
 * protegida por RotaProtegida. Cada grupo de telas só abre para os perfis que a API também libera.
 */
import { Route, Routes } from 'react-router-dom';
import SiteLayout from './layouts/SiteLayout';
import AppLayout from './layouts/AppLayout';
import RotaProtegida from './components/RotaProtegida';
import { useAuth } from './context/AuthContext';
import Inicio from './pages/publico/Inicio';
import Teoria from './pages/publico/Teoria';
import Licao from './pages/publico/Licao';
import Login from './pages/publico/Login';
import Cadastro from './pages/publico/Cadastro';
import EsqueciSenha from './pages/publico/EsqueciSenha';
import RedefinirSenha from './pages/publico/RedefinirSenha';
import Erro from './pages/publico/Erro';
import Painel from './pages/app/Painel';
import MinhaConta from './pages/app/MinhaConta';
import Pessoas from './pages/app/admin/Pessoas';
import Usuarios from './pages/app/admin/Usuarios';
import Instrumentos from './pages/app/admin/Instrumentos';
import Materiais from './pages/app/admin/Materiais';
import Fardamento from './pages/app/admin/Fardamento';
import Repertorio from './pages/app/maestro/Repertorio';
import Partitura from './pages/app/maestro/Partitura';
import Apresentacoes from './pages/app/maestro/Apresentacoes';
import Escola from './pages/app/escola/Escola';
import Questoes from './pages/app/escola/Questoes';
import Opinioes from './pages/app/comum/Opinioes';
import MinhasPartituras from './pages/app/comum/MinhasPartituras';
import Turma from './pages/app/monitor/Turma';
import FichaAluno from './pages/app/monitor/FichaAluno';
import Aulas from './pages/app/monitor/Aulas';
import Aula from './pages/app/monitor/Aula';
import EntregasMonitor from './pages/app/monitor/Entregas';
import Agenda from './pages/app/musico/Agenda';
import MeuMaterial from './pages/app/musico/MeuMaterial';
import Opiniao from './pages/app/aluno/Opiniao';

const EQUIPE = ['ADMIN', 'MAESTRO'];

/** /app/entregas é a lista do monitor (registrar) ou o "Meu material" do músico. */
function EntregasPorPerfil() {
  const { sessao } = useAuth();
  return sessao.perfil === 'MONITOR' ? <EntregasMonitor /> : <MeuMaterial />;
}

function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Inicio />} />
        <Route path="teoria" element={<Teoria />} />
        <Route path="teoria/licao/:id" element={<Licao />} />
      </Route>
      <Route path="login" element={<Login />} />
      <Route path="cadastro" element={<Cadastro />} />
      <Route path="esqueci-senha" element={<EsqueciSenha />} />
      <Route path="redefinir-senha" element={<RedefinirSenha />} />
      <Route path="acesso-negado" element={<Erro codigo={403} />} />

      <Route path="app" element={<RotaProtegida />}>
        <Route element={<AppLayout />}>
          <Route index element={<Painel />} />
          <Route path="conta" element={<MinhaConta />} />

          <Route element={<RotaProtegida perfis={['ADMIN']} />}>
            <Route path="usuarios" element={<Usuarios />} />
            <Route path="pessoas" element={<Pessoas />} />
            <Route path="instrumentos" element={<Instrumentos />} />
            <Route path="materiais" element={<Materiais />} />
            <Route path="fardamento" element={<Fardamento />} />
          </Route>

          <Route element={<RotaProtegida perfis={EQUIPE} />}>
            <Route path="musicos" element={<Pessoas />} />
            <Route path="repertorio" element={<Repertorio />} />
            <Route path="repertorio/:id" element={<Partitura />} />
            <Route path="apresentacoes" element={<Apresentacoes />} />
            <Route path="escola" element={<Escola />} />
            <Route path="teoria/:id" element={<Questoes />} />
          </Route>

          <Route element={<RotaProtegida perfis={[...EQUIPE, 'MONITOR']} />}>
            <Route path="opinioes" element={<Opinioes />} />
            <Route path="aulas/:id" element={<Aula />} />
            <Route path="turma/:id" element={<FichaAluno />} />
          </Route>

          <Route element={<RotaProtegida perfis={['MONITOR']} />}>
            <Route path="turma" element={<Turma />} />
            <Route path="aulas" element={<Aulas />} />
          </Route>

          <Route element={<RotaProtegida perfis={['MONITOR', 'MUSICO', 'ALUNO']} />}>
            <Route path="partes" element={<MinhasPartituras />} />
          </Route>

          <Route element={<RotaProtegida perfis={['MONITOR', 'MUSICO']} />}>
            <Route path="entregas" element={<EntregasPorPerfil />} />
          </Route>

          <Route element={<RotaProtegida perfis={['MUSICO']} />}>
            <Route path="agenda" element={<Agenda />} />
          </Route>

          <Route element={<RotaProtegida perfis={['ALUNO']} />}>
            <Route path="licoes" element={<Teoria base="/app/licoes" emApp />} />
            <Route path="licoes/:id" element={<Licao base="/app/licoes" emApp />} />
            <Route path="opiniao" element={<Opiniao />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Erro codigo={404} />} />
    </Routes>
  );
}

export default App;
