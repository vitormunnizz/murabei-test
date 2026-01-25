FROM node:20-alpine

WORKDIR /app

COPY codes/package*.json ./
RUN npm install

COPY codes .

RUN npm run build

EXPOSE 3000

CMD ["sh", "-c", "npm run start -- -H 0.0.0.0 -p 3000"]