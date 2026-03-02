// src/utils/parser.ts
// Parser de linguagem natural para identificar intenções

export interface ParsedMessage {
  type: 'add_subject' | 'delete_subject' | 'delete_all_subjects' | 
        'set_time' | 'list_reminders' | 'delete_reminder' | 'delete_all_reminders' |
        'add_weekly' | 'list_weekly' | 'delete_weekly' |
        'add_grade' | 'set_goal' | 'get_history' | 'get_evolution' | 'get_report' |
        'list_subjects' | 'get_schedule' | 
        'thanks' | 'greeting' | 'help' | 'unknown';
  data: any;
}

export function parseMessage(text: string): ParsedMessage {
  const lowerText = text.toLowerCase().trim();

  // 🔥 DEBUG: Ver o que está chegando
  console.log('🔍 [PARSER] Texto original:', text);
  console.log('🔍 [PARSER] Texto lowercase:', lowerText);

  // 🔥 Detectar agradecimentos
  if (/\b(obrigad[oa]|obg|valeu|thanks|thank you|thx|agradeço|grato|gratidão)\b/i.test(lowerText)) {
    console.log('✅ [PARSER] Detectado: AGRADECIMENTO');
    return { type: 'thanks', data: {} };
  }

  // 🔥 Detectar saudações
  if (/\b(oi|olá|ola|hey|hi|hello|bom dia|boa tarde|boa noite|e aí|eai)\b/i.test(lowerText)) {
    console.log('✅ [PARSER] Detectado: SAUDAÇÃO');
    return { type: 'greeting', data: {} };
  }

  // Detectar ajuda
  if (/\b(ajuda|help|menu|comandos|o que você faz)\b/i.test(lowerText)) {
    console.log('✅ [PARSER] Detectado: AJUDA');
    return { type: 'help', data: {} };
  }

  // ========== CRONOGRAMA SEMANAL ========== //
  
  // Detectar adição de matérias em dias da semana
  const weekdayMatch = lowerText.match(/\b(segunda|terça|terca|quarta|quinta|sexta|sábado|sabado|domingo)\b/i);
  if (weekdayMatch && /\b(estudar|matéria|materia)\b/i.test(lowerText)) {
    console.log('✅ [PARSER] Detectado: CRONOGRAMA SEMANAL');
    
    const dayMap: { [key: string]: number } = {
      'domingo': 0, 'segunda': 1, 'terça': 2, 'terca': 2,
      'quarta': 3, 'quinta': 4, 'sexta': 5, 'sábado': 6, 'sabado': 6
    };
    
    const day = dayMap[weekdayMatch[1].toLowerCase()];
    const subjects = extractSubjects(text);
    const time = extractTime(text);
    
    if (subjects.length > 0) {
      return { type: 'add_weekly', data: { day, subjects, time } };
    }
  }

  // Ver cronograma semanal
  if (/\b(minha semana|cronograma semanal|semana de estudos|ver semana)\b/i.test(lowerText)) {
    console.log('✅ [PARSER] Detectado: VER SEMANA');
    return { type: 'list_weekly', data: {} };
  }

  // Limpar cronograma semanal
  if (/\b(limpar semana|apagar semana|deletar semana|remover tudo da semana)\b/i.test(lowerText)) {
    console.log('✅ [PARSER] Detectado: LIMPAR SEMANA');
    return { type: 'delete_weekly', data: { all: true } };
  }

  // Remover dia específico do cronograma
  const removeWeekdayMatch = lowerText.match(/\b(remover|limpar|apagar|deletar)\s+(da\s+semana\s+)?(segunda|terça|terca|quarta|quinta|sexta|sábado|sabado|domingo)\b/i);
  if (removeWeekdayMatch) {
    console.log('✅ [PARSER] Detectado: REMOVER DIA DA SEMANA');
    
    const dayMap: { [key: string]: number } = {
      'domingo': 0, 'segunda': 1, 'terça': 2, 'terca': 2,
      'quarta': 3, 'quinta': 4, 'sexta': 5, 'sábado': 6, 'sabado': 6
    };
    
    const dayName = removeWeekdayMatch[3].toLowerCase();
    const day = dayMap[dayName];
    
    return { type: 'delete_weekly', data: { day, all: false } };
  }

  // ========== MATÉRIAS ========== //
  
  // Detectar adição de matérias
  if (/\b(quero estudar|adicionar matéria|estudar|matéria|cadastrar)\b/i.test(lowerText)) {
    console.log('🔍 [PARSER] Testando ADICIONAR MATÉRIA...');
    const subjects = extractSubjects(text);
    console.log('🔍 [PARSER] Matérias encontradas:', subjects);
    
    if (subjects.length > 0) {
      console.log('✅ [PARSER] Detectado: ADICIONAR MATÉRIA');
      return { type: 'add_subject', data: { subjects } };
    }
  }

  // Detectar exclusão de matérias específicas
  if (/\b(excluir|remover|deletar|apagar)\b/i.test(lowerText) && !/\b(lembrete|horário|tudo|todas|semana)\b/i.test(lowerText)) {
    console.log('✅ [PARSER] Detectado: EXCLUIR MATÉRIA');
    const subjects = extractSubjects(text);
    if (subjects.length > 0) {
      return { type: 'delete_subject', data: { subjects } };
    }
  }

  // Detectar exclusão de TODAS as matérias
  if (/\b(excluir|remover|deletar|apagar)\s+(todas|tudo|todas as matérias)\b/i.test(lowerText)) {
    console.log('✅ [PARSER] Detectado: EXCLUIR TODAS MATÉRIAS');
    return { type: 'delete_all_subjects', data: {} };
  }

  // Listar matérias
  if (/\b(minhas matérias|matérias cadastradas|lista de matérias|o que estou estudando)\b/i.test(lowerText)) {
    console.log('✅ [PARSER] Detectado: LISTAR MATÉRIAS');
    return { type: 'list_subjects', data: {} };
  }

  // ========== LEMBRETES ========== //

  console.log('🔍 [PARSER] Testando LEMBRETES...');

  // 🔥 PRIORIDADE 1: Remover TODOS os lembretes (verificar antes de remover específico)
  if (/\b(remover|deletar|apagar|excluir)\s+todos\s+(os\s+)?(lembretes|horários|horarios)\b/i.test(lowerText)) {
    console.log('✅ [PARSER] Detectado: REMOVER TODOS LEMBRETES');
    return { type: 'delete_all_reminders', data: {} };
  }

  // 🔥 PRIORIDADE 2: Remover lembrete específico
  if (/\b(remover|deletar|apagar|excluir|tirar)\b/i.test(lowerText) && /\b(lembrete|horário|horario|das?|às?|as)\b/i.test(lowerText)) {
    console.log('🔍 [PARSER] Testando REMOVER LEMBRETE ESPECÍFICO...');
    const time = extractTime(text);
    console.log('🔍 [PARSER] Horário extraído para remoção:', time);
    
    if (time) {
      console.log('✅ [PARSER] Detectado: REMOVER LEMBRETE ESPECÍFICO');
      return { type: 'delete_reminder', data: { time } };
    } else {
      console.log('⚠️ [PARSER] Horário não encontrado para remoção');
    }
  }

  // 🔥 PRIORIDADE 3: Listar lembretes
  if (/\b(meus lembretes|ver lembretes|listar lembretes|quais lembretes)\b/i.test(lowerText)) {
    console.log('✅ [PARSER] Detectado: LISTAR LEMBRETES');
    return { type: 'list_reminders', data: {} };
  }

  // 🔥 PRIORIDADE 4: Criar novo lembrete
  console.log('🔍 [PARSER] Regex lembrete match:', /\b(me\s+)?lembr(e|ete|ar)|horário|avisar|notifica|estudar\s+às?|estudar\s+as/i.test(lowerText));

  if (/\b(me\s+)?lembr(e|ete|ar)|horário|avisar|notifica|estudar\s+às?|estudar\s+as/i.test(lowerText)) {
    console.log('✅ [PARSER] Match em LEMBRETE!');
    
    const time = extractTime(text);
    console.log('🔍 [PARSER] Horário extraído:', time);
    
    if (time) {
      const subjects = extractSubjects(text);
      console.log('🔍 [PARSER] Matérias extraídas:', subjects);
      console.log('✅ [PARSER] Detectado: SET_TIME');
      return { type: 'set_time', data: { time, subjects: subjects.length > 0 ? subjects : undefined } };
    } else {
      console.log('⚠️ [PARSER] Horário NÃO foi extraído!');
    }
  }

  // ========== NOTAS ========== //
  
  // Detectar registro de nota
  const gradeMatch = text.match(/\b(tirei|nota|simulado|prova|teste)\s+(\d+[.,]?\d*)\b/i);
  if (gradeMatch) {
    console.log('✅ [PARSER] Detectado: REGISTRAR NOTA');
    const grade = parseFloat(gradeMatch[2].replace(',', '.'));
    const subject = extractSubjectFromGrade(text);
    
    if (subject) {
      return { type: 'add_grade', data: { subject, grade } };
    }
  }

  // ========== METAS ========== //
  
  // Detectar definição de meta
  const goalMatch = text.match(/\b(meta|objetivo|quero tirar|preciso tirar)\s+(\d+[.,]?\d*)\b/i);
  if (goalMatch) {
    console.log('✅ [PARSER] Detectado: DEFINIR META');
    const target = parseFloat(goalMatch[2].replace(',', '.'));
    const subject = extractSubjectFromGrade(text);
    
    if (subject) {
      return { type: 'set_goal', data: { subject, target } };
    }
  }

  // ========== HISTÓRICO E ANÁLISES ========== //
  
  // Ver histórico de uma matéria
  if (/\b(histórico|notas de|minhas notas em|evolução de)\b/i.test(lowerText)) {
    console.log('✅ [PARSER] Detectado: HISTÓRICO');
    const subject = extractSubjects(text)[0];
    if (subject) {
      return { type: 'get_history', data: { subject } };
    }
  }

  // Ver evolução geral
  if (/\b(minha evolução|evolução geral|gráfico|progresso)\b/i.test(lowerText)) {
    console.log('✅ [PARSER] Detectado: EVOLUÇÃO');
    return { type: 'get_evolution', data: {} };
  }

  // Ver relatório de desempenho
  if (/\b(desempenho|como estou|relatório|análise|meu progresso)\b/i.test(lowerText)) {
    console.log('✅ [PARSER] Detectado: RELATÓRIO');
    return { type: 'get_report', data: {} };
  }

  // Ver cronograma completo
  if (/\b(meu cronograma|cronograma completo|minha rotina|ver tudo)\b/i.test(lowerText)) {
    console.log('✅ [PARSER] Detectado: CRONOGRAMA');
    return { type: 'get_schedule', data: {} };
  }

  console.log('❌ [PARSER] Nenhum padrão detectado - UNKNOWN');
  return { type: 'unknown', data: {} };
}

