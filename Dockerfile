## Step 1: Build the application
FROM node:20.17.0 AS build
ARG APP_ENV=prod
RUN apt-get update && apt-get install -y git
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install --legacy-peer-deps

COPY . .
RUN rm -f src/environments/environment.*
COPY src/environments/env.${APP_ENV} src/environments/environment.ts
RUN cat src/environments/environment.ts
RUN npm run build


### Step 2: Use NGINX image to serve the Angular app ###
FROM nginx:alpine
ENV TZ=Asia/Dhaka

COPY --from=build /app/dist/lenden-wallet-admin /usr/share/nginx/html
RUN chmod 777 -R /usr/share/nginx/html/assets
COPY --from=build /app/docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
