// src/services/study.service.ts
// Lógica de negócio para estudos

import * as repo from '../database/repository';
import { Goal } from '../database/models';
import { generatePerformanceReport, getMotivationalMessage } from '../utils/analytics';
import { extractMessageContent } from '@whiskeysockets/baileys';

export class StudyService {
  
  // Adicionar matérias 
  addSubjects(phone: string, subjects: string[]): string {
    // Garantir que o usuário existe 
    repo.createOrUpdateUser({ phone });

    // Adicionar cada matéria 
    subjects.forEach(subject => {
      repo.addSubject({ phone, name: subject });
    });

    const subjectList = subjects.map(s => `• ${s}`).join('\n');
    
    return `✅ Matérias cadastradas:\n${subjectList}\n\nAgora você pode:\n• Definir seu horário de estudo\n• Registrar notas de simulados`;
  }

  // Definir horário de estudo (agora com suporte a múltiplos horários e múltiplas matérias)
  setStudyTime(phone: string, time: string, subjects?: string[]): string {
    repo.createOrUpdateUser({ phone });
    
    if (subjects && subjects.length > 0) {
      // Criar um lembrete para cada matéria no mesmo horário 
      subjects.forEach(subject => {
        repo.addReminder({
          phone,
          time,
          subject_name: subject,
        });
      });

      let response = `⏰ Lembrete criado para *${time}*\n`;
      response += `📚 Matérias:\n`;
      subjects.forEach(s => response += `   • ${s}\n`);
      response += `\n💡 Todo dia neste horário eu vou te lembrar de estudar essas matérias!`;

      return response;
    } else {
      // Lembrete genérico sem matéria específica 
      repo.addReminder({
        phone,
        time,
      });

      let response = `⏰ Lembrete criado para *${time}*\n`;
      response += `\n💡 Todo dia neste horário eu vou te lembrar de estudar!`;

      // Mostrar quantos lembretes o usuário tem 
      const allReminders = repo.getReminders(phone);
      if (allReminders.length > 1) {
        response += `\n\n📋 Você tem ${allReminders.length} lembretes configurados.`;
        response += `\nDigite "meus lembretes" para ver todos.`;
      }

      return response;
    }
  }

  // Adicionar nota de simulado 
  addGrade(phone: string, subject: string, grade: number): string {
    repo.createOrUpdateUser({ phone });
    repo.addGrade({ phone, subject_name: subject, grade });

    // Buscar todas as notas dessa matéria 
    const grades = repo.getGradesBySubject(phone, subject);
    const average = grades.reduce((sum, g) => sum + g.grade, 0) / grades.length;

    let response = `✅ Nota registrada:\n• ${subject}: *${grade.toFixed(1)}*\n\n`;
    
    if (grades.length > 1) {
      response += `📊 Média em ${subject}: *${average.toFixed(1)}*\n`;
    }

    // Verificar se há meta para essa matéria 
    const goal = repo.getGoal(phone, subject);
    if (goal) {
      response += `🎯 Meta: ${goal.target_grade}\n`;
      
      if (average >= goal.target_grade) {
        response += `\n🎉 *META ATINGIDA!* Parabéns! 🏆`;
      } else {
        const diff = goal.target_grade - average;
        response += `\n💪 Faltam ${diff.toFixed(1)} pontos para atingir a meta!`;
      }
      response += '\n';
    }

    // Feedback simples 
    if (grade >= 8) {
      response += '\n🎉 Ótima nota! Continue assim!';
    } else if (grade >= 7) {
      response += '\n💪 Boa nota! Você está no caminho certo!';
    } else if (grade >= 5) {
      response += '\n📚 Precisa melhorar um pouco. Foque mais nessa matéria!';
    } else {
      response += '\n🎯 Essa matéria precisa de mais atenção. Vamos revisar!';
    }

    return response;
  }

  // Gerar relatório de desempenho
  getReport(phone: string): string {
    const performance = repo.getPerformanceAnalysis(phone);
    return generatePerformanceReport(performance);
  }

  // Listar matérias cadastradas 
  listSubjects(phone: string): string {
    const subjects = repo.getSubjects(phone);

    if (subjects.length === 0) {
      return '📚 Você ainda não cadastrou matérias.\n\nDica: Me envie algo como "Quero estudar Direito Penal e Constitucional"';
    }

    let response = '📚 *Suas matérias:*\n\n';
    subjects.forEach(s => {
      response += `• ${s.name}\n`;
    });

    response += `\n💡 *Dicas:*\n`;
    response += `• Excluir uma: "Excluir [nome]"\n`;
    response += `• Excluir todas: "Excluir tudo"`;

    return response;
  }

