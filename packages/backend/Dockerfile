FROM --platform=linux/amd64 node:20-alpine

RUN apk add --no-cache wget python3 make g++

WORKDIR /app

COPY package*.json ./
RUN npm config set registry https://registry.npmjs.org/ && \
    npm cache clean --force && \
    npm install --legacy-peer-deps --force

COPY tsconfig.json ./
COPY src ./src

EXPOSE 4000

ENV NODE_OPTIONS="--max-old-space-size=512"

CMD ["npm", "run", "dev"]