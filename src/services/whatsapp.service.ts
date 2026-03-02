// src/services/whatsapp.service.ts
// Conexão com WhatsApp usando Baileys

import makeWASocket, { 
  DisconnectReason, 
  useMultiFileAuthState,
  WAMessage,
  proto
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import path from 'path';
const qrcode = require('qrcode-terminal');
import { MessageHandler } from './message.handler';

export class WhatsAppService {
  private sock: any;
  private messageHandler: MessageHandler;
  private onReadyCallback?: () => void;

  constructor() {
    this.messageHandler = new MessageHandler();
  }

  // Registrar callback quando estiver conectado
  onReady(callback: () => void) {
    this.onReadyCallback = callback;
  }

  // Conectar ao WhatsApp
  async connect() {
    const authPath = path.join(__dirname, '../../auth_info');
    const { state, saveCreds } = await useMultiFileAuthState(authPath);

    this.sock = makeWASocket({
      auth: state,
      printQRInTerminal: false, // Desabilitar QR automático (deprecated)
    });

    // Evento: atualização de credenciais
    this.sock.ev.on('creds.update', saveCreds);

    // Evento: atualização de conexão
    this.sock.ev.on('connection.update', async (update: any) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        console.log('\n📱 QR CODE - ESCANEIE COM SEU WHATSAPP:\n');
        qrcode.generate(qr, { small: true });
        console.log('\n✅ QR Code gerado! Escaneie agora.\n');
      }

      if (connection === 'close') {
        const shouldReconnect = (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
        
        console.log('❌ Conexão fechada. Reconectando:', shouldReconnect);
        
        if (shouldReconnect) {
          await this.connect();
        }
      } else if (connection === 'open') {
        console.log('✅ Conectado ao WhatsApp com sucesso!');
        
        if (this.onReadyCallback) {
          this.onReadyCallback();
        }
      }
    });

    // Evento: mensagens recebidas
    this.sock.ev.on('messages.upsert', async ({ messages }: { messages: WAMessage[] }) => {
      for (const msg of messages) {
        await this.handleIncomingMessage(msg);
      }
    });
  }

  // Processar mensagem recebida
  private async handleIncomingMessage(msg: WAMessage) {
    try {
      // Ignorar mensagens antigas, de status, ou sem conteúdo
      if (!msg.message || msg.key.fromMe) return;

      // IMPORTANTE: Ignorar mensagens de status/broadcast
      const from = msg.key.remoteJid!;
      if (from === 'status@broadcast') {
        console.log('📢 Status ignorado (não é mensagem direta)');
        return;
      }

      // Ignorar mensagens de grupos (opcional - descomente se quiser)
      if (from.endsWith('@g.us')) {
        console.log('👥 Mensagem de grupo ignorada');
        return;
      }

      // Extrair texto da mensagem
      const text = 
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        '';

      if (!text) return;
      
      console.log(`📩 Mensagem de ${from}: ${text}`);

      // Processar mensagem
      const response = await this.messageHandler.handleMessage(from, text);

      // Enviar resposta
      await this.sendMessage(from, response);

    } catch (error) {
      console.error('Erro ao processar mensagem:', error);
    }
  }

  // Enviar mensagem
  async sendMessage(to: string, text: string) {
    try {
      await this.sock.sendMessage(to, { text });
      console.log(`📤 Mensagem enviada para ${to}`);
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
    }
  }

  // Obter socket (para usar no scheduler)
  getSocket() {
    return this.sock;
  }
}