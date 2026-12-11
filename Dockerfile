FROM mcr.microsoft.com/playwright:v1.66.0-noble
WORKDIR /qualityforge
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
CMD ["npm", "test"]
