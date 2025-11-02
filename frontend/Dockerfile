# frontend/Dockerfile
FROM node:20-alpine

WORKDIR /app

# Add permissions for node user
RUN mkdir -p /app/node_modules && chown -R node:node /app

# Switch to non-root user
USER node

# Install dependencies
COPY --chown=node:node package*.json ./
RUN npm install

# Copy source
COPY --chown=node:node . .

EXPOSE 5173

CMD ["npm", "run", "dev"]