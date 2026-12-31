# Common build stage
FROM node:21.6.2-bullseye

# Create app directory
RUN mkdir -p /app
RUN mkdir -p /app/tset-sharedlib
RUN mkdir -p /app/kindredly-server-personal

WORKDIR /app

RUN npm install -g npm@10.5.0

# Fixed versions: the server runs through ts-node, which cannot use TypeScript 7, and an
# install without a version brings that in.
RUN npm install -g typescript@5.8.2 ts-node@10.9.2 tsconfig-paths@4.2.0 knex@3.1.0 cross-env@7.0.3 nodemon@3.1.9

# Shared Deps and code build
COPY tset-sharedlib /app/tset-sharedlib
WORKDIR /app/tset-sharedlib
RUN npm install --production=false
RUN chown -R 1000:1000 "/root/.npm"
RUN npm run build

# Server Deps
COPY kindredly-server-personal/package.json kindredly-server-personal/package-lock.json* /app/kindredly-server-personal/
WORKDIR /app/kindredly-server-personal
RUN npm install --production=false
RUN chown -R 1000:1000 "/root/.npm"

# Server code build
COPY kindredly-server-personal /app/kindredly-server-personal
RUN npm run build


# ENV NODE_ENV production
ARG NODE_ENV production
ENV NODE_ENV $NODE_ENV


EXPOSE 3000

# Start the application based on NODE_ENV
# CMD ["node", "dist/server.js"]; \
CMD if [ "$NODE_ENV" = "development" ]; then \
      echo "DEV MODE"; \
      npm run dev; \
    else \
        node dist/server.js; \
    fi


