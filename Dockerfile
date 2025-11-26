## Step 1: Build the application
FROM node:20.17.0 AS build

# Environment variables for build-time injection
ARG NG_PRODUCTION=false
ARG NG_IMAGE_BASE_URL=https://dev-admin-api.telecash.finance
ARG NG_BASE_URL=https://dev-admin-api.telecash.finance
ARG NG_SECRET_KEY=TELE_c@sh_123
ARG NG_KEY_ALGORITHM=AES

# Set environment variables for the build process
ENV NG_PRODUCTION=${NG_PRODUCTION}
ENV NG_IMAGE_BASE_URL=${NG_IMAGE_BASE_URL}
ENV NG_BASE_URL=${NG_BASE_URL}
ENV NG_SECRET_KEY=${NG_SECRET_KEY}
ENV NG_KEY_ALGORITHM=${NG_KEY_ALGORITHM}

RUN apt-get update && apt-get install -y git
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install --legacy-peer-deps

COPY . .
RUN npm run build-uat


### Step 2: Use NGINX image to serve the Angular app ###
FROM nginx:alpine
ENV TZ=Asia/Dhaka

COPY --from=build /app/dist/abg-admin-alpha/browser /usr/share/nginx/html
COPY --from=build /app/docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
