// Helper script to create test user via local API without PowerShell quoting issues
const url = 'http://localhost:3001/api/usuarios';
const body = {
  nome: 'User Teste',
  sobrenome: 'Cliente',
  email: 'userteste@smashburguer.com',
  whatsapp: '(11) 90000-0001',
  senha: '123456',
  codigo_tipo_usuario: '8f9eddb2-e0f8-4601-91cb-a9a25819c361',
  codigo_estabelecimento: '10b32740-f44c-48b7-8885-6d68226a5ea0',
  status: 'ativo'
};

async function main() {
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });
    const text = await resp.text();
    console.log('HTTP', resp.status);
    console.log(text);
  } catch (e) {
    console.error('ERR', e && e.message || e);
  }
}

main();