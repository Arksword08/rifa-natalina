const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const fs = require('fs');
const XLSX = require('xlsx');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Dados da rifa armazenados em memória (sincronizados com banco de dados)
let rifaData = {};
const DB_FILE = path.join(__dirname, 'rifa_data.db');

// Inicializar banco de dados SQLite
const db = new sqlite3.Database(DB_FILE, (err) => {
    if (err) {
        console.error('Erro ao conectar ao banco de dados:', err);
    } else {
        console.log('✅ Conectado ao banco de dados SQLite');
        initializeDatabase();
    }
});

// Inicializar tabela do banco de dados
function initializeDatabase() {
    db.run(`
        CREATE TABLE IF NOT EXISTS rifa_numbers (
            number INTEGER PRIMARY KEY,
            status TEXT DEFAULT 'available',
            buyer_name TEXT,
            buyer_phone TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('Erro ao criar tabela:', err);
        } else {
            console.log('✅ Tabela de rifa inicializada');
            loadDataFromDatabase();
        }
    });
}

// Carregar dados do banco de dados
function loadDataFromDatabase() {
    db.all('SELECT * FROM rifa_numbers', (err, rows) => {
        if (err) {
            console.error('Erro ao carregar dados:', err);
            initializeDefaultData();
            return;
        }

        // Se não há dados, inicializar com valores padrão
        if (!rows || rows.length === 0) {
            console.log('📝 Inicializando 200 números da rifa...');
            initializeDefaultData();
        } else {
            // Carregar dados existentes
            rifaData = {};
            rows.forEach(row => {
                rifaData[row.number] = {
                    status: row.status,
                    buyerInfo: row.buyer_name ? {
                        name: row.buyer_name,
                        phone: row.buyer_phone
                    } : null
                };
            });
            console.log(`✅ ${rows.length} números carregados do banco de dados`);
            broadcastToAllClients('dataLoaded', { count: rows.length });
        }
    });
}

// Inicializar dados padrão
function initializeDefaultData() {
    const stmt = db.prepare(`
        INSERT OR IGNORE INTO rifa_numbers (number, status, buyer_name, buyer_phone)
        VALUES (?, ?, ?, ?)
    `);

    for (let i = 1; i <= 200; i++) {
        stmt.run(i, 'available', null, null);
        rifaData[i] = {
            status: 'available',
            buyerInfo: null
        };
    }

    stmt.finalize((err) => {
        if (err) {
            console.error('Erro ao inicializar dados:', err);
        } else {
            console.log('✅ 200 números inicializados no banco de dados');
        }
    });
}

// Salvar dados no banco de dados
function saveNumberToDatabase(number, status, buyerInfo) {
    const buyerName = buyerInfo ? buyerInfo.name : null;
    const buyerPhone = buyerInfo ? buyerInfo.phone : null;

    db.run(
        `UPDATE rifa_numbers SET status = ?, buyer_name = ?, buyer_phone = ?, updated_at = CURRENT_TIMESTAMP WHERE number = ?`,
        [status, buyerName, buyerPhone, number],
        (err) => {
            if (err) {
                console.error(`Erro ao salvar número ${number}:`, err);
            } else {
                console.log(`✅ Número ${number} salvo no banco de dados`);
            }
        }
    );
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

// Enviar mensagem para todos os clientes
function broadcastToAllClients(action, data) {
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

// Rota para gerar relatório (JSON)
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

// Rota para download do Excel
app.get('/api/download-report', (req, res) => {
    try {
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
        
        // Criar workbook
        const ws = XLSX.utils.aoa_to_sheet(reportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Rifa Natalina');
        
        // Gerar buffer
        const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'buffer' });
        
        // Enviar arquivo
        const now = new Date();
        const dateStr = `${now.getDate()}-${String(now.getMonth() + 1).padStart(2, '0')}-${now.getFullYear()}`;
        const filename = `Rifa_Natalina_${dateStr}.xlsx`;
        
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.send(buffer);
    } catch (error) {
        console.error('Erro ao gerar Excel:', error);
        res.status(500).json({ error: 'Erro ao gerar relatório' });
    }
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
                        saveNumberToDatabase(data.number, data.itemData.status, data.itemData.buyerInfo);
                        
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
                        saveNumberToDatabase(data.number, 'negotiation', null);
                        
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
                        saveNumberToDatabase(data.number, 'sold', data.buyerInfo);
                        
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
                        saveNumberToDatabase(data.number, 'available', null);
                        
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
                        saveNumberToDatabase(data.number, rifaData[data.number].status, data.buyerInfo);
                        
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

// Iniciar servidor
const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor rodando em http://0.0.0.0:${PORT}`);
    console.log(`WebSocket disponível em ws://0.0.0.0:${PORT}`);
    console.log(`Banco de dados: ${DB_FILE}`);
});

// Fechar banco de dados ao encerrar
process.on('SIGINT', () => {
    console.log('\n📊 Fechando banco de dados...');
    db.close((err) => {
        if (err) {
            console.error('Erro ao fechar banco de dados:', err);
        } else {
            console.log('✅ Banco de dados fechado');
        }
        process.exit(0);
    });
});

