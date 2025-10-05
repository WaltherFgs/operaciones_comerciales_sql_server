# Stage 1: Build - Compila la aplicación de Angular
FROM node:20-alpine AS build
WORKDIR /app

# Copia los archivos de definición de paquetes
COPY package.json package-lock.json ./

# Instala las dependencias de npm incluyendo Angular CLI globalmente
RUN npm install -g @angular/cli
RUN npm install

# Copia el resto del código fuente del frontend
COPY . ./

# Construye la aplicación para Docker
RUN ng build --configuration docker

# Stage 2: Serve - Sirve la aplicación con Nginx
FROM nginx:alpine

# Copia los archivos de la aplicación compilada desde la etapa anterior
COPY --from=build /app/dist/ComercioExteriorFrontend/browser/ /usr/share/nginx/html/

# Copia el archivo de configuración personalizado de Nginx
COPY nginx.conf /etc/nginx/nginx.conf

# Expone el puerto 80
EXPOSE 80

# Comando para iniciar Nginx
CMD ["nginx", "-g", "daemon off;"]