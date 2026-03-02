// src/services/scheduler.service.ts
// Agendamento de lembretes com node-cron

import cron from 'node-cron';
import * as repo from '../database/repository';
import * as fs from 'fs';
import * as path from 'path';

export class SchedulerService {
  private sendMessageCallback?: (phone: string, message: string) => Promise<void>;
  private sentToday: Map<string, string>;
  private sentTodayFile: string;

  constructor() { 
    this.sentTodayFile = path.join(__dirname, '../../data/sent_reminders.json');
    this.sentToday = this.loadSentToday();

    this.resetDailyControl();
    this.cleanOldRecords();
  }

  private loadSentToday(): Map<string, string> {
    try {
      if (fs.existsSync(this.sentTodayFile)) {
        const data = fs.readFileSync(this.sentTodayFile, 'utf-8');
        return new Map(Object.entries(JSON.parse(data)));
      }
    } catch (error) {
      console.error('Erro ao carregar lembretes enviados:', error);
    }
    return new Map();
  }

  private saveSentToday(): void {
    try {
      const dir = path.dirname(this.sentTodayFile);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(this.sentTodayFile, JSON.stringify(Object.fromEntries(this.sentToday), null, 2));
    } catch (error) {
      console.error('Erro ao salvar lembretes enviados:', error);
    }
  }

  private cleanOldRecords(): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const limit = new Date(today);
    limit.setDate(limit.getDate() - 2);

    for (const [key, dateStr] of this.sentToday.entries()) {
      if (new Date(dateStr) < limit) {
        this.sentToday.delete(key);
      }
    }

    this.saveSentToday();
  }

  private resetDailyControl() {
    cron.schedule('0 0 * * *', () => {
      console.log('🔄 Limpando controle diário de lembretes');
      this.cleanOldRecords();
    });
  }

  setSendMessageCallback(callback: (phone: string, message: string) => Promise<void>) {
    this.sendMessageCallback = callback;
  }

  start() {
    console.log('📅 Scheduler iniciado (verificação a cada minuto)');
    cron.schedule('* * * * *', () => this.checkAndSendReminders());
  }

  private async checkAndSendReminders() {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes()
      .toString()
      .padStart(2, '0')}`;

    const today = now.toISOString().split('T')[0];
    const reminders = repo.getAllActiveReminders().filter(r => r.time === currentTime);

    if (reminders.length === 0) return;

    console.log(`[${currentTime}] ⏰ Encontrados ${reminders.length} lembrete(s) para enviar`);

    // 🔥 Agrupar por JID completo (não limpar)
    const grouped = new Map<string, any[]>();
    for (const r of reminders) {
      const jid = r.phone; // 🔥 Usar o JID completo
      if (!grouped.has(jid)) grouped.set(jid, []);
      grouped.get(jid)!.push(r);
    }

    for (const [jid, list] of grouped.entries()) {
      const key = `${jid}-${currentTime}`;
      
      // Verificar se já enviou hoje
      if (this.sentToday.get(key) === today) {
        console.log(`⏭️  Pulando ${jid} - já enviado hoje às ${currentTime}`);
        continue;
      }

      const subjects = list.map(r => r.subject_name).filter(Boolean);

      let message = `📚 *Hora de estudar!*\n\n`;
      if (subjects.length === 1) {
        message += `📖 Matéria: *${subjects[0]}*\n\n`;
      } else if (subjects.length > 1) {
        message += `📖 Matérias:\n${subjects.map(s => `   • ${s}`).join('\n')}\n\n`;
      }

      message += `💪 Foco e dedicação! Você consegue!`;

      if (!this.sendMessageCallback) {
        console.warn('⚠️  Callback de envio não configurado');
        return;
      }

      // 🔥 Enviar para o JID completo (sem modificar)
      console.log(`📤 Enviando lembrete para ${jid}`);

      try {
        await this.sendMessageCallback(jid, message);
        
        // Marcar como enviado HOJE
        this.sentToday.set(key, today);
        this.saveSentToday();
        
        console.log(`✅ Lembrete enviado com sucesso para ${jid}`);
      } catch (error) {
        console.error(`❌ Erro ao enviar lembrete para ${jid}:`, error);
      }
    }
  }

  async testReminder(phone: string) {
    if (!this.sendMessageCallback) return;
    // 🔥 Usar o JID como está
    await this.sendMessageCallback(phone, '📚 *Lembrete de teste!* 💪');
  }

  async forceReminder(phone: string, time: string) {
    // 🔥 Usar o JID como está
    const reminders = repo.getReminders(phone).filter(r => r.time === time);
    if (reminders.length === 0) return;

    const subjects = reminders.map(r => r.subject_name).filter(Boolean);
    let message = `📚 *[TESTE] Hora de estudar!*\n\n`;

    subjects.forEach(s => (message += `   • ${s}\n`));
    message += `\n💪 Foco e dedicação!`;

    if (this.sendMessageCallback) {
      await this.sendMessageCallback(phone, message);
    }
  }
}