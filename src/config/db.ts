import oracledb from 'oracledb';
import dotenv from 'dotenv';

dotenv.config();

// Habilita o modo "Thin" do Oracle (funciona sem Instant Client na maioria dos casos)
// Se você tiver problemas, pode precisar configurar o Instant Client.
try {
  oracledb.initOracleClient({ libDir: process.env.ORACLE_LIB_DIR });
} catch (err) {
  // Ignora se já estiver inicializado ou se estiver usando modo Thin puro
  // console.log('Oracle client init skipped or failed (using thin mode default)');
}

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.autoCommit = true; // Cuidado em produção, mas útil para testes

export async function getConnection() {
  try {
    console.log(`Tentando conectar ao Oracle em: ${process.env.DB_CONNECT_STRING} com usuário ${process.env.DB_USER}`);
    const connection = await oracledb.getConnection({
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectString: process.env.DB_CONNECT_STRING,
    });
    console.log('Conexão com Oracle estabelecida com sucesso!');
    return connection;
  } catch (err) {
    console.error('Erro fatal ao conectar no Oracle:', err);
    throw err;
  }
}
