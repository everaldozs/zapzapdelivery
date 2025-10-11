const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Configurações de criptografia
const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16;

/**
 * Descriptografa o arquivo .env.local.encrypted
 */
function decryptEnvFile() {
    try {
        const encryptedPath = path.join(process.cwd(), '.env.local.encrypted');
        const keyPath = path.join(process.cwd(), '.env.key');
        const outputPath = path.join(process.cwd(), '.env.local');
        
        // Verifica se os arquivos necessários existem
        if (!fs.existsSync(encryptedPath)) {
            console.error('❌ Arquivo .env.local.encrypted não encontrado!');
            return false;
        }
        
        if (!fs.existsSync(keyPath)) {
            console.error('❌ Arquivo .env.key não encontrado!');
            return false;
        }
        
        // Lê a chave e o conteúdo criptografado
        const key = Buffer.from(fs.readFileSync(keyPath, 'utf8'), 'hex');
        const encryptedData = fs.readFileSync(encryptedPath, 'utf8');
        
        // Separa IV dos dados criptografados
        const parts = encryptedData.split(':');
        if (parts.length !== 2) {
            console.error('❌ Formato do arquivo criptografado inválido!');
            return false;
        }
        
        const iv = Buffer.from(parts[0], 'hex');
        const encrypted = parts[1];
        
        // Cria o decipher
        const decipher = crypto.createDecipher(ALGORITHM, key);
        
        // Descriptografa o conteúdo
        let decrypted = decipher.update(encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        
        // Salva o arquivo descriptografado
        fs.writeFileSync(outputPath, decrypted);
        
        console.log('✅ Arquivo .env.local descriptografado com sucesso!');
        console.log(`📁 Arquivo salvo em: ${outputPath}`);
        
        return true;
        
    } catch (error) {
        console.error('❌ Erro ao descriptografar arquivo:', error.message);
        console.error('💡 Verifique se a chave está correta e o arquivo não foi corrompido');
        return false;
    }
}

/**
 * Função principal
 */
function main() {
    console.log('🔓 Script de Descriptografia do .env.local');
    console.log('=========================================\n');
    
    try {
        const success = decryptEnvFile();
        
        if (success) {
            console.log('\n📋 Arquivo .env.local restaurado!');
            console.log('⚠️  Lembre-se de manter o arquivo .env.local seguro');
            console.log('💡 Para criptografar novamente, use: node scripts/encrypt-env-auto.js');
        }
        
    } catch (error) {
        console.error('❌ Erro inesperado:', error.message);
        process.exit(1);
    }
}

// Executa o script se chamado diretamente
if (require.main === module) {
    main();
}

module.exports = { decryptEnvFile };