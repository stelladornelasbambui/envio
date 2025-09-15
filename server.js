const express = require('express');
const multer = require('multer');
const XLSX = require('xlsx');
const { google } = require('googleapis');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Configuração do multer para upload de arquivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
      cb(null, true);
    } else {
      cb(new Error('Apenas arquivos .xlsx são permitidos'), false);
    }
  }
});

// Função para autenticar com Google Sheets API
async function authenticateGoogleSheets() {
  try {
    const auth = new google.auth.GoogleAuth({
      keyFile: process.env.GOOGLE_SHEETS_CREDENTIALS_PATH || './credentials.json',
      scopes: ['https://www.googleapis.com/auth/spreadsheets']
    });

    const authClient = await auth.getClient();
    const sheets = google.sheets({ version: 'v4', auth: authClient });
    
    return sheets;
  } catch (error) {
    console.error('Erro na autenticação Google Sheets:', error);
    throw error;
  }
}

// Função para converter Excel para dados do Google Sheets
function excelToGoogleSheetsData(filePath) {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetNames = workbook.SheetNames;
    const result = {};

    sheetNames.forEach(sheetName => {
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
      result[sheetName] = jsonData;
    });

    return result;
  } catch (error) {
    console.error('Erro ao processar arquivo Excel:', error);
    throw error;
  }
}

// Função para atualizar Google Sheets
async function updateGoogleSheets(sheets, sheetId, data) {
  try {
    const requests = [];
    
    // Processar cada aba do Excel
    for (const [sheetName, sheetData] of Object.entries(data)) {
      // Verificar se a aba existe
      let sheetExists = false;
      try {
        await sheets.spreadsheets.get({
          spreadsheetId: sheetId,
          ranges: [sheetName]
        });
        sheetExists = true;
      } catch (error) {
        // Se a aba não existe, criar
        requests.push({
          addSheet: {
            properties: {
              title: sheetName
            }
          }
        });
      }

      // Limpar a aba (só se existir)
      if (sheetExists) {
        requests.push({
          clearValues: {
            range: `${sheetName}!A:Z`
          }
        });
      }

      // Adicionar dados
      if (sheetData.length > 0) {
        requests.push({
          updateValues: {
            range: `${sheetName}!A1`,
            values: sheetData,
            valueInputOption: 'USER_ENTERED'
          }
        });
      }
    }

    // Executar todas as operações em lote
    if (requests.length > 0) {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId: sheetId,
        requestBody: {
          requests: requests
        }
      });
    }

    return {
      success: true,
      message: 'Planilha atualizada com sucesso',
      sheetsUpdated: Object.keys(data).length
    };
  } catch (error) {
    console.error('Erro ao atualizar Google Sheets:', error);
    throw error;
  }
}

// Rota para upload de Excel
app.post('/api/upload-excel', upload.single('excelFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'Nenhum arquivo foi enviado' 
      });
    }

    console.log('Arquivo recebido:', req.file.originalname);
    const filePath = req.file.path;
    const sheetId = process.env.GOOGLE_SHEETS_SHEET_ID || '1dsLUfCpUCrIXsppKFaEbIkMlfoEIxeZf2hsor4metgQ';

    console.log('Convertendo Excel para dados...');
    // Converter Excel para dados
    const excelData = excelToGoogleSheetsData(filePath);
    console.log('Dados convertidos:', Object.keys(excelData));

    console.log('Autenticando com Google Sheets...');
    // Autenticar com Google Sheets
    const sheets = await authenticateGoogleSheets();
    console.log('Autenticação bem-sucedida');

    console.log('Atualizando Google Sheets...');
    // Atualizar Google Sheets
    const result = await updateGoogleSheets(sheets, sheetId, excelData);
    console.log('Google Sheets atualizado:', result);

    // Limpar arquivo temporário
    const fs = require('fs');
    fs.unlinkSync(filePath);

    res.json({
      success: true,
      message: result.message,
      sheetId: sheetId,
      sheetUrl: `https://docs.google.com/spreadsheets/d/${sheetId}/edit?gid=0#gid=0`,
      sheetsUpdated: result.sheetsUpdated
    });

  } catch (error) {
    console.error('Erro no upload:', error);
    
    // Limpar arquivo temporário em caso de erro
    if (req.file) {
      const fs = require('fs');
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error('Erro ao limpar arquivo temporário:', cleanupError);
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Rota para enviar webhook
app.post('/api/send-webhook', async (req, res) => {
  try {
    const { message, sheetId, sheetUrl, metadata } = req.body;
    const webhookUrl = process.env.WEBHOOK_URL || 'https://webhook.fiqon.app/webhook/9fd68837-4f32-4ee3-a756-418a87beadc9/79c39a2c-225f-4143-9ca4-0d70fa92ee12';

    const payload = {
      message,
      sheetId: sheetId || process.env.GOOGLE_SHEETS_SHEET_ID || '1dsLUfCpUCrIXsppKFaEbIkMlfoEIxeZf2hsor4metgQ',
      sheetUrl: sheetUrl || `https://docs.google.com/spreadsheets/d/${process.env.GOOGLE_SHEETS_SHEET_ID || '1dsLUfCpUCrIXsppKFaEbIkMlfoEIxeZf2hsor4metgQ'}/edit?gid=0#gid=0`,
      metadata: {
        timestamp: new Date().toISOString(),
        charCount: message ? message.length : 0,
        ...metadata
      }
    };

    const response = await axios.post(webhookUrl, payload, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    res.json({
      success: true,
      message: 'Webhook enviado com sucesso',
      webhookResponse: response.data
    });

  } catch (error) {
    console.error('Erro ao enviar webhook:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao enviar webhook',
      error: error.message
    });
  }
});

// Rota principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  console.log(`Acesse: http://localhost:${PORT}`);
});

// Criar diretório de uploads se não existir
const fs = require('fs');
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}
