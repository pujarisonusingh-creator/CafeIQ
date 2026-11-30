FROM node:22-alpine AS build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
COPY datasets /app/datasets
RUN npm run build

FROM nginx:1.27-alpine
COPY deploy/nginx.conf.template /deploy/nginx.conf.template
COPY deploy/start-nginx.sh /start-nginx.sh
COPY --from=build /app/frontend/dist /usr/share/nginx/html
RUN sed -i 's/\r$//' /start-nginx.sh && chmod +x /start-nginx.sh \
  && rm -f /etc/nginx/conf.d/default.conf
ENV PORT=10000
EXPOSE 10000
ENTRYPOINT ["/start-nginx.sh"]
