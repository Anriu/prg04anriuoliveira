/**
 * Rotas do sistema. O site público fica na raiz; a área logada fica em /app,
 * protegida por RotaProtegida (a API faz a checagem definitiva de cada perfil).
 */
import { Route, Routes } from 'react-router-dom';
import SiteLayout from './layouts/SiteLayout';
import AppLayout from './layouts/AppLayout';
import RotaProtegida from './components/RotaProtegida';
import Inicio from './pages/publico/Inicio';
import Teoria from './pages/publico/Teoria';
import Licao from './pages/publico/Licao';
import Login from './pages/publico/Login';
import Erro from './pages/publico/Erro';
import Cadastro from './pages/publico/Cadastro';
import EsqueciSenha from './pages/publico/EsqueciSenha';
import RedefinirSenha from './pages/publico/RedefinirSenha';
import Painel from './pages/app/Painel';
import MinhaConta from './pages/app/MinhaConta';
import EmBreve from './pages/app/EmBreve';
import Pessoas from './pages/app/admin/Pessoas';
import Usuarios from './pages/app/admin/Usuarios';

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
          </Route>
          <Route path="*" element={<EmBreve />} />
        </Route>
      </Route>

      <Route path="*" element={<Erro codigo={404} />} />
    </Routes>
  );
}

export default App;