  // Excluir matérias
  deleteSubjects(phone: string, subjects: string[]): string {
    const userSubjects = repo.getSubjects(phone);
    
    if (userSubjects.length === 0) {
      return '❌ Você não tem matérias cadastradas para excluir.';
    }

    const deleted: string[] = [];
    const notFound: string[] = [];

    subjects.forEach(subjectToDelete => {
      // Buscar matéria case-insensitive
      const found = userSubjects.find(s => 
        s.name.toLowerCase() === subjectToDelete.toLowerCase()
      );

      if (found) {
        repo.deleteSubject(phone, found.name);
        deleted.push(found.name);
      } else {
        notFound.push(subjectToDelete);
      }
    });

    let response = '';

    if (deleted.length > 0) {
      response += `✅ *Matérias excluídas:*\n`;
      deleted.forEach(s => response += `• ${s}\n`);
    }

    if (notFound.length > 0) {
      response += `\n❌ *Não encontradas:*\n`;
      notFound.forEach(s => response += `• ${s}\n`);
      response += `\nDigite "Minhas matérias" para ver a lista completa.`;
    }

    return response.trim();
  }

  // Excluir TODAS as matérias
  deleteAllSubjects(phone: string): string {
    const subjects = repo.getSubjects(phone);
    
    if (subjects.length === 0) {
      return '❌ Você não tem matérias cadastradas para excluir.';
    }

    const count = repo.deleteAllSubjects(phone);

    return `🗑️ *Todas as matérias foram excluídas!*

📊 Total excluído: ${count} matéria${count > 1 ? 's' : ''}

💡 Para adicionar novas matérias, diga:
"Quero estudar [nome das matérias]"`;
  }

  // Obter cronograma completo
  getSchedule(phone: string): string {
    const user = repo.getUser(phone);
    const subjects = repo.getSubjects(phone);
    const grades = repo.getGrades(phone);
    const performance = repo.getPerformanceAnalysis(phone);

    let response = '📋 *SEU CRONOGRAMA DE ESTUDOS*\n\n';

    // Horário
    if (user?.study_time) {
      response += `⏰ *Horário de Estudo:* ${user.study_time}\n`;
      response += `   (Você recebe lembretes diariamente)\n\n`;
    } else {
      response += `⏰ *Horário:* Não definido\n`;
      response += `   💡 Configure: "Meu horário é às 18h"\n\n`;
    }

    // Matérias
    if (subjects.length > 0) {
      response += `📚 *Matérias Cadastradas:* ${subjects.length}\n`;
      subjects.forEach(s => {
        // Contar quantas notas tem nessa matéria
        const subjectGrades = grades.filter(g => 
          g.subject_name.toLowerCase() === s.name.toLowerCase()
        );
        const gradeCount = subjectGrades.length;
        const avg = gradeCount > 0 
          ? (subjectGrades.reduce((sum, g) => sum + g.grade, 0) / gradeCount).toFixed(1)
          : '-';
        
        response += `   • ${s.name}`;
        if (gradeCount > 0) {
          response += ` (média: ${avg})`;
        }
        response += '\n';
      });
      response += '\n';
    } else {
      response += `📚 *Matérias:* Nenhuma cadastrada\n`;
      response += `   💡 Adicione: "Quero estudar Penal"\n\n`;
    }

    // Estatísticas
    response += `📊 *Estatísticas:*\n`;
    response += `   • Total de notas: ${grades.length}\n`;
    
    if (performance.length > 0) {
      const avgGeral = performance.reduce((sum, p) => sum + p.averageGrade, 0) / performance.length;
      response += `   • Média geral: ${avgGeral.toFixed(1)}\n`;
      
      const weak = performance.filter(p => p.isWeak).length;
      const strong = performance.length - weak;
      response += `   • Matérias fortes: ${strong}\n`;
      response += `   • Matérias fracas: ${weak}\n`;
    }

    response += `\n💡 *Comandos úteis:*\n`;
    response += `   • "Tirei [nota] em [matéria]"\n`;
    response += `   • "Como estou indo?"\n`;
    response += `   • "Excluir [matéria]"`;

    return response;
  }

