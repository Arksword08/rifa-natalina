const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Dados da rifa armazenados em memória (sincronizados com arquivo JSON)
let rifaData = {};
const DATA_FILE = path.join(__dirname, 'rifa_data.json');

// Carregar dados do arquivo
function loadData() {
    try {
        if (fs.existsSync(DATA_FILE)) {
            const raw = fs.readFileSync(DATA_FILE, 'utf-8');
            rifaData = JSON.parse(raw);
        } else {
            // Inicializar dados
            rifaData = {};
            for (let i = 1; i <= 200; i++) {
                rifaData[i] = {
                    status: 'available',
                    buyerInfo: null
                };
            }
            saveData();
        }
    } catch (error) {
        console.error('Erro ao carregar dados:', error);
        // Inicializar dados padrão
        rifaData = {};
        for (let i = 1; i <= 200; i++) {
            rifaData[i] = {
                status: 'available',
                buyerInfo: null
            };
        }
    }
}

// Salvar dados em arquivo
function saveData() {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(rifaData, null, 2));
    } catch (error) {
        console.error('Erro ao salvar dados:', error);
    }
}

// Enviar atualização para todos os clientes conectados
function broadcastUpdate(action, data) {
    const message = JSON.stringify({ action, data });
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    });
}

// Configurar rotas estáticas
app.use(express.static(__dirname));

// Rota para servir o HTML
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Rota para obter dados iniciais
app.get('/api/data', (req, res) => {
    res.json(rifaData);
});

// Rota para gerar relatório
app.get('/api/report', (req, res) => {
    const reportData = [];
    
    // Cabeçalho
    reportData.push(['Número', 'Status', 'Nome do Comprador', 'Telefone']);
    
    // Dados
    for (let i = 1; i <= 200; i++) {
        const itemData = rifaData[i];
        const status = itemData.status || 'available';
        const statusLabel = {
            'available': 'Disponível',
            'negotiation': 'Em Negociação',
            'sold': 'Vendido'
        }[status];
        
        const name = itemData.buyerInfo ? itemData.buyerInfo.name : '';
        const phone = itemData.buyerInfo ? itemData.buyerInfo.phone : '';
        
        reportData.push([i, statusLabel, name, phone]);
    }
    
    res.json(reportData);
});

// Gerenciar conexões WebSocket
wss.on('connection', (ws) => {
    console.log('Cliente conectado. Total de clientes:', wss.clients.size);
    
    // Enviar dados iniciais ao conectar
    ws.send(JSON.stringify({
        action: 'init',
        data: rifaData
    }));
    
    // Receber mensagens do cliente
    ws.on('message', (message) => {
        try {
            const parsed = JSON.parse(message);
            const { action, data } = parsed;
            
            console.log('Ação recebida:', action, 'Dados:', data);
            
            switch (action) {
                case 'updateNumber':
                    // Atualizar número
                    if (rifaData[data.number]) {
                        rifaData[data.number] = data.itemData;
                        saveData();
                        
                        // Notificar todos os clientes
                        broadcastUpdate('numberUpdated', {
                            number: data.number,
                            itemData: data.itemData
                        });
                    }
                    break;
                
                case 'markNegotiation':
                    // Marcar como em negociação
                    if (rifaData[data.number]) {
                        rifaData[data.number].status = 'negotiation';
                        saveData();
                        
                        broadcastUpdate('numberUpdated', {
                            number: data.number,
                            itemData: rifaData[data.number]
                        });
                    }
                    break;
                
                case 'markSold':
                    // Marcar como vendido
                    if (rifaData[data.number]) {
                        rifaData[data.number].status = 'sold';
                        rifaData[data.number].buyerInfo = data.buyerInfo || null;
                        saveData();
                        
                        broadcastUpdate('numberUpdated', {
                            number: data.number,
                            itemData: rifaData[data.number]
                        });
                    }
                    break;
                
                case 'markAvailable':
                    // Marcar como disponível
                    if (rifaData[data.number]) {
                        rifaData[data.number].status = 'available';
                        rifaData[data.number].buyerInfo = null;
                        saveData();
                        
                        broadcastUpdate('numberUpdated', {
                            number: data.number,
                            itemData: rifaData[data.number]
                        });
                    }
                    break;
                
                case 'saveBuyerInfo':
                    // Salvar informações do comprador
                    if (rifaData[data.number]) {
                        rifaData[data.number].buyerInfo = data.buyerInfo;
                        saveData();
                        
                        broadcastUpdate('numberUpdated', {
                            number: data.number,
                            itemData: rifaData[data.number]
                        });
                    }
                    break;
            }
        } catch (error) {
            console.error('Erro ao processar mensagem:', error);
        }
    });
    
    ws.on('close', () => {
        console.log('Cliente desconectado. Total de clientes:', wss.clients.size);
    });
    
    ws.on('error', (error) => {
        console.error('Erro WebSocket:', error);
    });
});

// Carregar dados ao iniciar
loadData();

// Iniciar servidor
const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor rodando em http://0.0.0.0:${PORT}`);
    console.log(`WebSocket disponível em ws://0.0.0.0:${PORT}`);
});

