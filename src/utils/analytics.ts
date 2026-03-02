// src/utils/analytics.ts
// Análise simples de desempenho (lógica de regras, sem IA)

import { SubjectPerformance } from '../database/models';

// Gerar relatório de desempenho
export const generatePerformanceReport = (performance: SubjectPerformance[]): string => {
  if (performance.length === 0) {
    return '📊 Você ainda não registrou notas de simulados.\n\nDica: Me envie mensagens como "Tirei 7.5 em Constitucional"';
  }

  let report = '📊 *Relatório de Desempenho*\n\n';

  // Ordenar por média (do pior para o melhor)
  const sorted = [...performance].sort((a, b) => a.averageGrade - b.averageGrade);

  // Matérias fracas (< 7)
  const weakSubjects = sorted.filter(s => s.isWeak);
  
  if (weakSubjects.length > 0) {
    report += '🔴 *Matérias que precisam de mais atenção:*\n';
    weakSubjects.forEach(s => {
      report += `• ${s.subject}: ${s.averageGrade.toFixed(1)} (${s.gradeCount} simulado${s.gradeCount > 1 ? 's' : ''})\n`;
    });
    report += '\n';
  }

  // Matérias boas (>= 7)
  const goodSubjects = sorted.filter(s => !s.isWeak);
  
  if (goodSubjects.length > 0) {
    report += '🟢 *Matérias em que você está bem:*\n';
    goodSubjects.forEach(s => {
      report += `• ${s.subject}: ${s.averageGrade.toFixed(1)} (${s.gradeCount} simulado${s.gradeCount > 1 ? 's' : ''})\n`;
    });
    report += '\n';
  }

  // Sugestões baseadas em regras
  report += generateSuggestions(performance);

  return report;
};

// Gerar sugestões baseadas em regras simples
const generateSuggestions = (performance: SubjectPerformance[]): string => {
  let suggestions = '💡 *Sugestões:*\n';

  const weakSubjects = performance.filter(s => s.isWeak);
  const strongSubjects = performance.filter(s => !s.isWeak);

  if (weakSubjects.length > 0) {
    const weakestSubject = weakSubjects[0];
    suggestions += `\n• Foque mais em *${weakestSubject.subject}* (sua nota mais baixa: ${weakestSubject.averageGrade.toFixed(1)})`;
  }

  if (weakSubjects.length >= 3) {
    suggestions += '\n• Você tem muitas matérias fracas. Considere revisar os fundamentos!';
  }

  if (strongSubjects.length > 0 && weakSubjects.length > 0) {
    suggestions += '\n• Use sua força em matérias boas para equilibrar o estudo geral';
  }

  if (performance.length >= 5) {
    const allGood = performance.every(s => s.averageGrade >= 8);
    if (allGood) {
      suggestions += '\n• 🎉 Parabéns! Todas as matérias estão acima de 8!';
    }
  }

  // Sugestão de tempo de estudo
  const totalSubjects = performance.length;
  if (totalSubjects >= 4) {
    suggestions += `\n• Com ${totalSubjects} matérias, dedique pelo menos 30min/dia para cada uma`;
  }

  return suggestions;
};

// Mensagem motivacional baseada no desempenho
export const getMotivationalMessage = (averageGrade: number): string => {
  if (averageGrade >= 9) {
    return '🏆 Excelente! Continue assim!';
  } else if (averageGrade >= 7) {
    return '💪 Bom trabalho! Está no caminho certo!';
  } else if (averageGrade >= 5) {
    return '📚 Continue estudando! Você vai melhorar!';
  } else {
    return '🎯 Não desista! Pequenos passos levam a grandes conquistas!';
  }
};