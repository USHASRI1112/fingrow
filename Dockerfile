FROM node:23-alpine3.20
WORKDIR /frontend
COPY ./package.json /frontend
RUN npm install
COPY . /frontend
EXPOSE 3030
CMD ["npm","start"]