# Código completo. É a etapa que roda os testes.
FROM node:24-alpine AS testes
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
CMD ["npm", "test"]

FROM testes AS compilacao
RUN npm run build

# O nginx entrega os arquivos prontos e repassa /api para a API.
FROM nginx:1.29-alpine
ENV API_URL=http://api:3333
# Faz a imagem preencher NGINX_LOCAL_RESOLVERS, usado no nginx.conf.template.
ENV NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=compilacao /app/dist/catalogo-web/browser /usr/share/nginx/html
EXPOSE 80
