// src/index.ts
// Ponto de entrada da aplicação

import { initDatabase } from './config/database';
import { WhatsAppService } from './services/whatsapp.service';
import { SchedulerService } from './services/scheduler.service';

// Banner de inicialização
console.log(`
╔═══════════════════════════════════════════════╗
║                                               ║
║   📚 BOT DE WHATSAPP PARA ESTUDOS 📚          ║
║                                               ║
║   Sistema de Organização de Estudos          ║
║   + Lembretes Automáticos                    ║
║                                               ║
╚═══════════════════════════════════════════════╝
`);

async function main() {
  try {
    // 1. Inicializar banco de dados
    console.log('🔧 Inicializando banco de dados...');
    initDatabase();

    // 2. Inicializar serviços
    const whatsappService = new WhatsAppService();
    const schedulerService = new SchedulerService();

    // 3. Configurar callback de envio de mensagens no scheduler
    schedulerService.setSendMessageCallback(async (phone, message) => {
      await whatsappService.sendMessage(phone, message);
    });

    // 4. Conectar ao WhatsApp
    console.log('📱 Conectando ao WhatsApp...');
    console.log('⏳ Aguardando QR Code...\n');
    
    await whatsappService.connect();

    // 5. Quando conectado, iniciar o scheduler
    whatsappService.onReady(() => {
      console.log('\n📅 Iniciando sistema de lembretes...');
      schedulerService.start();
      console.log('\n✨ Bot pronto para uso! Envie mensagens no WhatsApp.\n');
    });

  } catch (error) {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
  }
}

// Tratamento de erros não capturados
process.on('unhandledRejection', (error) => {
  console.error('❌ Erro não tratado:', error);
});

process.on('SIGINT', () => {
  console.log('\n\n👋 Encerrando bot...');
  process.exit(0);
});

// Iniciar aplicação
main();