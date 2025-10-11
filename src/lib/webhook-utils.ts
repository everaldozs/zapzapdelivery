import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface WebhookData {
  status: string;
  numero_pedido: string;
  cnpj_empresa: string;
  instance: string;
  serverurl: string;
  apikey: string;
}

/**
 * Envia webhook para alteração de status do pedido
 * @param codigoPedido - Código do pedido que teve status alterado
 * @param codigoEstabelecimento - Código do estabelecimento do pedido
 * @returns Promise<boolean> - true se enviado com sucesso, false caso contrário
 */
export async function enviarWebhookStatusPedido(
  codigoPedido: string, 
  codigoEstabelecimento: string
): Promise<boolean> {
  try {
    console.log(`🔔 Iniciando envio de webhook para pedido ${codigoPedido}`);

    // Buscar dados do pedido e estabelecimento
    const { data: pedidoData, error: errorPedido } = await supabase
      .from('pedidos')
      .select(`
        numero_do_pedido,
        status,
        codigo_do_estabelecimento,
        estabelecimentos:codigo_do_estabelecimento (
          cnpj,
          instance,
          serverurl,
          apikey
        )
      `)
      .eq('codigo', codigoPedido)
      .single();

    if (errorPedido || !pedidoData) {
      console.error('❌ Erro ao buscar dados do pedido para webhook:', errorPedido);
      return false;
    }

    const estabelecimento = pedidoData.estabelecimentos as any;
    
    // Verificar se os dados obrigatórios estão presentes
    if (!estabelecimento?.cnpj || !estabelecimento?.instance || 
        !estabelecimento?.serverurl || !estabelecimento?.apikey) {
      console.error('❌ Dados do estabelecimento incompletos para webhook:', {
        cnpj: estabelecimento?.cnpj,
        instance: estabelecimento?.instance,
        serverurl: estabelecimento?.serverurl,
        apikey: estabelecimento?.apikey ? '[PRESENTE]' : '[AUSENTE]'
      });
      return false;
    }

    // Preparar dados do webhook
    const webhookData: WebhookData = {
      status: pedidoData.status,
      numero_pedido: pedidoData.numero_do_pedido,
      cnpj_empresa: estabelecimento.cnpj,
      instance: estabelecimento.instance,
      serverurl: estabelecimento.serverurl,
      apikey: estabelecimento.apikey
    };

    console.log('📤 Enviando webhook com dados:', {
      ...webhookData,
      apikey: '[OCULTO]' // Não logar a API key por segurança
    });

    // Enviar webhook
    const webhookUrl = 'https://webhookn8n.essolution.com.br/webhook/Altera_status_do_pedido';
    
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(webhookData),
      // Timeout de 10 segundos
      signal: AbortSignal.timeout(10000)
    });

    if (response.ok) {
      console.log('✅ Webhook enviado com sucesso:', response.status);
      return true;
    } else {
      console.error('❌ Erro no envio do webhook:', {
        status: response.status,
        statusText: response.statusText
      });
      
      // Tentar ler a resposta de erro
      try {
        const errorText = await response.text();
        console.error('❌ Resposta de erro do webhook:', errorText);
      } catch (e) {
        console.error('❌ Não foi possível ler resposta de erro do webhook');
      }
      
      return false;
    }

  } catch (error) {
    console.error('💥 Erro inesperado ao enviar webhook:', error);
    
    // Se for erro de timeout
    if (error instanceof Error && error.name === 'TimeoutError') {
      console.error('⏰ Timeout no envio do webhook');
    }
    
    return false;
  }
}

/**
 * Verifica se deve enviar webhook baseado no status
 * @param novoStatus - Status que está sendo definido
 * @param statusAnterior - Status anterior (opcional)
 * @returns boolean - true se deve enviar webhook
 */
export function deveEnviarWebhook(novoStatus: string, statusAnterior?: string): boolean {
  // Sempre enviar webhook quando status for alterado para "pedido_confirmado"
  if (novoStatus === 'pedido_confirmado') {
    return true;
  }
  
  // Enviar webhook para qualquer mudança de status (exceto se for o mesmo status)
  if (statusAnterior && statusAnterior !== novoStatus) {
    return true;
  }
  
  // Se não há status anterior, enviar webhook (primeira definição de status)
  if (!statusAnterior) {
    return true;
  }
  
  return false;
}