FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package.json ./

# Install dependencies with strict peer deps disabled and clear cache
RUN npm install --legacy-peer-deps && npm cache clean --force

# Copy source code
COPY public ./public
COPY src ./src

# Expose port
EXPOSE 3000

# Run the app
CMD ["npm", "start"]