  // Listar todos os lembretes
  listReminders(phone: string): string {
    const reminders = repo.getReminders(phone);

    if (reminders.length === 0) {
      return '⏰ Você não tem lembretes configurados.\n\nDica: "Me lembre às 18h de estudar Penal"';
    }

    let response = '⏰ *Seus Lembretes:*\n\n';
    
    reminders.forEach((r, index) => {
      response += `${index + 1}. *${r.time}*`;
      if (r.subject_name) {
        response += ` - ${r.subject_name}`;
      }
      response += '\n';
    });

    response += `\n💡 *Dicas:*\n`;
    response += `• Adicionar: "Me lembre às 20h"\n`;
    response += `• Remover: "Remover lembrete 18h"`;

    return response;
  }

  // Remover lembrete específico
  deleteReminder(phone: string, time: string): string {
    const reminders = repo.getReminders(phone);
    const found = reminders.find(r => r.time === time);

    if (!found) {
      return `❌ Nenhum lembrete encontrado às ${time}.\n\nDigite "meus lembretes" para ver todos.`;
    }

    repo.deleteReminder(phone, time);
    
    let response = `✅ Lembrete removido: *${time}*`;
    if (found.subject_name) {
      response += ` (${found.subject_name})`;
    }

    const remaining = reminders.length - 1;
    if (remaining > 0) {
      response += `\n\n📋 Você ainda tem ${remaining} lembrete${remaining > 1 ? 's' : ''}.`;
    }

    return response;
  }

  // Remover TODOS os lembretes
  deleteAllReminders(phone: string): string {
    const reminders = repo.getReminders(phone);
    
    if (reminders.length === 0) {
      return '❌ Você não tem lembretes para remover.';
    }

    const count = reminders.length;
    repo.deleteAllReminders(phone);

    return `🗑️ *Todos os lembretes foram removidos!*\n\n📊 Total removido: ${count} lembrete${count > 1 ? 's' : ''}`;
  }

  // ========== CRONOGRAMA SEMANAL ==========

  // Adicionar matérias em dia da semana
  addWeeklySchedule(phone: string, day: number, subjects: string[], time?: string): string {
    repo.createOrUpdateUser({ phone });

    // Adicionar cada matéria no dia
    subjects.forEach(subject => {
      repo.addWeeklySchedule({
        phone,
        day_of_week: day,
        subject_name: subject,
        time
      });
    });

    const dayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const dayName = dayNames[day];

    let response = `📅 *${dayName}* - Matérias adicionadas:\n`;
    subjects.forEach(s => response += `   • ${s}\n`);
    
    if (time) {
      response += `\n⏰ Horário: ${time}`;
    }

    response += `\n\n💡 Digite "minha semana" para ver o cronograma completo.`;

    return response;
  }

  // Ver cronograma semanal
  listWeeklySchedule(phone: string): string {
    const schedule = repo.getWeeklySchedule(phone);

    if (schedule.length === 0) {
      return '📅 Você ainda não tem cronograma semanal.\n\nDica: "Segunda estudar Penal e Civil"';
    }

    const dayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    let response = '📅 *SEU CRONOGRAMA SEMANAL*\n\n';

    // Agrupar por dia
    const byDay: { [key: number]: any[] } = {};
    schedule.forEach(s => {
      if (!byDay[s.day_of_week]) byDay[s.day_of_week] = [];
      byDay[s.day_of_week].push(s);
    });

    // Mostrar cada dia
    for (let day = 0; day <= 6; day++) {
      if (byDay[day]) {
        response += `📌 *${dayNames[day]}*\n`;
        byDay[day].forEach(s => {
          response += `   • ${s.subject_name}`;
          if (s.time) response += ` (${s.time})`;
          response += '\n';
        });
        response += '\n';
      }
    }

    response += `💡 *Dica:* "Remover da semana segunda" para limpar um dia`;

    return response;
  }

  // Remover cronograma de um dia
  deleteWeeklyDay(phone: string, day: number): string {
    console.log(`[DEBUG] Tentando remover dia ${day} do usuário ${phone}`);
    
    const schedule = repo.getWeeklySchedule(phone, day);
    console.log(`[DEBUG] Encontrados ${schedule.length} registros para o dia ${day}`);
    
    if (schedule.length === 0) {
      const dayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
      return `❌ Você não tem nada cadastrado para ${dayNames[day]}.`;
    }

    const dayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const count = schedule.length;
    
    repo.deleteWeeklySchedule(phone, day);
    console.log(`[DEBUG] ${count} registro(s) removido(s) de ${dayNames[day]}`);

    return `✅ *${dayNames[day]}* limpa!\n\n📊 ${count} matéria${count > 1 ? 's' : ''} removida${count > 1 ? 's' : ''}.`;
  }

