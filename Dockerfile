# FROM 18.20.5-alpine3.20 as build
# WORKDIR /usr/src/app
# RUN npm install -g @angular/cli@14.2.12

# COPY ./package.json .
# RUN npm install
# COPY . .

# #RUN npm run build-k8s


# FROM nginx:latest
# COPY ./dist/abg-admin-k8s/ /usr/share/nginx/html/
# COPY ./docker/nginx.conf /etc/nginx/conf.d/default.conf
# EXPOSE 80
# CMD ["nginx", "-g", "daemon off;"]

# --------------------------------------------------------

# Step 1: Use Node.js image for building the Angular app
FROM node:20.17.0 AS build
ARG APP_ENV=alpha
RUN apt-get update && apt-get install -y git
# Set the working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json
COPY package.json package-lock.json ./

# Install dependencies
RUN npm install -g @angular/cli@15.0.4
RUN npm install --legacy-peer-deps
# RUN npm install --force

# Copy the rest of the application files
COPY . .
RUN rm -f src/environments/environment.*
COPY src/environments/env.${APP_ENV} src/environments/environment.ts
RUN cat src/environments/environment.ts

# Build the Angular app
RUN ng build

# Step 2: Use NGINX image to serve the Angular app
# FROM nginx:alpine
FROM nginx:alpine

# Copy built Angular app from the build stage
COPY --from=build /app/dist/bs-wallet-admin /usr/share/nginx/html
COPY --from=build /app/docker/nginx.conf /etc/nginx/conf.d/default.conf

# Copy custom NGINX configuration if needed (optional)
# COPY nginx.conf /etc/nginx/nginx.conf

# Expose port 80
EXPOSE 80

# Start NGINX server
CMD ["nginx", "-g", "daemon off;"]
