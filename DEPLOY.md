# API Oracle Dashboard - Guia de Deploy no Render

Esta API foi construída com **Hono**, **Node.js** e **OracleDB (Thin Mode)**. Está pronta para ser implantada no Render.com.

## Passos para Deploy

1.  **Suba o código para o GitHub/GitLab**:
    *   Certifique-se de que este projeto está em um repositório git.
    *   O arquivo `.gitignore` deve ignorar `node_modules`, `dist` e `.env`.

2.  **Crie um novo Web Service no Render**:
    *   Conecte sua conta do GitHub.
    *   Selecione o repositório deste projeto.

3.  **Configurações do Serviço**:
    *   **Name**: `api-oracle-dashboard` (ou o nome que preferir)
    *   **Runtime**: `Node`
    *   **Build Command**: `npm install && npm run build`
    *   **Start Command**: `npm start`

4.  **Variáveis de Ambiente (Environment Variables)**:
    *   Esta é a parte mais importante. Você precisa adicionar as seguintes chaves no painel do Render:

    | Chave | Valor (Exemplo) |
    | :--- | :--- |
    | `DB_USER` | `SEU_USUARIO_ORACLE` |
    | `DB_PASSWORD` | `SUA_SENHA_ORACLE` |
    | `DB_CONNECT_STRING` | `host.docker.internal:1521/XEPDB1` (Se for local/VPN*) ou IP externo |
    | `NODE_ENV` | `production` |

    > **⚠️ Atenção sobre Conexão Oracle**:
    > Se o seu banco Oracle estiver na sua rede local (VPN da empresa) e não for acessível publicamente pela internet, o Render **NÃO** conseguirá conectar nele diretamente.
    > 
    > **Soluções para Banco Privado:**
    > 1. **IP Público**: Expor a porta 1521 do Oracle para a internet (com restrição de IP, se possível).
    > 2. **Tunneling**: Usar ferramentas como `ngrok` ou Cloudflare Tunnel para expor o banco localmente para o Render.
    > 3. **Deploy Local**: Se for apenas para testes internos, talvez seja melhor rodar a API na sua própria máquina onde você já tem acesso à VPN.

## Testando após Deploy

Acesse a URL fornecida pelo Render (ex: `https://api-oracle-dashboard.onrender.com`).

*   Rota de Teste: `/` (Deve retornar "API Oracle Dashboard rodando! 🚀")
*   Dados Diários: `/api/sales-group-pneubras/daily`
*   Dados Mensais: `/api/sales-group-pneubras/monthly`
*   Dados Anuais: `/api/sales-group-pneubras/annual`