  // Remover TUDO do cronograma semanal
  deleteAllWeeklySchedule(phone: string): string {
    console.log(`[DEBUG] Tentando limpar toda a semana do usuário ${phone}`);
    
    const schedule = repo.getWeeklySchedule(phone);
    console.log(`[DEBUG] Encontrados ${schedule.length} registros no total`);
    
    if (schedule.length === 0) {
      return '❌ Você não tem cronograma semanal para limpar.';
    }

    const count = schedule.length;
    repo.deleteAllWeeklySchedule(phone);
    console.log(`[DEBUG] ${count} registro(s) removido(s) do cronograma semanal`);

    return `🗑️ *Cronograma semanal limpo!*\n\n📊 Total removido: ${count} registro${count > 1 ? 's' : ''}`;
  }

  // Mensagem de ajuda
  getHelpMessage(): string {
    return `🤖 *Assistente de Estudos - Menu*

📚 *Gerenciar Matérias:*
• Cadastrar: "Quero estudar Penal"
• Excluir: "Excluir Civil"
• Listar: "Minhas matérias"

📅 *CRONOGRAMA SEMANAL:* (NOVO!)
• Definir: "Segunda estudar Penal e Civil"
• "Terça: Matemática, Física"
• "Quarta estudar Administrativo às 18h"
• Ver: "Minha semana"
• Limpar: "Limpar semana"

⏰ *Lembretes:*
• Criar: "Me lembre às 18h"
• Ver: "Meus lembretes"
• Remover: "Remover lembrete 18h"

📝 *Notas:*
"Tirei 7.5 em Constitucional"

🎯 *Metas:*
"Minha meta em Penal é 9"

📈 *Análises:*
• Histórico: "Notas de Penal"
• Evolução: "Minha evolução"
• Desempenho: "Como estou indo?"

Fale naturalmente, eu entendo! 😊`;
  }

  // ========== NOVAS FUNCIONALIDADES ==========

  // Definir meta para uma matéria
  setGoal(phone: string, subject: string, target: number): string {
    repo.createOrUpdateUser({ phone });
    repo.setGoal({ phone, subject_name: subject, target_grade: target });

    // Buscar notas atuais
    const grades = repo.getGradesBySubject(phone, subject);
    
    let response = `🎯 *Meta definida para ${subject}:* ${target.toFixed(1)}\n\n`;

    if (grades.length > 0) {
      const average = grades.reduce((sum, g) => sum + g.grade, 0) / grades.length;
      response += `📊 Sua média atual: ${average.toFixed(1)}\n`;

      if (average >= target) {
        response += `\n🎉 *Você já atingiu a meta!* Continue assim! 🏆`;
      } else {
        const diff = target - average;
        response += `\n💪 Faltam ${diff.toFixed(1)} pontos para atingir a meta!`;
        response += `\n📚 Continue estudando e você vai conseguir!`;
      }
    } else {
      response += `💡 Ainda não há notas registradas em ${subject}.\n`;
      response += `Registre notas de simulados para acompanhar seu progresso!`;
    }

    return response;
  }

