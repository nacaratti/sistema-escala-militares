# SGE - Sistema de Gerenciamento de Escalas

O **SGE** é uma aplicação web moderna, interativa e responsiva desenvolvida para automatizar e facilitar a gestão e a escalação de militares para os serviços de 24 horas. Originalmente concebido, agora suporta customização para diferentes Forças Armadas (Marinha, Exército e Aeronáutica).

O sistema conta com um motor inteligente de regras que respeita o critério de antiguidade (hierarquia) e as particularidades de cada tipo de dia (dias úteis, finais de semana, feriados e recessos).

## 🚀 Principais Funcionalidades

- **Dashboard Informativo:** Visão geral rápida com o militar escalado para hoje e para amanhã, além do calendário do mês destacando os dias de serviço do usuário logado.
- **Motor de Escalas Automático:**
  - **Escala Preta:** Aplicada a dias úteis normais. Escala os militares do mais moderno para o mais antigo.
  - **Escala Vermelha:** Aplicada a finais de semana, feriados e dias sem expediente. Escala os militares do mais antigo para o mais moderno.
  - **Escala Roxa (Prioritária):** Aplicada a períodos longos de recesso (ex: Carnaval, Fim de Ano). Requer preenchimento manual pelo administrador e possui prioridade sobre a escala vermelha.
- **Painel Administrativo:** Permite aos administradores alterar livremente os ponteiros atuais das filas da escala e gerenciar a lista de **Postos e Graduações** (carregando padrões institucionais ou criando postos customizados).
- **Gestão de Calendário (Admin):** Permite adicionar feriados nacionais (recorrentes), recessos com data de início e fim, e criar dias de ponto facultativo/sem expediente.
- **Visualização Pessoal (Escala Mensal):** Os militares (usuários comuns) têm acesso a uma visão em formato de lista informando os dias em que estão escalados no mês, facilitando a organização pessoal.
- **Gerenciamento de Militares:** Interface para controle do efetivo, edição de patentes, NIP, fotos de perfil (avatares), ordem de antiguidade, e estados como "Férias" ou "Dispensa Médica" (que os removem da escala temporariamente).

## 🛠 Tecnologias Utilizadas

- **Frontend:** React (com Hooks funcionais) e TypeScript para tipagem forte.
- **Estilização:** Tailwind CSS, proporcionando uma interface limpa, moderna, inspirada nas cores oficiais da MB (Azul Marinho) e totalmente responsiva.
- **Build Tool:** Vite, para inicialização e Hot Module Replacement (HMR) ultrarrápidos.
- **Manipulação de Datas:** `date-fns`, lidando precisamente com as complexidades do calendário e fusos horários.
- **Ícones:** `lucide-react` para iconografia padronizada.
- **Persistência de Dados:** O sistema salva as informações localmente no navegador (LocalStorage), eliminando a necessidade inicial de um banco de dados externo para a execução e uso local contínuo.

## ⚙️ Como rodar o sistema localmente

O projeto exige o **Node.js** instalado na sua máquina (versão 18 ou superior recomendada). Siga os passos abaixo:

1. **Clone ou baixe o repositório** para uma pasta local no seu computador.
2. **Abra o terminal** na pasta raiz do projeto (onde está localizado o arquivo `package.json`).
3. **Instale as dependências** necessárias rodando o comando:
   ```bash
   npm install
   ```
4. **Inicie o servidor de desenvolvimento** com:
   ```bash
   npm run dev
   ```
5. **Acesse a aplicação** no seu navegador, no endereço gerado no terminal (geralmente `http://localhost:5173`).

### 🔐 Credenciais de Teste Padrão

O sistema já vem com uma conta de administrador configurada por padrão:

- **Usuário:** `silva`
- **Senha:** `sge@2024`
- **Usuário Padrão:** `santos` | Senha: `sge@2024`
