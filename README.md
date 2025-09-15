# 📊 Upload Excel para Google Sheets

Uma aplicação web moderna para upload de planilhas Excel para Google Sheets com editor de texto formatado e integração com webhook.

## ✨ Funcionalidades

- **Upload de Excel**: Arraste e solte ou selecione arquivos .xlsx para upload
- **Integração Google Sheets**: Atualização automática de planilhas existentes
- **Editor de Texto**: Formatação básica (negrito, itálico, sublinhado) e emojis
- **Contador de Caracteres**: Limite de 2000 caracteres com feedback visual
- **Webhook Integration**: Envio de mensagens formatadas via webhook
- **Interface Responsiva**: Design moderno com tema escuro
- **Feedback Visual**: Notificações toast para todas as operações

## 🚀 Tecnologias Utilizadas

### Backend
- **Node.js** com Express
- **Google Sheets API** para integração
- **Multer** para upload de arquivos
- **XLSX** para processamento de planilhas
- **Axios** para requisições HTTP

### Frontend
- **HTML5** semântico
- **CSS3** moderno com Flexbox/Grid
- **JavaScript** puro (ES6+)
- **Design responsivo** e acessível

## 📋 Pré-requisitos

- Node.js (versão 14 ou superior)
- npm ou yarn
- Conta Google Cloud Platform
- Acesso à planilha do Google Sheets

## 🛠️ Instalação

### 1. Clone o repositório
```bash
git clone <url-do-repositorio>
cd excel-to-googlesheets
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure as variáveis de ambiente
```bash
cp env.example .env
```

Edite o arquivo `.env` com suas configurações:
```env
GOOGLE_SHEETS_CREDENTIALS_PATH=./credentials.json
GOOGLE_SHEETS_SHEET_ID=1dsLUfCpUCrIXsppKFaEbIkMlfoEIxeZf2hsor4metgQ
WEBHOOK_URL=https://webhook.fiqon.app/webhook/9fd68837-4f32-4ee3-a756-418a87beadc9/79c39a2c-225f-4143-9ca4-0d70fa92ee12
PORT=3000
NODE_ENV=development
```

## 🔑 Configuração do Google Sheets API

### 1. Criar Projeto no Google Cloud Console

1. Acesse [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto ou selecione um existente
3. Ative a **Google Sheets API**

### 2. Criar Service Account

1. Vá para **IAM & Admin** > **Service Accounts**
2. Clique em **Create Service Account**
3. Preencha os dados:
   - **Name**: `excel-uploader`
   - **Description**: `Service account para upload de Excel`
4. Clique em **Create and Continue**
5. Pule as permissões (não é necessário)
6. Clique em **Done**

### 3. Gerar Chave de Autenticação

1. Clique no service account criado
2. Vá para a aba **Keys**
3. Clique em **Add Key** > **Create new key**
4. Selecione **JSON** e clique em **Create**
5. Baixe o arquivo JSON e renomeie para `credentials.json`
6. Coloque o arquivo na raiz do projeto

### 4. Compartilhar Planilha

1. Abra a planilha do Google Sheets: [Planilha Alvo](https://docs.google.com/spreadsheets/d/1dsLUfCpUCrIXsppKFaEbIkMlfoEIxeZf2hsor4metgQ/edit?gid=0#gid=0)
2. Clique em **Compartilhar** (canto superior direito)
3. Adicione o email do service account (encontrado no arquivo `credentials.json`)
4. Defina a permissão como **Editor**
5. Clique em **Enviar**

## 🚀 Executando a Aplicação

### Modo Desenvolvimento
```bash
npm run dev
```

### Modo Produção
```bash
npm start
```

A aplicação estará disponível em: `http://localhost:3000`

## 📖 Como Usar

### 1. Upload de Planilha Excel

1. **Selecionar Arquivo**: Clique na área de upload ou arraste um arquivo .xlsx
2. **Confirmar Upload**: Clique em "Enviar para Google Sheets"
3. **Aguardar Processamento**: A planilha será processada e enviada para o Google Sheets
4. **Verificar Resultado**: Uma notificação de sucesso aparecerá com o link da planilha

