import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'seee',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// TESTE DE CONEXÃO
async function testarConexao() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ MySQL conectado com sucesso!');
    connection.release();
  } catch (err) {
    console.error('❌ Erro ao conectar no MySQL:', err);
  }
}

async function garantirEsquemaCordel() {
  try {
    const [rows]: any = await pool.query("SHOW COLUMNS FROM cordel LIKE 'imagem'");
    if (!rows || rows.length === 0) {
      await pool.query('ALTER TABLE cordel ADD COLUMN imagem TEXT');
      console.log('✅ Coluna imagem adicionada à tabela cordel.');
    }
  } catch (err) {
    console.error('⚠️ Falha ao garantir esquema da tabela cordel:', err);
  }
}

testarConexao();
garantirEsquemaCordel();