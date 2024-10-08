FROM node:18-alpine as build
WORKDIR /usr/src/app

RUN npm install -g @angular/cli

COPY ./package.json .
RUN npm install
COPY . .
ARG PROFILE
ENV PROFILE $PROFILE

RUN echo "Environment: ${PROFILE}"
RUN npm run build-${PROFILE}

### STAGE 2: Run ###
FROM nginx:1.15.8-alpine

COPY --from=builder /usr/src/app/dist/abg-admin-${PROFILE}/ /usr/share/nginx/html
COPY --from=builder /usr/src/app/docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
# RUN npm run build-prod

# FROM nginx as runtime
# COPY --from=build /app/dist/abg-admin-prod /usr/share/nginx/html
