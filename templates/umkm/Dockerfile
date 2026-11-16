FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
RUN addgroup -g 10001 -S cmsrunner && \
    adduser -u 10001 -D -S -G cmsrunner cmsrunner && \
    mkdir -p /tmp/client_temp /tmp/proxy_temp /tmp/fastcgi_temp /tmp/uwsgi_temp /tmp/scgi_temp && \
    chown -R cmsrunner:cmsrunner /tmp /var/cache/nginx /var/log/nginx /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=builder /app/dist /usr/share/nginx/html
USER 10001
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
