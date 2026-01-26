# Use the official Node.js 20 Alpine image as the base
FROM node:20-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json for dependency installation
COPY codes/package*.json ./

# Install project dependencies
RUN npm install

# Copy the application source code into the container
COPY codes .

# Build-time argument for backend API URL
ARG BACKEND_URL

# Set backend API URL as an environment variable
ENV BACKEND_URL=$BACKEND_URL

# Build the Next.js application
RUN npm run build

# Expose the port used by the Next.js server
EXPOSE 3000

# Start the Next.js app listening on all interfaces
CMD ["sh", "-c", "npm run start -- -H 0.0.0.0 -p 3000"]