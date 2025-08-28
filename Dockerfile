# Etapa 1: Imagem base para construção
FROM node:20-alpine AS builder

# Instalando Python para executar scripts .py
RUN apk add --no-cache python3 py3-pip

# Definindo o diretório de trabalho dentro do container
WORKDIR /app

# Copiando apenas os arquivos essenciais para instalar as dependências
COPY package.json package-lock.json ./

# Instalando todas as dependências (incluindo as de desenvolvimento)
RUN npm cache clean --force && npm install

# Copiando o restante dos arquivos para o diretório de trabalho
COPY . .
RUN mv .env.example .env

# Build do Next.js para o ambiente de produção
RUN npm run build

# Etapa 2: Imagem final para o ambiente de produção
FROM node:20-alpine AS production

# Instalando Python para executar scripts .py
RUN apk add --no-cache python3 py3-pip

# Definindo o diretório de trabalho dentro do container
WORKDIR /app

# Copiando apenas as dependências de produção e o build da aplicação
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/scripts ./scripts

# Variáveis de ambiente para o Next.js
ENV NODE_ENV=production
ENV PORT=5000

# Expõe a nova porta do Next.js
EXPOSE 5000

# Comando para iniciar o servidor Next.js no ambiente de produção
CMD ["npm", "start"]

