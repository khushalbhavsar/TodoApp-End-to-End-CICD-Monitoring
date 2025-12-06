FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
COPY package.json package-lock.json* ./
RUN npm install --production --silent || true

# Bundle app source
COPY . .

EXPOSE 8000
CMD [ "node", "index.js" ]
