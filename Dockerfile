FROM nginx:1.27-alpine
RUN rm -rf /usr/share/nginx/html/*
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html loja.js /usr/share/nginx/html/darin/
COPY banners /usr/share/nginx/html/darin/banners
ARG VERSAO=local
RUN echo "$VERSAO" > /usr/share/nginx/html/darin/versao.txt \
 && chmod -R a+rX /usr/share/nginx/html /etc/nginx/conf.d \
 && nginx -t
EXPOSE 80
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO /dev/null http://127.0.0.1/darin/ || exit 1
