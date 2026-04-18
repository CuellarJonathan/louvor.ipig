# Sistema de Louvor IPIG

Sistema web completo para gerenciamento do ministério de louvor, desenvolvido com Next.js, TypeScript, TailwindCSS e Supabase.

## 🎯 Funcionalidades

### 1. Cadastro de Músicas e Hinos
- **228 músicas da pasta** da igreja
- **400 hinos** do hinário Novo Cântico Presbiteriano
- Campos: número, título, letra, tom, autor, tags, observações
- CRUD completo com busca e filtros

### 2. Escala de Músicas por Domingo
- Cadastro de cultos/domingos com data e período (manhã/noite)
- Seleção de músicas via autocomplete
- Visualização em lista/cronograma mensal e anual
- Suporte a **medleys** (múltiplas músicas em uma única entrada)

### 3. Estatísticas de Uso
- Quantidade de músicas tocadas por mês/semestre/ano
- Top 5 músicas mais tocadas
- Músicas menos tocadas
- Filtros por período e tipo
- Distribuição por tonalidade e tipo (pasta/hinário)

### 4. Gráficos e Visualizações
- Dashboard com gráficos interativos
- Evolução de uso ao longo do tempo
- Distribuição das músicas mais tocadas
- Uso da biblioteca Recharts para visualizações

### 5. Geração de Imagem por Domingo
- Card visual com data, período e lista de músicas
- Design otimizado para redes sociais
- Download em formato PNG
- Baseado em `@vercel/og` ou similar

### 6. Pasta de Cifras
- Upload de arquivos de cifra para Supabase Storage
- Associação com músicas
- Controle de versões
- Marcação de versão principal

### 7. Autenticação e Permissões
- Autenticação via Supabase Auth
- Perfis: Admin, Usuário, Visualizador
- Row Level Security (RLS) para controle de acesso
- Políticas de segurança por tabela

### 8. Configurações do Sistema
- Nome da igreja e logo
- Horários padrão dos cultos
- Tema claro/escuro
- Idioma (pt-BR)

## 🛠️ Tecnologias

- **Frontend:** Next.js 14 (App Router), TypeScript, TailwindCSS
- **Backend:** Supabase (PostgreSQL, Auth, Storage, RLS)
- **UI Components:** Shadcn/ui inspired components
- **Gráficos:** Recharts
- **Ícones:** Lucide React
- **Formulários:** React Hook Form + Zod
- **Deploy:** Vercel

## 📁 Estrutura do Projeto

```
louvor.ipig/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Rotas de autenticação
│   ├── songs/             # Páginas de músicas
│   ├── setlists/          # Páginas de escalas
│   ├── stats/             # Páginas de estatísticas
│   ├── chords/            # Páginas de cifras
│   ├── settings/          # Páginas de configurações
│   ├── layout.tsx         # Layout principal
│   └── page.tsx           # Página inicial (dashboard)
├── components/            # Componentes React
│   ├── ui/               # Componentes de UI reutilizáveis
│   ├── sidebar.tsx       # Barra lateral de navegação
│   ├── auth-provider.tsx # Provider de autenticação
│   └── theme-provider.tsx # Provider de tema
├── lib/                   # Utilitários e configurações
│   ├── supabase.ts       # Cliente Supabase
│   └── utils.ts          # Funções utilitárias
├── types/                # Tipos TypeScript
├── db/                   # Scripts de banco de dados
│   └── schema.sql        # Schema completo do banco
├── hooks/                # Custom hooks
├── public/               # Arquivos estáticos
└── utils/                # Funções utilitárias
```

## 🗄️ Banco de Dados

### Tabelas Principais

1. **profiles** - Usuários do sistema
2. **songs** - Músicas e hinos
3. **setlists** - Cultos/domingos
4. **setlist_items** - Músicas em cada culto
5. **setlist_item_songs** - Músicas dentro de medleys
6. **chord_files** - Arquivos de cifra

### Views para Estatísticas

- **song_usage_stats** - Estatísticas de uso por música
- **monthly_stats** - Estatísticas mensais agregadas

### Segurança (RLS)

- Políticas por tabela baseadas em perfis de usuário
- Admin: acesso completo
- Usuário: criação/edição limitada
- Visualizador: apenas leitura

## 🚀 Como Executar

### Pré-requisitos
- Node.js 18+ e npm/yarn
- Conta no Supabase

### Passos

1. **Clone o repositório**
   ```bash
   git clone https://github.com/CuellarJonathan/louvor.ipig.git
   cd louvor.ipig
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente**
   ```bash
   cp .env.local.example .env.local
   ```
   Edite `.env.local` com suas credenciais do Supabase.

4. **Execute o schema SQL**
   - Acesse o dashboard do Supabase
   - Execute o conteúdo de `db/schema.sql` no SQL Editor

5. **Inicie o servidor de desenvolvimento**
   ```bash
   npm run dev
   ```

6. **Acesse a aplicação**
   - Abra http://localhost:3000 no navegador

## 📊 Status do Desenvolvimento

### ✅ Concluído
- [x] Estrutura do projeto Next.js
- [x] Configuração TypeScript + TailwindCSS
- [x] Schema completo do banco de dados
- [x] Componentes base de UI
- [x] Layout principal com sidebar
- [x] Sistema de autenticação (estrutura)
- [x] Páginas: Dashboard, Login, Músicas
- [x] Documentação e demonstração

### 🔄 Em Desenvolvimento
- [ ] Integração completa com Supabase
- [ ] Páginas de escalas (setlists)
- [ ] Estatísticas com gráficos
- [ ] Upload de cifras
- [ ] Geração de imagens
- [ ] Configurações do sistema

### 📋 Pendente
- [ ] Testes unitários e e2e
- [ ] Internacionalização (i18n)
- [ ] PWA (Progressive Web App)
- [ ] App mobile (React Native)

## 🔧 Configuração do Supabase

1. Crie um novo projeto no [Supabase](https://supabase.com)
2. Obtenha as credenciais (URL e anon key)
3. Configure as variáveis de ambiente:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon
   ```
4. Execute o schema SQL fornecido

## 📱 Responsividade

O sistema é totalmente responsivo, funcionando em:
- Desktop (layout com sidebar)
- Tablet (layout adaptativo)
- Mobile (menu hambúrguer)

## 🎨 Design System

- **Cores:** Sistema baseado em TailwindCSS com cores personalizadas
- **Tipografia:** Inter como fonte principal
- **Componentes:** Design consistente com acessibilidade
- **Temas:** Suporte a tema claro/escuro

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto é para uso interno do ministério de louvor da IPIG.

## 👥 Autores

- **Desenvolvimento:** Equipe de TI da IPIG
- **Design:** Ministério de Louvor IPIG
- **Coordenação:** Jonathan Cuellar

## 🙏 Agradecimentos

- Equipe do ministério de louvor da IPIG
- Comunidade Next.js e Supabase
- Todos os contribuidores

---

**Versão:** 1.0.0-beta  
**Última atualização:** Janeiro 2024  
**Status:** Em desenvolvimento ativo
