FROM node:24-alpine AS base
# O Prisma precisa do OpenSSL para falar com o banco.
RUN apk add --no-cache openssl
ENV NPM_CONFIG_UPDATE_NOTIFIER=false
WORKDIR /app

# Código completo, com as dependências de desenvolvimento. É a etapa que roda os testes.
FROM base AS testes
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci
COPY . .
CMD ["npm", "test"]

FROM testes AS compilacao
RUN npm run build

# Imagem final: só o necessário para rodar.
FROM base
ENV NODE_ENV=production
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci --omit=dev && npx prisma generate
COPY --from=compilacao /app/dist ./dist
USER node
EXPOSE 3333
# Cria ou atualiza as tabelas, carrega os produtos se o banco estiver vazio e liga a API.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/seed/seed.js && exec node dist/server.js"]