### 2. Editor de Mensagem

1. **Digitar Texto**: Use o editor para escrever sua mensagem
2. **Formatação**: Use os botões da toolbar para aplicar formatação:
   - **B** - Negrito
   - **I** - Itálico
   - **U** - Sublinhado
3. **Emojis**: Clique no botão de emoji para inserir emojis
4. **Contador**: Acompanhe o número de caracteres (limite: 2000)
5. **Limpar**: Use o botão "Limpar" para esvaziar o editor
6. **Enviar**: Clique em "Enviar Webhook" para enviar a mensagem

## 🔧 Estrutura do Projeto

```
excel-to-googlesheets/
├── public/                 # Frontend
│   ├── index.html         # Página principal
│   ├── styles.css         # Estilos CSS
│   └── script.js          # JavaScript
├── uploads/               # Arquivos temporários (criado automaticamente)
├── server.js              # Servidor Express
├── package.json           # Dependências
├── env.example            # Exemplo de variáveis de ambiente
├── credentials.json       # Credenciais Google (não versionado)
└── README.md              # Documentação
```

## 📡 Endpoints da API

### POST `/api/upload-excel`
Upload de arquivo Excel para Google Sheets

**Request:**
- `multipart/form-data`
- `excelFile`: Arquivo .xlsx

**Response:**
```json
{
  "success": true,
  "message": "Planilha atualizada com sucesso",
  "sheetId": "1dsLUfCpUCrIXsppKFaEbIkMlfoEIxeZf2hsor4metgQ",
  "sheetUrl": "https://docs.google.com/spreadsheets/d/...",
  "sheetsUpdated": 3
}
```

### POST `/api/send-webhook`
Envio de mensagem via webhook

**Request:**
```json
{
  "message": "<p>Mensagem <strong>formatada</strong> 😀</p>",
  "sheetId": "1dsLUfCpUCrIXsppKFaEbIkMlfoEIxeZf2hsor4metgQ",
  "sheetUrl": "https://docs.google.com/spreadsheets/d/...",
  "metadata": {
    "timestamp": "2024-01-01T12:00:00.000Z",
    "charCount": 45
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Webhook enviado com sucesso",
  "webhookResponse": {...}
}
```

## 🎨 Personalização

### Tema
O tema escuro pode ser personalizado editando as variáveis CSS em `public/styles.css`:

```css
:root {
  --primary-color: #2563eb;
  --background-dark: #0f172a;
  --text-primary: #f8fafc;
  /* ... outras variáveis */
}
```

### Configurações
Modifique as configurações em `public/script.js`:

```javascript
const CONFIG = {
    maxChars: 2000,  // Limite de caracteres
    sheetId: '1dsLUfCpUCrIXsppKFaEbIkMlfoEIxeZf2hsor4metgQ',
    sheetUrl: 'https://docs.google.com/spreadsheets/d/...'
};
```

## 🐛 Solução de Problemas

### Erro de Autenticação Google Sheets
- Verifique se o arquivo `credentials.json` está na raiz do projeto
- Confirme se a planilha foi compartilhada com o email do service account
- Verifique se a Google Sheets API está ativada no projeto

### Erro de Upload
- Verifique se o arquivo é .xlsx
- Confirme se o tamanho do arquivo não excede os limites
- Verifique os logs do servidor para mais detalhes

### Erro de Webhook
- Confirme se a URL do webhook está correta
- Verifique se o serviço de destino está funcionando
- Confirme se não há problemas de CORS

## 📝 Logs

Os logs do servidor são exibidos no console. Para produção, considere usar um sistema de logging como Winston.

## 🔒 Segurança

- O arquivo `credentials.json` contém chaves sensíveis e não deve ser versionado
- Use variáveis de ambiente para configurações sensíveis
- Implemente validação de entrada adequada
- Considere rate limiting para APIs públicas

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 📞 Suporte

Para suporte, abra uma issue no repositório ou entre em contato através dos canais oficiais.

---

**Desenvolvido com ❤️ para facilitar o upload de planilhas Excel para Google Sheets**
