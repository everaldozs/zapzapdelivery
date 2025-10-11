const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

// Configurações de criptografia
const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32;
const IV_LENGTH = 16;
const TAG_LENGTH = 16;

/**
 * Deriva uma chave a partir de uma senha usando PBKDF2
 */
function deriveKey(password, salt) {
    return crypto.pbkdf2Sync(password, salt, 100000, KEY_LENGTH, 'sha256');
}

/**
 * Criptografa o conteúdo do arquivo .env.local
 */
function encryptEnvFile(password) {
    try {
        const envPath = path.join(process.cwd(), '.env.local');
        const encryptedPath = path.join(process.cwd(), '.env.local.encrypted');
        
        // Verifica se o arquivo .env.local existe
        if (!fs.existsSync(envPath)) {
            console.error('❌ Arquivo .env.local não encontrado!');
            return false;
        }
        
        // Lê o conteúdo do arquivo
        const content = fs.readFileSync(envPath, 'utf8');
        
        // Gera salt e IV aleatórios
        const salt = crypto.randomBytes(32);
        const iv = crypto.randomBytes(IV_LENGTH);
        
        // Deriva a chave da senha
        const key = deriveKey(password, salt);
        
        // Cria o cipher
        const cipher = crypto.createCipher(ALGORITHM, key);
        cipher.setAAD(Buffer.from('zapdelivery-env'));
        
        // Criptografa o conteúdo
        let encrypted = cipher.update(content, 'utf8');
        encrypted = Buffer.concat([encrypted, cipher.final()]);
        
        // Obtém a tag de autenticação
        const tag = cipher.getAuthTag();
        
        // Combina salt + iv + tag + dados criptografados
        const result = Buffer.concat([salt, iv, tag, encrypted]);
        
        // Salva o arquivo criptografado
        fs.writeFileSync(encryptedPath, result.toString('base64'));
        
        console.log('✅ Arquivo .env.local criptografado com sucesso!');
        console.log(`📁 Arquivo salvo em: ${encryptedPath}`);
        console.log('⚠️  IMPORTANTE: Guarde sua senha em local seguro!');
        
        return true;
        
    } catch (error) {
        console.error('❌ Erro ao criptografar arquivo:', error.message);
        return false;
    }
}

/**
 * Interface para solicitar senha do usuário
 */
function promptPassword() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    
    return new Promise((resolve) => {
        rl.question('🔐 Digite uma senha para criptografar o arquivo .env.local: ', (password) => {
            rl.close();
            resolve(password);
        });
    });
}

/**
 * Função principal
 */
async function main() {
    console.log('🔒 Script de Criptografia do .env.local');
    console.log('=====================================\n');
    
    try {
        const password = await promptPassword();
        
        if (!password || password.length < 8) {
            console.error('❌ A senha deve ter pelo menos 8 caracteres!');
            process.exit(1);
        }
        
        const success = encryptEnvFile(password);
        
        if (success) {
            console.log('\n📋 Próximos passos:');
            console.log('1. Mova o arquivo .env.local para um local seguro');
            console.log('2. Use o script decrypt-env.js para descriptografar quando necessário');
            console.log('3. Nunca compartilhe a senha de criptografia');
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

module.exports = { encryptEnvFile, deriveKey };