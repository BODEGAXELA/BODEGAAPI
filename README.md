# API-BODEGAS-DDRISS
API para la gestión del inventario en las bodegas del Área de Salud de Quetzaltenango
---
## 👨‍💻 Autores

| Nombre              | Rol               |                                                              
|---------------------|------------------|
| Sebastián Rocop     | Backend Developer |                    
| Constanza Cifuentes | Backend Developer |                   
| Jose Lopez          | Frontend Developer |                      


## Requisitos
- Una base de datos **MYSQL** (local o en Docker
- [Node.js](https://nodejs.org/) >= 18
- [npm](https://www.npmjs.com/) o [yarn](https://yarnpkg.com/)
- [Docker](https://www.docker.com/)


---

## Variables de entorno

Crea un archivo `.env` en la raíz del proyecto con el siguiente contenido:

```env
# === ENTORNO ===
NODE_ENV=development
PROTOCOL=http
HOST=localhost
PORT=3000
API_PREFIX=api

# === BASE DE DATOS ===
DB_HOST=localhost
DB_PORT=3306
DB_USER=
DB_PASSWORD=
DB_NAME=db_ddriss
DB_NAME_TEST=
DB_NAME_PROD=

# === LOGS Y DEBUG ===
LOG_LEVEL=debug                         # niveles: error, warn, info, debug

# === CORS ===
CORS_ORIGIN=

# === APP CONFIG ===
APP_NAME=ddriss_quetgo
APP_VERSION=0.0.1
````
---
## Bases de Datos
Para inicializar la base de datos, ejecute el script ubicado en la carpeta SQL llamado `V1.0__init_schema` en una base de datos llamada db_ddriss. Puede crear la base de datos y ejecutar el script con los siguientes comandos:
````sql
CREATE DATABASE db_ddriss;
USE db_ddriss;
SOURCE ruta/al/archivo/script.sql;
````


## Proceso de instalación y ejecución
````
- npm install
- npm run dev
````  
hola