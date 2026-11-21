# Sitio estático de Post Human Technologies servido con nginx
FROM nginx:1.27-alpine
COPY index.html favicon.ico /usr/share/nginx/html/
COPY css /usr/share/nginx/html/css
COPY js /usr/share/nginx/html/js
COPY assets /usr/share/nginx/html/assets
COPY plantillas /usr/share/nginx/html/plantillas
EXPOSE 80
