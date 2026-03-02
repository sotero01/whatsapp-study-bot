// src/services/message.handler.ts

import { parseMessage } from '../utils/parser';
import { StudyService } from './study.service';

export class MessageHandler {
  private studyService: StudyService;

  constructor() {
    this.studyService = new StudyService();
  }

  async handleMessage(phone: string, message: string): Promise<string> {
    try {
      const intent = parseMessage(message);

      console.log(
        `[${phone}] Intent: ${intent.type}`,
        intent.data ? `Data: ${JSON.stringify(intent.data)}` : ''
      );

      switch (intent.type) {
        // 🔥 Responder agradecimentos
        case 'thanks':
          console.log('🔍 [HANDLER] Chamando getThanksResponse...');
          return this.getThanksResponse();

        // 🔥 Responder saudações
        case 'greeting':
          console.log('🔍 [HANDLER] Chamando getGreetingResponse...');
          return this.getGreetingResponse();

        case 'add_subject':
          console.log('🔍 [HANDLER] Chamando addSubjects...');
          const addResult = await this.studyService.addSubjects(phone, intent.data.subjects);
          console.log('🔍 [HANDLER] Resposta addSubjects:', addResult);
          return addResult;

        case 'delete_subject':
          console.log('🔍 [HANDLER] Chamando deleteSubjects...');
          return this.studyService.deleteSubjects(phone, intent.data.subjects);

        case 'delete_all_subjects':
          console.log('🔍 [HANDLER] Chamando deleteAllSubjects...');
          return this.studyService.deleteAllSubjects(phone);

        case 'set_time':
          if (intent.data?.time) {
            console.log('🔍 [HANDLER] Chamando setStudyTime...');
            console.log('🔍 [HANDLER] Parâmetros:', {
              phone,
              time: intent.data.time,
              subjects: intent.data.subjects
            });
            
            const response = await this.studyService.setStudyTime(
              phone,
              intent.data.time,
              intent.data.subjects
            );
            
            console.log('🔍 [HANDLER] Resposta do setStudyTime:', response);
            console.log('🔍 [HANDLER] Tipo da resposta:', typeof response);
            console.log('🔍 [HANDLER] Length da resposta:', response?.length);
            
            return response;
          }
          return '❌ Não consegui identificar o horário. Tente: "Me lembre às 18h"';

        case 'list_reminders':
          console.log('🔍 [HANDLER] Chamando listReminders...');
          return this.studyService.listReminders(phone);

        case 'delete_reminder':
          if (intent.data?.time) {
            console.log('🔍 [HANDLER] Chamando deleteReminder...');
            return this.studyService.deleteReminder(phone, intent.data.time);
          }
          return '❌ Não consegui identificar o horário.';

        case 'delete_all_reminders':
          console.log('🔍 [HANDLER] Chamando deleteAllReminders...');
          return this.studyService.deleteAllReminders(phone);

        case 'add_weekly':
          if (intent.data?.day !== undefined && intent.data?.subjects) {
            console.log('🔍 [HANDLER] Chamando addWeeklySchedule...');
            return this.studyService.addWeeklySchedule(
              phone,
              intent.data.day,
              intent.data.subjects,
              intent.data.time
            );
          }
          return '❌ Não consegui identificar o dia.';

        case 'list_weekly':
          console.log('🔍 [HANDLER] Chamando listWeeklySchedule...');
          return this.studyService.listWeeklySchedule(phone);

        case 'delete_weekly':
          if (intent.data.all) {
            console.log('🔍 [HANDLER] Chamando deleteAllWeeklySchedule...');
            return this.studyService.deleteAllWeeklySchedule(phone);
          } else if (intent.data.day !== undefined) {
            console.log('🔍 [HANDLER] Chamando deleteWeeklyDay...');
            return this.studyService.deleteWeeklyDay(phone, intent.data.day);
          }
          return this.getUnknownMessage();

        case 'add_grade':
          if (intent.data?.subject && intent.data?.grade !== undefined) {
            console.log('🔍 [HANDLER] Chamando addGrade...');
            return this.studyService.addGrade(
              phone,
              intent.data.subject,
              intent.data.grade
            );
          }
          return '❌ Não consegui identificar a nota.';

        case 'set_goal':
          if (intent.data?.subject && intent.data?.target !== undefined) {
            console.log('🔍 [HANDLER] Chamando setGoal...');
            return this.studyService.setGoal(
              phone,
              intent.data.subject,
              intent.data.target
            );
          }
          return '❌ Não consegui identificar a meta.';

        case 'get_history':
          if (intent.data?.subject) {
            console.log('🔍 [HANDLER] Chamando getHistory...');
            return this.studyService.getHistory(phone, intent.data.subject);
          }
          return '❌ Não consegui identificar a matéria.';

        case 'get_evolution':
          console.log('🔍 [HANDLER] Chamando getEvolution...');
          return this.studyService.getEvolution(phone);

        case 'get_report':
          console.log('🔍 [HANDLER] Chamando getReport...');
          return this.studyService.getReport(phone);

        case 'list_subjects':
          console.log('🔍 [HANDLER] Chamando listSubjects...');
          return this.studyService.listSubjects(phone);

        case 'get_schedule':
          console.log('🔍 [HANDLER] Chamando getSchedule...');
          return this.studyService.getSchedule(phone);

        case 'help':
          console.log('🔍 [HANDLER] Chamando getHelpMessage...');
          return this.studyService.getHelpMessage();

        default:
          console.log('🔍 [HANDLER] Intent desconhecido, retornando mensagem padrão');
          return this.getUnknownMessage();
      }
    } catch (error) {
      console.error('❌ [HANDLER] Erro ao processar mensagem:', error);
      return '❌ Ocorreu um erro. Tente novamente.';
    }
  }

  // 🔥 Respostas a agradecimentos
  private getThanksResponse(): string {
    const responses = [
      '😊 De nada! Estou aqui para ajudar!',
      '💙 Por nada! Bons estudos!',
      '✨ Sempre às ordens! Continue focado!',
      '🙏 Imagina! Sucesso nos estudos!',
      '😄 Disponha! Vamos conquistar essas aprovações!'
    ];
    
    const response = responses[Math.floor(Math.random() * responses.length)];
    console.log('🔍 [HANDLER] Resposta de agradecimento:', response);
    return response;
  }

  // 🔥 Respostas a saudações //
  private getGreetingResponse(): string {
    const hour = new Date().getHours();
    let greeting = '👋 Olá!';
    
    if (hour >= 6 && hour < 12) {
      greeting = '🌅 Bom dia!';
    } else if (hour >= 12 && hour < 18) {
      greeting = '☀️ Boa tarde!';
    } else {
      greeting = '🌙 Boa noite!';
    }
    
    const response = `${greeting} Sou seu assistente de estudos! 📚

Como posso ajudar hoje?

💡 *Exemplos do que posso fazer:*
- "Quero estudar Direito Penal"
- "Me lembre às 18h"
- "Tirei 7.5 em Constitucional"

Digite *ajuda* para ver todos os comandos.`;

    console.log('🔍 [HANDLER] Resposta de saudação:', response);
    return response;
  }

  private getUnknownMessage(): string {
    return `🤔 Não entendi. Exemplos:

📚 "Quero estudar Penal"
⏰ "Me lembre às 18h Constitucional"
📝 "Tirei 7.5 em Penal"
📊 "Meu desempenho"

Digite *ajuda* para ver tudo.`;
  }
}