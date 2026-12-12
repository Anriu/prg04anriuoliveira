# Filarmônica 25 de Fevereiro: front-end

Site público e área de cada perfil do sistema de gestão da Filarmônica 25 de Fevereiro (São Gabriel, BA).
Feito em React e ligado à API [prg03gestaodefilarmonicas](https://github.com/Anriu/prg03gestaodefilarmonicas) (Spring Boot).

No ar: https://portal-da-filarmonica.vercel.app/

## O que tem

- **Site público:** o que é uma filarmônica, a escola de música e a Rede MGA.
- **Teoria musical:** trilha de lições aberta a todos. Os exercícios valem nota para quem entra com a conta de aluno.
- **Login real** com o token JWT da API. Cada perfil (Admin, Maestro, Monitor, Músico e Aluno) tem o seu menu.
- **Minha conta:** dados do usuário e troca de senha.
- Telas 403 e 404, layout para computador (menu lateral) e celular (abas embaixo).

O visual segue o protótipo em Soft UI feito no Figma (paleta F25).

## Tecnologias

React 18, Vite 6, React Router 6, CSS Modules e PropTypes. Não usa biblioteca de componentes: os componentes do UI Kit ficam em `src/components/ui`.

## Como rodar

```bash
npm install
cp .env.example .env.local   # ajuste VITE_API_URL se precisar
npm run dev                  # http://localhost:3000
```

Sem `VITE_API_URL`, o front chama a API em `http://localhost:8080`.

## Variável de ambiente

| Variável | Para quê |
|---|---|
| `VITE_API_URL` | Endereço da API. Na Vercel, cadastre em Settings > Environment Variables e faça um novo deploy. |

O servidor gratuito do Render dorme depois de 15 minutos sem uso. A primeira chamada pode levar até 1 minuto.

## Estrutura

```
src/
  components/ui/   UI Kit (Botão, Campo, Badge, Card, Ícone...)
  components/      peças maiores (Trilha, Exercício, Pauta, RotaProtegida)
  config/menus.js  menu de cada perfil
  context/         sessão do usuário (AuthContext)
  hooks/           useDados, useTrilha, useTituloPagina
  layouts/         SiteLayout (público) e AppLayout (área logada)
  pages/publico/   Início, Teoria, Lição, Login, 403/404
  pages/app/       Painel, Minha conta e telas de cada perfil
  services/        chamadas à API
  styles/          tokens de cor, sombra e fonte
```

## Autor

Anriu Oliveira, IFBA Campus Irecê.