// ========== FUNÇÕES AUXILIARES ========== //

// Extrair matérias do texto
function extractSubjects(text: string): string[] {
  console.log('🔍 [extractSubjects] Texto recebido:', text);
  
  const subjects: string[] = [];
  
  const commonSubjects = [
    'constitucional', 'constituição', 'penal', 'direito penal', 'direto penal', 
    'civil', 'direito civil', 'administrativo', 'tributário',
    'processual civil', 'processual penal', 'processo penal', 'processo civil',
    'trabalho', 'empresarial', 'consumidor', 'ambiental', 'previdenciário', 'eleitoral',
    'português', 'portugues', 'matemática', 'matematica', 'raciocínio lógico',
    'raciocinio logico', 'informática', 'informatica'
  ];

  const lowerText = text.toLowerCase();

  // Buscar matérias conhecidas
  for (const subject of commonSubjects) {
    if (lowerText.includes(subject)) {
      subjects.push(capitalize(subject));
      console.log('🔍 [extractSubjects] Matéria conhecida encontrada:', subject);
    }
  }

  // Extrair palavras após "estudar", "matéria", etc
  const patterns = [
    /estudar\s+([a-záàâãéèêíïóôõöúçñ\s]+?)(?:\s+e\s+|\s*,\s*|às?|as|$)/gi,
    /matérias?:?\s+([a-záàâãéèêíïóôõöúçñ\s,e]+)/gi,
    /lembrete?\s+(?:de\s+)?(?:estudar\s+)?(?:às?\s+\d+:\d+\s+)?([a-záàâãéèêíïóôõöúçñ\s]+?)(?:\s*$)/gi,
  ];

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      console.log('🔍 [extractSubjects] Match do pattern:', match[1]);
      const parts = match[1]
        .split(/\s+e\s+|,/)
        .map(s => s.trim())
        .filter(s => s.length > 2 && !s.match(/^\d+:\d+$/));
      
      subjects.push(...parts.map(capitalize));
    }
  }

  const result = [...new Set(subjects)];
  console.log('🔍 [extractSubjects] Resultado final:', result);
  return result;
}

