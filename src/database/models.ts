// src/database/models.ts

// Interface para o usuário
export interface User {
  phone: string;
  name?: string;
  study_time?: string; // Formato: "18:00"
  created_at?: string;
}

// Interface para matérias
export interface Subject {
  id?: number;
  phone: string;
  name: string;
  created_at?: string;
}

// Interface para notas
export interface Grade {
  id?: number;
  phone: string;
  subject_name: string;
  grade: number;
  date?: string;
}

// Interface para análise de desempenho
export interface SubjectPerformance {
  subject: string;
  averageGrade: number;
  gradeCount: number;
  isWeak: boolean; // < 7
}

// Interface para metas
export interface Goal {
  id?: number;
  phone: string;
  subject_name: string;
  target_grade: number;
  created_at?: string;
}

// Interface para histórico com progresso
export interface GradeHistory {
  grades: Grade[];
  subject: string;
  average: number;
  trend: 'improving' | 'declining' | 'stable';
  goal?: number;
}

// Interface para lembretes
export interface Reminder {
  id?: number;
  phone: string;
  time: string; // "18:00"
  subject_name?: string | null; // Opcional: lembrete específico para uma matéria (aceita null do SQLite)
  message?: string | null; // Opcional: mensagem customizada (aceita null do SQLite)
  active?: number; // 1 = ativo, 0 = desativado
  created_at?: string;
}

// Interface para cronograma semanal
export interface WeeklySchedule {
  id?: number;
  phone: string;
  day_of_week: number; // 0=Domingo, 1=Segunda, 2=Terça... 6=Sábado
  subject_name: string;
  time?: string | null; // Opcional: horário específico (aceita undefined e null do SQLite)
  created_at?: string;
}