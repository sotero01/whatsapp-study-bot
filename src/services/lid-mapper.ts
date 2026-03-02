// src/services/lid-mapper.ts
import * as fs from 'fs';
import * as path from 'path';

export class LIDMapper {
  private mappingFile: string;
  private lidToPhone: Map<string, string> = new Map();

  constructor() {
    this.mappingFile = path.join(__dirname, '../../data/lid-mappings.json');
    this.loadMappings();
  }

  private loadMappings(): void {
    try {
      if (fs.existsSync(this.mappingFile)) {
        const data = fs.readFileSync(this.mappingFile, 'utf-8');
        const obj = JSON.parse(data);
        this.lidToPhone = new Map(Object.entries(obj));
        console.log(`📋 ${this.lidToPhone.size} mapeamentos LID carregados`);
      }
    } catch (error) {
      console.error('Erro ao carregar mapeamentos:', error);
    }
  }

  private saveMappings(): void {
    try {
      const dir = path.dirname(this.mappingFile);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const obj = Object.fromEntries(this.lidToPhone);
      fs.writeFileSync(this.mappingFile, JSON.stringify(obj, null, 2));
    } catch (error) {
      console.error('Erro ao salvar mapeamentos:', error);
    }
  }

  set(lid: string, phone: string): void {
    if (!lid || !phone) return;
    
    // Limpar sufixos
    const cleanLid = lid.replace(/@lid|@s\.whatsapp\.net|@c\.us/g, '');
    const cleanPhone = phone.replace(/@lid|@s\.whatsapp\.net|@c\.us/g, '');
    
    if (cleanLid && cleanPhone && cleanLid !== cleanPhone) {
      this.lidToPhone.set(cleanLid, cleanPhone);
      this.saveMappings();
      console.log(`✅ Mapeamento salvo: ${cleanLid} → ${cleanPhone}`);
    }
  }

  get(lid: string): string | undefined {
    const cleanLid = lid.replace(/@lid|@s\.whatsapp\.net|@c\.us/g, '');
    return this.lidToPhone.get(cleanLid);
  }

  has(lid: string): boolean {
    const cleanLid = lid.replace(/@lid|@s\.whatsapp\.net|@c\.us/g, '');
    return this.lidToPhone.has(cleanLid);
  }
}