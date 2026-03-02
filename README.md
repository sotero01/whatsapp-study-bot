# 📚 Bot de WhatsApp para Organização de Estudos

Bot inteligente e **totalmente gratuito** para ajudar você a organizar seus estudos via WhatsApp, com lembretes automáticos, registro de notas e análise de desempenho.

## 🎯 Funcionalidades

- ✅ **Cadastro de Matérias** - "Quero estudar Direito Penal e Constitucional"
- ⏰ **Lembretes Automáticos** - "Meu horário de estudo é às 18h"
- 📝 **Registro de Notas** - "Tirei 7.5 em Constitucional"
- 📊 **Análise de Desempenho** - "Como estou nos estudos?"
- 💡 **Sugestões Inteligentes** - Identifica matérias fracas e sugere foco
- 🤖 **Linguagem Natural** - Fale normalmente com o bot

## 🚀 Tecnologias

- **Node.js** + **TypeScript** - Base da aplicação
- **Baileys** - Conexão com WhatsApp (sem custos)
- **SQLite** - Banco de dados local (better-sqlite3)
- **node-cron** - Agendamento de lembretes

## 📋 Pré-requisitos

- **Node.js** 16+ ([Download aqui](https://nodejs.org/))
- **WhatsApp** instalado no celular
- **Terminal/Prompt de Comando**

## ⚡ Instalação (Passo a Passo)

### 1️⃣ Criar e configurar o projeto

```bash
# Criar pasta do projeto
mkdir whatsapp-study-bot
cd whatsapp-study-bot

# Inicializar projeto Node.js
npm init -y

# Instalar dependências
npm install @whiskeysockets/baileys better-sqlite3 node-cron

# Instalar dependências de desenvolvimento
npm install -D typescript @types/node @types/better-sqlite3 ts-node

# Criar estrutura de pastas
mkdir -p src/config src/database src/services src/utils data auth_info
```

### 2️⃣ Configurar TypeScript

Criar arquivo `tsconfig.json` na raiz do projeto:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

### 3️⃣ Adicionar scripts no package.json

Editar o arquivo `package.json` e adicionar:

```json
{
  "scripts": {
    "dev": "ts-node src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  }
}
```

### 4️⃣ Criar todos os arquivos do código

Copie cada arquivo dos artefatos anteriores para as respectivas pastas:

```
src/
├── config/
│   └── database.ts
├── database/
│   ├── models.ts
│   └── repository.ts
├── services/
│   ├── whatsapp.service.ts
│   ├── study.service.ts
│   ├── scheduler.service.ts
│   └── message.handler.ts
├── utils/
│   ├── parser.ts
│   └── analytics.ts
└── index.ts
```

## 🎮 Como Usar

### Iniciar o Bot

```bash
npm run dev
```

### Conectar ao WhatsApp

1. Ao iniciar, um **QR Code** aparecerá no terminal
2. Abra o WhatsApp no seu celular
3. Vá em **Configurações** → **Aparelhos Conectados** → **Conectar Aparelho**
4. Escaneie o QR Code do terminal
5. ✅ Pronto! O bot está conectado

### Comandos Naturais

Você pode conversar normalmente com o bot. Exemplos:

#### 📚 Cadastrar Matérias
```
Quero estudar Direito Penal e Constitucional
```
```
Adicionar matérias: Administrativo, Tributário
```

#### ⏰ Definir Horário de Estudo
```
Meu horário de estudo é às 18h
```
```
Me lembre de estudar às 20:00
```

#### 📝 Registrar Notas
```
Tirei 7.5 em Constitucional
```
```
Nota 8 em Penal
```
```
Simulado de Administrativo: 6.5
```

#### 📊 Ver Desempenho
```
Como estou nos estudos?
```
```
Relatório de desempenho
```

#### 📋 Listar Matérias
```
Minhas matérias
```
```
O que estou estudando?
```

#### 💡 Ajuda
```
Ajuda
```
```
Menu
```

## 🔔 Lembretes Automáticos

O bot envia lembretes **automaticamente** todos os dias no horário configurado:

- **Exemplo de lembrete:**
  ```
  📚 Hora de estudar!
  
  💡 Sugestão: Foque em Constitucional hoje (sua média: 6.5)
  ```

- Se você não tiver notas registradas, receberá um lembrete genérico
- O bot sugere estudar suas matérias mais fracas (média < 7)

## 📊 Análise de Desempenho

O bot analisa suas notas e fornece:

- ✅ Média por matéria
- 🔴 Matérias que precisam de atenção (< 7)
- 🟢 Matérias em que você está bem (≥ 7)
- 💡 Sugestões personalizadas baseadas em regras

**Exemplo de relatório:**

```
📊 Relatório de Desempenho

🔴 Matérias que precisam de mais atenção:
• Constitucional: 6.5 (3 simulados)
• Administrativo: 6.8 (2 simulados)

🟢 Matérias em que você está bem:
• Penal: 8.2 (4 simulados)
• Tributário: 7.5 (2 simulados)

💡 Sugestões:
• Foque mais em Constitucional (sua nota mais baixa: 6.5)
• Use sua força em matérias boas para equilibrar o estudo geral
```

## 🗂️ Estrutura do Banco de Dados

O bot usa **SQLite** (arquivo local `data/study.db`) com 3 tabelas:

### 👤 users
- `phone` - Número do telefone (chave primária)
- `name` - Nome do usuário
- `study_time` - Horário de estudo (formato: "18:00")

### 📚 subjects
- `id` - ID auto-incremento
- `phone` - Telefone do usuário
- `name` - Nome da matéria

### 📝 grades
- `id` - ID auto-incremento
- `phone` - Telefone do usuário
- `subject_name` - Nome da matéria
- `grade` - Nota (0-10)
- `date` - Data do registro

## 🧠 Inteligência (Sem IA Externa)

O bot usa **lógica de regras** (if/else) para:

1. **Parser de Linguagem Natural** (`parser.ts`)
   - Identifica palavras-chave nas mensagens
   - Extrai matérias, horários e notas usando regex
   - Não depende de APIs externas

2. **Análise de Desempenho** (`analytics.ts`)
   - Calcula médias por matéria
   - Identifica matérias fracas (< 7)
   - Gera sugestões baseadas em regras simples

3. **Agendamento** (`scheduler.service.ts`)
   - Verifica lembretes a cada minuto
   - Compara horário atual com horários cadastrados
   - Envia mensagens automaticamente

## 🛠️ Troubleshooting

### Erro: "Cannot find module '@whiskeysockets/baileys'"
```bash
npm install @whiskeysockets/baileys
```

### Erro: "QR Code não aparece"
- Verifique se o terminal suporta emojis/caracteres especiais
- Tente usar outro terminal (Git Bash, PowerShell, etc.)

### Erro: "TypeError: Cannot read property 'conversation'"
- Isso é normal para mensagens de mídia (imagens, áudios)
- O bot ignora esses tipos de mensagem automaticamente

### Bot não responde
- Verifique se está conectado (veja o log no terminal)
- Certifique-se de enviar mensagens de texto simples
- Tente enviar "ajuda" para ver o menu

### Lembretes não chegam
- Verifique se você definiu um horário: "Meu horário é às 18h"
- O bot verifica lembretes a cada minuto
- Certifique-se de que o bot está rodando no horário configurado

## 🔒 Segurança e Privacidade

- ✅ **100% Local** - Todos os dados ficam no seu computador
- ✅ **Sem APIs Externas** - Nenhum dado é enviado para servidores
- ✅ **Gratuito** - Zero custos com APIs ou cloud
- ✅ **Código Aberto** - Você pode auditar todo o código

## 📝 Exemplos de Conversas

### Conversa 1: Primeiro uso
```
Você: Oi
Bot: 🤖 Assistente de Estudos - Menu
     [... menu de ajuda ...]

Você: Quero estudar Direito Penal e Constitucional
Bot: ✅ Matérias cadastradas:
     • Direito Penal
     • Constitucional
     
     Agora você pode:
     • Definir seu horário de estudo
     • Registrar notas de simulados

Você: Meu horário é às 18h
Bot: ⏰ Horário de estudo definido: 18:00
     
     Todo dia neste horário eu vou te lembrar de estudar! 📚
```

### Conversa 2: Registrando notas
```
Você: Tirei 7.5 em Penal
Bot: ✅ Nota registrada:
     • Penal: 7.5
     
     💪 Boa nota! Você está no caminho certo!

Você: Tirei 6 em Constitucional
Bot: ✅ Nota registrada:
     • Constitucional: 6.0
     
     📚 Precisa melhorar um pouco. Foque mais nessa matéria!
```

### Conversa 3: Análise de desempenho
```
Você: Como estou nos estudos?
Bot: 📊 Relatório de Desempenho
     
     🔴 Matérias que precisam de mais atenção:
     • Constitucional: 6.0 (1 simulado)
     
     🟢 Matérias em que você está bem:
     • Penal: 7.5 (1 simulado)
     
     💡 Sugestões:
     • Foque mais em Constitucional (sua nota mais baixa: 6.0)
```

## 🚀 Próximos Passos (Melhorias Futuras)

- [ ] Adicionar gráficos de evolução
- [ ] Permitir definir múltiplos horários
- [ ] Adicionar metas de estudo
- [ ] Exportar relatórios em PDF
- [ ] Integração com Google Calendar

## 📄 Licença

Projeto de código aberto para fins educacionais. Use livremente!

## 🤝 Contribuições

Sugestões e melhorias são bem-vindas! Este é um MVP e pode ser expandido.

---

**Desenvolvido com ❤️ para ajudar estudantes a se organizarem melhor!**