// Extrair matéria de contexto de nota
function extractSubjectFromGrade(text: string): string | null {
  const patterns = [
    /em\s+([a-záàâãéèêíïóôõöúçñ\s]+?)(?:\s*[:\n]|$)/i,
    /de\s+([a-záàâãéèêíïóôõöúçñ\s]+?)(?:\s*[:\n]|$)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      return capitalize(match[1].trim());
    }
  }

  return null;
}

// Extrair horário do texto
function extractTime(text: string): string | null {
  console.log('🔍 [extractTime] Texto recebido:', text);
  
  const patterns = [
    /(\d{1,2})[h:](\d{2})/i,      // 18h30 ou 18:30
    /(\d{1,2})h/i,                 // 18h
    /(\d{1,2}):(\d{2})/,           // 18:30
    /às?\s+(\d{1,2}):(\d{2})/i,    // às 18:30 ou as 18:30
    /às?\s+(\d{1,2})h(\d{2})?/i,   // às 18h ou às 18h30
    /às?\s+(\d{1,2})\s+(\d{2})/i,  // às 19 03 ou as 19 00
    /das?\s+(\d{1,2}):(\d{2})/i,   // das 11:00 ou da 11:00
    /das?\s+(\d{1,2})h(\d{2})?/i,  // das 11h ou das 11h30
    /das?\s+(\d{1,2})\b/i,         // das 11
    /(\d{1,2})\s+(\d{2})(?:\s|$)/,  // 19 03 (sem "às")
  ];

  for (let i = 0; i < patterns.length; i++) {
    const pattern = patterns[i];
    const match = text.match(pattern);
    
    console.log(`🔍 [extractTime] Pattern ${i}:`, pattern);
    console.log(`🔍 [extractTime] Match ${i}:`, match);
    
    if (match) {
      const hour = parseInt(match[1]);
      const minute = match[2] ? parseInt(match[2]) : 0;
      
      console.log(`🔍 [extractTime] Hour: ${hour}, Minute: ${minute}`);
      
      if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
        const result = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        console.log(`✅ [extractTime] Horário encontrado:`, result);
        return result;
      }
    }
  }

  console.log('❌ [extractTime] Nenhum horário encontrado!');
  return null;
}

// Capitalizar primeira letra
function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}