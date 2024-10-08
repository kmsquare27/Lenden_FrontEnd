#FROM node:18-alpine as build
#WORKDIR /usr/src/app
#
#RUN npm install -g @angular/cli
#
#COPY ./package.json .
#RUN npm install
#COPY . .
#
#RUN npm run build-k8s


FROM nginx:latest
COPY ./dist/abg-admin-k8s/ /usr/share/nginx/html/
COPY ./docker/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
