# 🐳 Docker Deployment Guide - Todo App

This guide provides comprehensive instructions for deploying the Todo Node.js application using Docker and Docker Compose. Learn how to containerize, run, and manage the application in Docker environments.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Understanding the Dockerfile](#understanding-the-dockerfile)
3. [Building Docker Images](#building-docker-images)
4. [Running Containers](#running-containers)
5. [Docker Compose Deployment](#docker-compose-deployment)
6. [Container Management](#container-management)
7. [Docker Networking](#docker-networking)
8. [Volume Management](#volume-management)
9. [Multi-Stage Builds](#multi-stage-builds)
10. [Production Best Practices](#production-best-practices)
11. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software

- **Docker Engine**: Version 20.x or higher
- **Docker Compose**: Version 2.x or higher (included with Docker Desktop)
- **Git**: For cloning the repository

### Installation Guides

#### Install Docker on Ubuntu/Linux

```bash
# Update package index
sudo apt update

# Install prerequisites
sudo apt install -y apt-transport-https ca-certificates curl software-properties-common

# Add Docker's official GPG key
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# Add Docker repository
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Update package index again
sudo apt update

# Install Docker
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Verify installation
docker --version
docker compose version

# Add user to docker group (to run without sudo)
sudo usermod -aG docker $USER
newgrp docker

# Test Docker
docker run hello-world
```

#### Install Docker on macOS

```bash
# Download Docker Desktop from https://www.docker.com/products/docker-desktop

# Or using Homebrew
brew install --cask docker

# Start Docker Desktop
open /Applications/Docker.app

# Verify installation
docker --version
docker compose version
```

#### Install Docker on Windows

```powershell
# Download Docker Desktop from https://www.docker.com/products/docker-desktop

# Or using Chocolatey
choco install docker-desktop

# Verify installation (in PowerShell)
docker --version
docker compose version
```

---

## Understanding the Dockerfile

### Current Dockerfile Breakdown

```dockerfile
# Base image: Node.js 18 on Alpine Linux (lightweight)
FROM node:18-alpine

# Set working directory inside container
WORKDIR /usr/src/app

# Copy package files first (for better layer caching)
COPY package.json package-lock.json* ./

# Install production dependencies only
RUN npm install --production --silent || true

# Copy application source code
COPY . .

# Expose port 3000 for the application
EXPOSE 3000

# Start the application
CMD [ "node", "index.js" ]
```

### Why Alpine Linux?

- **Small Size**: ~5MB base image vs ~900MB for standard Node image
- **Security**: Minimal attack surface with fewer packages
- **Performance**: Faster image pulls and container startup
- **Production-Ready**: Suitable for production deployments

### Layer Caching Optimization

```dockerfile
# ✅ GOOD: Copy package files first
COPY package.json package-lock.json* ./
RUN npm install --production --silent
COPY . .

# ❌ BAD: Copy everything first
COPY . .
RUN npm install --production --silent
```

The good approach allows Docker to cache the npm install layer, speeding up subsequent builds when only code changes.

---

## Building Docker Images

### Basic Build

```bash
# Navigate to project directory
cd Todoapp-nodejs-devops-pipeline

# Build image with tag
docker build -t todoapp-nodejs .

# Build with specific tag version
docker build -t todoapp-nodejs:v1.0.0 .

# Build and tag as latest
docker build -t todoapp-nodejs:latest .
```

### Build with Build Arguments

```bash
# Build with custom Node version
docker build --build-arg NODE_VERSION=18 -t todoapp-nodejs .

# Build with no cache (fresh build)
docker build --no-cache -t todoapp-nodejs .

# Build with progress output
docker build --progress=plain -t todoapp-nodejs .
```

### Multi-Tag Build

```bash
# Build and create multiple tags
docker build -t todoapp-nodejs:latest \
             -t todoapp-nodejs:v1.0.0 \
             -t todoapp-nodejs:stable .
```

### View Built Images

```bash
# List all images
docker images

# List specific image
docker images todoapp-nodejs

# Show image details
docker image inspect todoapp-nodejs:latest

# Check image size
docker images todoapp-nodejs --format "{{.Repository}}:{{.Tag}} - {{.Size}}"
```

---

## Running Containers

### Basic Container Run

```bash
# Run container in detached mode
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  todoapp-nodejs:latest

# Run container in interactive mode (see logs)
docker run -it \
  --name todo-app \
  -p 3000:3000 \
  todoapp-nodejs:latest

# Run container with auto-remove (deletes after stop)
docker run -d \
  --rm \
  --name todo-app \
  -p 3000:3000 \
  todoapp-nodejs:latest
```

### Run with Environment Variables

```bash
# Single environment variable
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  -e NODE_ENV=production \
  todoapp-nodejs:latest

# Multiple environment variables
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  -e NODE_ENV=production \
  -e PORT=3000 \
  -e LOG_LEVEL=info \
  todoapp-nodejs:latest

# Using environment file
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  --env-file .env \
  todoapp-nodejs:latest
```

### Run with Resource Limits

```bash
# Limit CPU and memory
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  --memory="256m" \
  --cpus="0.5" \
  todoapp-nodejs:latest

# Set CPU shares (relative weight)
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  --cpu-shares=512 \
  todoapp-nodejs:latest
```

### Run with Restart Policies

```bash
# Always restart on failure
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  --restart=always \
  todoapp-nodejs:latest

# Restart unless manually stopped
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  --restart=unless-stopped \
  todoapp-nodejs:latest

# Restart on failure with max retries
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  --restart=on-failure:5 \
  todoapp-nodejs:latest
```

### Access the Application

```bash
# Test the application
curl http://localhost:3000

# Test API endpoints
curl http://localhost:3000/api/todos
curl http://localhost:3000/health

# Create a todo
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"text":"My first Docker todo"}'
```

---

## Docker Compose Deployment

### Understanding docker-compose.yml

```yaml
version: '3.8'

services:
  todo-app:
    # Build configuration
    build:
      context: .
      dockerfile: Dockerfile
    
    # Container name
    container_name: todo-node-app
    
    # Image name (for pushing to registry)
    image: khushalbhavsar/todoapp-nodejs:latest
    
    # Port mapping (host:container)
    ports:
      - "3000:3000"
    
    # Environment variables
    environment:
      - NODE_ENV=production
      - PORT=3000
    
    # Restart policy
    restart: unless-stopped
    
    # Network configuration
    networks:
      - todo-network
    
    # Health check
    healthcheck:
      test: ["CMD", "wget", "--quiet", "--tries=1", "--spider", "http://localhost:3000"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

# Network definition
networks:
  todo-network:
    driver: bridge
```

### Deploy with Docker Compose

```bash
# Start services in detached mode
docker compose up -d

# Start and rebuild images
docker compose up -d --build

# Start with logs in foreground
docker compose up

# Start specific service
docker compose up -d todo-app

# Scale service (run multiple instances)
docker compose up -d --scale todo-app=3
```

### Manage Docker Compose Services

```bash
# View running services
docker compose ps

# View all services (including stopped)
docker compose ps -a

# View service logs
docker compose logs

# Follow logs in real-time
docker compose logs -f

# View logs for specific service
docker compose logs -f todo-app

# View last 100 lines
docker compose logs --tail=100 todo-app
```

### Stop and Remove Services

```bash
# Stop services (keeps containers)
docker compose stop

# Start stopped services
docker compose start

# Restart services
docker compose restart

# Stop and remove containers
docker compose down

# Stop, remove containers, and remove volumes
docker compose down -v

# Stop, remove everything including images
docker compose down --rmi all -v
```

---

## Container Management

### View Running Containers

```bash
# List running containers
docker ps

# List all containers (including stopped)
docker ps -a

# List with specific format
docker ps --format "table {{.ID}}\t{{.Names}}\t{{.Status}}\t{{.Ports}}"

# List with size
docker ps -s
```

### Container Lifecycle

```bash
# Start a stopped container
docker start todo-app

# Stop a running container
docker stop todo-app

# Restart a container
docker restart todo-app

# Pause a container (freeze processes)
docker pause todo-app

# Unpause a container
docker unpause todo-app

# Kill a container (force stop)
docker kill todo-app

# Remove a container
docker rm todo-app

# Force remove a running container
docker rm -f todo-app
```

### View Container Logs

```bash
# View logs
docker logs todo-app

# Follow logs in real-time
docker logs -f todo-app

# View last 100 lines
docker logs --tail=100 todo-app

# View logs with timestamps
docker logs -t todo-app

# View logs since specific time
docker logs --since=1h todo-app
docker logs --since="2025-12-06T10:00:00" todo-app
```

### Execute Commands in Container

```bash
# Execute command in running container
docker exec todo-app ls -la

# Open interactive shell
docker exec -it todo-app sh

# Run command as specific user
docker exec -u node todo-app whoami

# Execute command with environment variable
docker exec -e DEBUG=true todo-app node -v
```

### Inspect Container

```bash
# View detailed container information
docker inspect todo-app

# Get specific information (IP address)
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' todo-app

# Get environment variables
docker inspect -f '{{.Config.Env}}' todo-app

# Get port mappings
docker inspect -f '{{.NetworkSettings.Ports}}' todo-app

# View container stats
docker stats todo-app

# View stats for all containers
docker stats
```

### Copy Files To/From Container

```bash
# Copy file from host to container
docker cp ./local-file.txt todo-app:/usr/src/app/

# Copy file from container to host
docker cp todo-app:/usr/src/app/logs.txt ./local-logs.txt

# Copy directory
docker cp ./config/ todo-app:/usr/src/app/config/
```

---

## Docker Networking

### Create Custom Network

```bash
# Create bridge network
docker network create todo-network

# Create network with specific subnet
docker network create \
  --driver bridge \
  --subnet=172.18.0.0/16 \
  --gateway=172.18.0.1 \
  todo-network

# List networks
docker network ls

# Inspect network
docker network inspect todo-network
```

### Run Container on Custom Network

```bash
# Run container on custom network
docker run -d \
  --name todo-app \
  --network todo-network \
  -p 3000:3000 \
  todoapp-nodejs:latest

# Connect existing container to network
docker network connect todo-network todo-app

# Disconnect from network
docker network disconnect todo-network todo-app
```

### Multi-Container Networking

```bash
# Run application container
docker run -d \
  --name todo-app \
  --network todo-network \
  -p 3000:3000 \
  todoapp-nodejs:latest

# Run database container (example)
docker run -d \
  --name todo-db \
  --network todo-network \
  -e POSTGRES_PASSWORD=secret \
  postgres:15-alpine

# Containers can communicate using container names
# From todo-app: connect to postgres://todo-db:5432
```

---

## Volume Management

### Create and Use Volumes

```bash
# Create named volume
docker volume create todo-data

# List volumes
docker volume ls

# Inspect volume
docker volume inspect todo-data

# Run container with volume
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  -v todo-data:/usr/src/app/data \
  todoapp-nodejs:latest
```

### Bind Mounts (Development)

```bash
# Mount current directory to container
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  -v $(pwd):/usr/src/app \
  -v /usr/src/app/node_modules \
  todoapp-nodejs:latest

# Windows PowerShell
docker run -d `
  --name todo-app `
  -p 3000:3000 `
  -v ${PWD}:/usr/src/app `
  -v /usr/src/app/node_modules `
  todoapp-nodejs:latest

# This enables live code reloading for development
```

### Volume Backup and Restore

```bash
# Backup volume data
docker run --rm \
  -v todo-data:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/todo-backup.tar.gz /data

# Restore volume data
docker run --rm \
  -v todo-data:/data \
  -v $(pwd):/backup \
  alpine tar xzf /backup/todo-backup.tar.gz -C /

# Remove volume
docker volume rm todo-data

# Remove all unused volumes
docker volume prune
```

---

## Multi-Stage Builds

### Optimized Production Dockerfile

```dockerfile
# Stage 1: Build dependencies
FROM node:18-alpine AS builder

WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./

# Install ALL dependencies (including dev)
RUN npm ci

# Copy source code
COPY . .

# Optional: Run tests
# RUN npm test

# Optional: Build step (for TypeScript, etc.)
# RUN npm run build

# Stage 2: Production image
FROM node:18-alpine

WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --production && \
    npm cache clean --force

# Copy built files from builder stage
COPY --from=builder /usr/src/app .

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    chown -R nodejs:nodejs /usr/src/app

# Switch to non-root user
USER nodejs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start application
CMD ["node", "index.js"]
```

### Build Multi-Stage Image

```bash
# Build the optimized image
docker build -f Dockerfile.production -t todoapp-nodejs:prod .

# Compare sizes
docker images todoapp-nodejs
```

---

## Production Best Practices

### 1. Use Specific Tags

```dockerfile
# ❌ BAD: Using latest tag
FROM node:latest

# ✅ GOOD: Using specific version
FROM node:18.19.0-alpine3.19
```

### 2. Run as Non-Root User

```dockerfile
# Create and use non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

USER nodejs
```

### 3. Minimize Layers

```dockerfile
# ❌ BAD: Multiple RUN commands
RUN apt-get update
RUN apt-get install -y curl
RUN apt-get install -y git

# ✅ GOOD: Combined RUN commands
RUN apt-get update && \
    apt-get install -y curl git && \
    rm -rf /var/lib/apt/lists/*
```

### 4. Use .dockerignore

Create `.dockerignore` file:

```
node_modules
npm-debug.log
.git
.gitignore
README.md
.env
.env.*
*.md
.vscode
.idea
coverage
.nyc_output
dist
build
```

### 5. Implement Health Checks

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:3000/health || exit 1
```

### 6. Use Environment Variables

```bash
# Create .env file
cat > .env <<EOF
NODE_ENV=production
PORT=3000
LOG_LEVEL=info
EOF

# Run with environment file
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  --env-file .env \
  todoapp-nodejs:latest
```

### 7. Implement Logging

```bash
# Configure logging driver
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  --log-driver=json-file \
  --log-opt max-size=10m \
  --log-opt max-file=3 \
  todoapp-nodejs:latest
```

---

## Docker Registry (Docker Hub)

### Push to Docker Hub

```bash
# Login to Docker Hub
docker login

# Tag image with Docker Hub username
docker tag todoapp-nodejs:latest khushalbhavsar/todoapp-nodejs:latest
docker tag todoapp-nodejs:latest khushalbhavsar/todoapp-nodejs:v1.0.0

# Push image to Docker Hub
docker push khushalbhavsar/todoapp-nodejs:latest
docker push khushalbhavsar/todoapp-nodejs:v1.0.0

# Logout
docker logout
```

### Pull from Docker Hub

```bash
# Pull specific tag
docker pull khushalbhavsar/todoapp-nodejs:latest

# Pull specific version
docker pull khushalbhavsar/todoapp-nodejs:v1.0.0

# Run pulled image
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  khushalbhavsar/todoapp-nodejs:latest
```

---

## Troubleshooting

### Issue 1: Container Exits Immediately

```bash
# Check container logs
docker logs todo-app

# Check exit code
docker inspect todo-app --format='{{.State.ExitCode}}'

# Run container interactively to debug
docker run -it todoapp-nodejs:latest sh
```

### Issue 2: Port Already in Use

```bash
# Find process using port 3000
lsof -i :3000  # Linux/Mac
netstat -ano | findstr :3000  # Windows

# Use different host port
docker run -d \
  --name todo-app \
  -p 3001:3000 \
  todoapp-nodejs:latest
```

### Issue 3: Cannot Connect to Container

```bash
# Check if container is running
docker ps

# Check port mappings
docker port todo-app

# Check container IP
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' todo-app

# Test from within container
docker exec todo-app wget -O- http://localhost:3000
```

### Issue 4: Build Errors

```bash
# Build with no cache
docker build --no-cache -t todoapp-nodejs .

# Build with detailed output
docker build --progress=plain -t todoapp-nodejs .

# Check Dockerfile syntax
docker build -t todoapp-nodejs . --dry-run
```

### Issue 5: High Memory Usage

```bash
# Check container stats
docker stats todo-app

# Set memory limit
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  --memory="256m" \
  --memory-swap="512m" \
  todoapp-nodejs:latest

# View memory details
docker inspect -f '{{.HostConfig.Memory}}' todo-app
```

### Issue 6: Permission Denied Errors

```bash
# Run as root (not recommended for production)
docker exec -it -u root todo-app sh

# Fix file permissions
docker exec -u root todo-app chown -R nodejs:nodejs /usr/src/app

# Build with proper user
# Add to Dockerfile:
# USER nodejs
```

---

## Cleanup Commands

### Remove Containers

```bash
# Remove specific container
docker rm todo-app

# Remove all stopped containers
docker container prune

# Remove all containers (including running)
docker rm -f $(docker ps -aq)
```

### Remove Images

```bash
# Remove specific image
docker rmi todoapp-nodejs:latest

# Remove unused images
docker image prune

# Remove all images
docker rmi $(docker images -q)

# Remove dangling images (untagged)
docker image prune -a
```

### Remove Everything

```bash
# Remove all stopped containers, unused networks, dangling images, and build cache
docker system prune

# Remove everything including unused images and volumes
docker system prune -a --volumes

# View disk usage
docker system df
```

---

## Development Workflow

### Development Environment

```bash
# Run with live reload (nodemon)
docker run -d \
  --name todo-dev \
  -p 3000:3000 \
  -v $(pwd):/usr/src/app \
  -v /usr/src/app/node_modules \
  -e NODE_ENV=development \
  todoapp-nodejs:latest npm run dev
```

### Docker Compose for Development

Create `docker-compose.dev.yml`:

```yaml
version: '3.8'

services:
  todo-app:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: todo-dev
    ports:
      - "3000:3000"
    volumes:
      - .:/usr/src/app
      - /usr/src/app/node_modules
    environment:
      - NODE_ENV=development
      - PORT=3000
    command: npm run dev
    networks:
      - dev-network

networks:
  dev-network:
    driver: bridge
```

```bash
# Start development environment
docker compose -f docker-compose.dev.yml up

# Rebuild and start
docker compose -f docker-compose.dev.yml up --build
```

---

## Monitoring and Debugging

### Real-Time Monitoring

```bash
# Monitor container stats
docker stats todo-app

# Monitor all containers
docker stats

# View container processes
docker top todo-app

# View container events
docker events --filter container=todo-app
```

### Debug Container

```bash
# Access container shell
docker exec -it todo-app sh

# View running processes
docker exec todo-app ps aux

# Check network connectivity
docker exec todo-app ping google.com

# View environment variables
docker exec todo-app env

# Test application endpoint
docker exec todo-app wget -O- http://localhost:3000/health
```

---

## Security Best Practices

### 1. Scan Images for Vulnerabilities

```bash
# Scan image with Docker Scout
docker scout cve todoapp-nodejs:latest

# Or use Trivy
docker run aquasec/trivy image todoapp-nodejs:latest
```

### 2. Use Read-Only Root Filesystem

```bash
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  --read-only \
  --tmpfs /tmp \
  todoapp-nodejs:latest
```

### 3. Drop Capabilities

```bash
docker run -d \
  --name todo-app \
  -p 3000:3000 \
  --cap-drop=ALL \
  --cap-add=NET_BIND_SERVICE \
  todoapp-nodejs:latest
```

### 4. Use Secrets

```bash
# Create secret
echo "my-secret-password" | docker secret create db_password -

# Use in service (Swarm mode)
docker service create \
  --name todo-app \
  --secret db_password \
  -p 3000:3000 \
  todoapp-nodejs:latest
```

---

## Useful Commands Reference

```bash
# Build
docker build -t todoapp-nodejs .

# Run
docker run -d --name todo-app -p 3000:3000 todoapp-nodejs

# Logs
docker logs -f todo-app

# Shell access
docker exec -it todo-app sh

# Stop
docker stop todo-app

# Remove
docker rm todo-app

# Docker Compose
docker compose up -d
docker compose down
docker compose logs -f

# Cleanup
docker system prune -a
```

---

## Next Steps

- ✅ Deploy with Docker Compose for easy management
- ✅ Set up Docker Swarm for orchestration
- ✅ Implement CI/CD with Jenkins (see [COMPLETE-DEPLOYMENT-GUIDE.md](COMPLETE-DEPLOYMENT-GUIDE.md))
- ✅ Migrate to Kubernetes (see [K8S-DEPLOYMENT-GUIDE.md](K8S-DEPLOYMENT-GUIDE.md))
- ✅ Add database integration with persistent volumes
- ✅ Implement monitoring with Prometheus and Grafana

---

**Happy Dockerizing! 🐳**

**Author:** Khushal Bhavsar  
**Repository:** [Todoapp-nodejs-devops-pipeline](https://github.com/khushalbhavsar/Todoapp-nodejs-devops-pipeline)  
**Last Updated:** December 2025
