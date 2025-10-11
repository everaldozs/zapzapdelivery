const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Configurações de criptografia
const ALGORITHM = 'aes-256-cbc';
const KEY_LENGTH = 32;
const IV_LENGTH = 16;

/**
 * Gera uma chave aleatória para criptografia
 */
function generateKey() {
    return crypto.randomBytes(KEY_LENGTH);
}

/**
 * Criptografa o conteúdo do arquivo .env.local
 */
function encryptEnvFile() {
    try {
        const envPath = path.join(process.cwd(), '.env.local');
        const encryptedPath = path.join(process.cwd(), '.env.local.encrypted');
        const keyPath = path.join(process.cwd(), '.env.key');
        
        // Verifica se o arquivo .env.local existe
        if (!fs.existsSync(envPath)) {
            console.error('❌ Arquivo .env.local não encontrado!');
            return false;
        }
        
        // Lê o conteúdo do arquivo
        const content = fs.readFileSync(envPath, 'utf8');
        
        // Gera chave e IV aleatórios
        const key = generateKey();
        const iv = crypto.randomBytes(IV_LENGTH);
        
        // Cria o cipher
        const cipher = crypto.createCipher(ALGORITHM, key);
        
        // Criptografa o conteúdo
        let encrypted = cipher.update(content, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        
        // Combina IV + dados criptografados
        const result = iv.toString('hex') + ':' + encrypted;
        
        // Salva o arquivo criptografado
        fs.writeFileSync(encryptedPath, result);
        
        // Salva a chave em arquivo separado
        fs.writeFileSync(keyPath, key.toString('hex'));
        
        console.log('✅ Arquivo .env.local criptografado com sucesso!');
        console.log(`📁 Arquivo criptografado: ${encryptedPath}`);
        console.log(`🔑 Chave salva em: ${keyPath}`);
        console.log('⚠️  IMPORTANTE: Mantenha o arquivo .env.key em local seguro!');
        
        return true;
        
    } catch (error) {
        console.error('❌ Erro ao criptografar arquivo:', error.message);
        return false;
    }
}

/**
 * Função principal
 */
function main() {
    console.log('🔒 Script de Criptografia Automática do .env.local');
    console.log('===============================================\n');
    
    try {
        const success = encryptEnvFile();
        
        if (success) {
            console.log('\n📋 Arquivos gerados:');
            console.log('• .env.local.encrypted - Arquivo com as chaves criptografadas');
            console.log('• .env.key - Chave de descriptografia (MANTER SEGURO!)');
            console.log('\n📋 Próximos passos:');
            console.log('1. Mova o arquivo .env.local original para um local seguro');
            console.log('2. Use o script decrypt-env.js para descriptografar quando necessário');
            console.log('3. Nunca compartilhe o arquivo .env.key');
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

module.exports = { encryptEnvFile, generateKey };