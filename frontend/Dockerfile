FROM node:20-alpine

WORKDIR /app

COPY codes/package*.json ./
RUN npm install

COPY codes .

RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start"]