FROM node:20-alpine
WORKDIR /usr/src/app

RUN apk add --no-cache bash

COPY package*.json ./

# Instalar Angular CLI + dependencias compatibles con Angular 18
RUN npm install -g @angular/cli@18.2.6 && \
    npm install bootstrap@5.3.3 @ng-bootstrap/ng-bootstrap@17.0.0 @popperjs/core --legacy-peer-deps && \
    npm install

COPY . .

EXPOSE 4200
CMD ["ng", "serve", "--host", "0.0.0.0", "--poll=2000"]