  // Ver histórico de notas de uma matéria
  getHistory(phone: string, subject: string): string {
    const grades = repo.getGradesBySubject(phone, subject);

    if (grades.length === 0) {
      return `📚 Você ainda não registrou notas em *${subject}*.\n\nDica: "Tirei 7.5 em ${subject}"`;
    }

    let response = `📈 *Histórico de ${subject}*\n\n`;
    
    // Listar todas as notas (mais recente primeiro)
    response += `📝 *Notas registradas:* ${grades.length}\n\n`;
    
    grades.forEach((g, index) => {
      const date = new Date(g.date!);
      const formattedDate = `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      
      // Emoji baseado na nota
      let emoji = '📊';
      if (g.grade >= 9) emoji = '🏆';
      else if (g.grade >= 8) emoji = '🎉';
      else if (g.grade >= 7) emoji = '💪';
      else if (g.grade < 6) emoji = '📚';
      
      response += `${emoji} ${formattedDate} - *${g.grade.toFixed(1)}*\n`;
    });

    // Estatísticas
    const average = grades.reduce((sum, g) => sum + g.grade, 0) / grades.length;
    const highest = Math.max(...grades.map(g => g.grade));
    const lowest = Math.min(...grades.map(g => g.grade));

    response += `\n📊 *Estatísticas:*\n`;
    response += `• Média: ${average.toFixed(1)}\n`;
    response += `• Maior nota: ${highest.toFixed(1)}\n`;
    response += `• Menor nota: ${lowest.toFixed(1)}\n`;

    // Tendência
    if (grades.length >= 3) {
      const recent3 = grades.slice(0, 3);
      const older3 = grades.slice(-3);
      const recentAvg = recent3.reduce((sum, g) => sum + g.grade, 0) / recent3.length;
      const olderAvg = older3.reduce((sum, g) => sum + g.grade, 0) / older3.length;
      
      const diff = recentAvg - olderAvg;
      
      if (diff > 0.5) {
        response += `\n📈 *Tendência:* Melhorando (+${diff.toFixed(1)})`;
      } else if (diff < -0.5) {
        response += `\n📉 *Tendência:* Precisa de atenção (${diff.toFixed(1)})`;
      } else {
        response += `\n➡️ *Tendência:* Estável`;
      }
    }

    // Meta
    const goal = repo.getGoal(phone, subject);
    if (goal) {
      response += `\n\n🎯 *Meta:* ${goal.target_grade}`;
      if (average >= goal.target_grade) {
        response += ` ✅ *ATINGIDA!*`;
      } else {
        response += ` (faltam ${(goal.target_grade - average).toFixed(1)})`;
      }
    }

    return response;
  }

  // Ver evolução geral (gráfico ASCII simples)
  getEvolution(phone: string): string {
    const performance = repo.getPerformanceAnalysis(phone);
    const goals = repo.getAllGoals(phone);

    if (performance.length === 0) {
      return '📊 Você ainda não tem notas registradas.\n\nComece registrando: "Tirei 7.5 em Penal"';
    }

    let response = `📊 *SUA EVOLUÇÃO GERAL*\n\n`;

    // Gráfico de barras ASCII para cada matéria
    performance.forEach(p => {
      const goal = goals.find(g => g.subject_name.toLowerCase() === p.subject.toLowerCase());
      const targetGrade = goal?.target_grade || 10;
      
      // Calcular porcentagem (em relação à meta ou 10)
      const percentage = Math.round((p.averageGrade / targetGrade) * 100);
      const barLength = Math.round(percentage / 5); // 20 caracteres = 100%
      
      const bar = '█'.repeat(Math.min(barLength, 20));
      const empty = '░'.repeat(Math.max(20 - barLength, 0));
      
      // Emoji baseado no desempenho
      let emoji = p.averageGrade >= 8 ? '🟢' : p.averageGrade >= 7 ? '🟡' : '🔴';
      
      response += `${emoji} *${p.subject}*\n`;
      response += `${bar}${empty} ${p.averageGrade.toFixed(1)}`;
      
      if (goal) {
        response += ` / ${goal.target_grade}`;
        if (p.averageGrade >= goal.target_grade) {
          response += ` ✅`;
        }
      }
      
      response += `\n`;
      response += `   ${p.gradeCount} simulado${p.gradeCount > 1 ? 's' : ''}\n\n`;
    });

    // Estatísticas gerais
    const avgGeral = performance.reduce((sum, p) => sum + p.averageGrade, 0) / performance.length;
    const totalGrades = performance.reduce((sum, p) => sum + p.gradeCount, 0);
    
    response += `📈 *Resumo Geral:*\n`;
    response += `• Média total: ${avgGeral.toFixed(1)}\n`;
    response += `• Total de notas: ${totalGrades}\n`;
    response += `• Matérias fortes (≥8): ${performance.filter(p => p.averageGrade >= 8).length}\n`;
    response += `• Matérias fracas (<7): ${performance.filter(p => p.isWeak).length}\n`;

    // Metas
    const goalsAchieved = performance.filter(p => {
      const goal = goals.find(g => g.subject_name.toLowerCase() === p.subject.toLowerCase());
      return goal && p.averageGrade >= goal.target_grade;
    }).length;

    if (goals.length > 0) {
      response += `\n🎯 *Metas:*\n`;
      response += `• Definidas: ${goals.length}\n`;
      response += `• Atingidas: ${goalsAchieved} 🏆\n`;
      response += `• Pendentes: ${goals.length - goalsAchieved}\n`;
    }

    return response;
  }
}