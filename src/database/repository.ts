// src/database/repository.ts
import { db } from '../config/database';
import { User, Subject, Grade, SubjectPerformance, Goal, Reminder, WeeklySchedule } from './models';

// ========== USUÁRIOS ==========

export const createOrUpdateUser = (user: User): void => {
  const stmt = db.prepare(`
    INSERT INTO users (phone, name, study_time) 
    VALUES (?, ?, ?)
    ON CONFLICT(phone) DO UPDATE SET
      name = COALESCE(excluded.name, name),
      study_time = COALESCE(excluded.study_time, study_time)
  `);
  stmt.run(user.phone, user.name, user.study_time);
};

export const getUser = (phone: string): User | undefined => {
  const stmt = db.prepare('SELECT * FROM users WHERE phone = ?');
  return stmt.get(phone) as User | undefined;
};

export const updateStudyTime = (phone: string, time: string): void => {
  const stmt = db.prepare('UPDATE users SET study_time = ? WHERE phone = ?');
  stmt.run(time, phone);
};

// ========== MATÉRIAS ==========

export const addSubject = (subject: Subject): void => {
  const stmt = db.prepare('INSERT INTO subjects (phone, name) VALUES (?, ?)');
  stmt.run(subject.phone, subject.name);
};

export const getSubjects = (phone: string): Subject[] => {
  const stmt = db.prepare('SELECT * FROM subjects WHERE phone = ?');
  return stmt.all(phone) as Subject[];
};

export const deleteSubject = (phone: string, name: string): void => {
  const stmt = db.prepare('DELETE FROM subjects WHERE phone = ? AND name = ?');
  stmt.run(phone, name);
};

export const deleteAllSubjects = (phone: string): number => {
  const stmt = db.prepare('DELETE FROM subjects WHERE phone = ?');
  const result = stmt.run(phone);
  return result.changes;
};

// ========== NOTAS ==========

export const addGrade = (grade: Grade): void => {
  const stmt = db.prepare(`
    INSERT INTO grades (phone, subject_name, grade) 
    VALUES (?, ?, ?)
  `);
  stmt.run(grade.phone, grade.subject_name, grade.grade);
};

export const getGrades = (phone: string): Grade[] => {
  const stmt = db.prepare('SELECT * FROM grades WHERE phone = ? ORDER BY date DESC');
  return stmt.all(phone) as Grade[];
};

export const getGradesBySubject = (phone: string, subjectName: string): Grade[] => {
  const stmt = db.prepare(`
    SELECT * FROM grades 
    WHERE phone = ? AND subject_name = ? 
    ORDER BY date DESC
  `);
  return stmt.all(phone, subjectName) as Grade[];
};

// ========== ANÁLISES ==========

export const getPerformanceAnalysis = (phone: string): SubjectPerformance[] => {
  const stmt = db.prepare(`
    SELECT 
      subject_name as subject,
      AVG(grade) as averageGrade,
      COUNT(*) as gradeCount
    FROM grades
    WHERE phone = ?
    GROUP BY subject_name
    ORDER BY averageGrade ASC
  `);
  
  const results = stmt.all(phone) as any[];
  
  return results.map(r => ({
    subject: r.subject,
    averageGrade: Math.round(r.averageGrade * 10) / 10,
    gradeCount: r.gradeCount,
    isWeak: r.averageGrade < 7
  }));
};

// ========== TODOS OS USUÁRIOS (para lembretes) ==========

export const getAllUsersWithStudyTime = (): User[] => {
  const stmt = db.prepare('SELECT * FROM users WHERE study_time IS NOT NULL');
  return stmt.all() as User[];
};

// ========== METAS ==========

export const setGoal = (goal: Goal): void => {
  const stmt = db.prepare(`
    INSERT INTO goals (phone, subject_name, target_grade) 
    VALUES (?, ?, ?)
    ON CONFLICT(phone, subject_name) DO UPDATE SET
      target_grade = excluded.target_grade
  `);
  stmt.run(goal.phone, goal.subject_name, goal.target_grade);
};

export const getGoal = (phone: string, subjectName: string): Goal | undefined => {
  const stmt = db.prepare('SELECT * FROM goals WHERE phone = ? AND subject_name = ?');
  return stmt.get(phone, subjectName) as Goal | undefined;
};

export const getAllGoals = (phone: string): Goal[] => {
  const stmt = db.prepare('SELECT * FROM goals WHERE phone = ?');
  return stmt.all(phone) as Goal[];
};

export const deleteGoal = (phone: string, subjectName: string): void => {
  const stmt = db.prepare('DELETE FROM goals WHERE phone = ? AND subject_name = ?');
  stmt.run(phone, subjectName);
};

// ========== LEMBRETES ==========

export const addReminder = (reminder: Reminder): void => {
  const stmt = db.prepare(`
    INSERT INTO reminders (phone, time, subject_name, message, active) 
    VALUES (?, ?, ?, ?, ?)
  `);
  stmt.run(
    reminder.phone, 
    reminder.time, 
    reminder.subject_name || null, 
    reminder.message || null,
    reminder.active !== undefined ? reminder.active : 1
  );
};

export const getReminders = (phone: string): Reminder[] => {
  const stmt = db.prepare('SELECT * FROM reminders WHERE phone = ? AND active = 1 ORDER BY time');
  return stmt.all(phone) as Reminder[];
};

export const getAllActiveReminders = (): Reminder[] => {
  const stmt = db.prepare('SELECT * FROM reminders WHERE active = 1');
  return stmt.all() as Reminder[];
};

export const deleteReminder = (phone: string, time: string): void => {
  const stmt = db.prepare('DELETE FROM reminders WHERE phone = ? AND time = ?');
  stmt.run(phone, time);
};

export const deleteAllReminders = (phone: string): void => {
  const stmt = db.prepare('DELETE FROM reminders WHERE phone = ?');
  stmt.run(phone);
};

// ========== CRONOGRAMA SEMANAL ==========

export const addWeeklySchedule = (schedule: WeeklySchedule): void => {
  const stmt = db.prepare(`
    INSERT INTO weekly_schedule (phone, day_of_week, subject_name, time) 
    VALUES (?, ?, ?, ?)
  `);
  stmt.run(schedule.phone, schedule.day_of_week, schedule.subject_name, schedule.time || null);
};

export const getWeeklySchedule = (phone: string, dayOfWeek?: number): WeeklySchedule[] => {
  if (dayOfWeek !== undefined) {
    const stmt = db.prepare('SELECT * FROM weekly_schedule WHERE phone = ? AND day_of_week = ?');
    return stmt.all(phone, dayOfWeek) as WeeklySchedule[];
  } else {
    const stmt = db.prepare('SELECT * FROM weekly_schedule WHERE phone = ? ORDER BY day_of_week, time');
    return stmt.all(phone) as WeeklySchedule[];
  }
};

export const deleteWeeklySchedule = (phone: string, dayOfWeek: number, subjectName?: string): void => {
  if (subjectName) {
    const stmt = db.prepare('DELETE FROM weekly_schedule WHERE phone = ? AND day_of_week = ? AND subject_name = ?');
    stmt.run(phone, dayOfWeek, subjectName);
  } else {
    const stmt = db.prepare('DELETE FROM weekly_schedule WHERE phone = ? AND day_of_week = ?');
    stmt.run(phone, dayOfWeek);
  }
};

export const deleteAllWeeklySchedule = (phone: string): void => {
  const stmt = db.prepare('DELETE FROM weekly_schedule WHERE phone = ?');
  stmt.run(phone);
};