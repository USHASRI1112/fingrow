FROM node:23-alpine3.20
WORKDIR /fingrow-frontend
COPY package.json .
RUN npm install
COPY . .
EXPOSE 3030
CMD ["npm","start"]