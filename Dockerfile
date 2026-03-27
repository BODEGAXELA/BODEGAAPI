# Imagen base
FROM node:18-alpine

# Instala herramientas necesarias para compilar dependencias nativas
RUN apk add --no-cache python3 make g++

# Establece directorio de trabajo
WORKDIR /usr/src/app

# Copia archivos de definición de dependencias
COPY package*.json ./

# Instala todas las dependencias (producción)
RUN npm install

# Copia el resto del código
COPY . .

# Expone el puerto de la app
EXPOSE 3000

# Comando de inicio
CMD ["node", "app.js"]