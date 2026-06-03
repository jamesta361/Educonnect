# Étape 1 : Build de l'application React
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Étape 2 : Serveur de production Nginx
FROM nginx:alpine
# Copie de la configuration personnalisée
COPY nginx.conf /etc/nginx/conf.d/default.conf

# ICI : On copie le dossier contenant les certificats SSL dans le conteneur Nginx
COPY nginx-ssl /etc/nginx/ssl

# Copie des fichiers buildés de React
COPY --from=build /app/dist /usr/share/nginx/html

# On expose désormais le port 443 (le port standard pour le HTTPS)
EXPOSE 443 80
CMD ["nginx", "-g", "daemon off;"]