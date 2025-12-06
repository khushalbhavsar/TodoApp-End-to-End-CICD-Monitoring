# 🎯 DevOps Interview Questions - Todo App Project

This document contains comprehensive interview questions and answers related to the Todo App DevOps Pipeline project, covering Node.js, Docker, Kubernetes, Jenkins, and AWS.

## 📋 Table of Contents

1. [Node.js & Application Questions](#nodejs--application-questions)
2. [Docker Questions](#docker-questions)
3. [Kubernetes Questions](#kubernetes-questions)
4. [Jenkins & CI/CD Questions](#jenkins--cicd-questions)
5. [AWS & Cloud Questions](#aws--cloud-questions)
6. [DevOps General Questions](#devops-general-questions)
7. [Scenario-Based Questions](#scenario-based-questions)
8. [Troubleshooting Questions](#troubleshooting-questions)

---

## Node.js & Application Questions

### Q1: Explain the architecture of your Node.js Todo application.

**Answer:**
The Todo application follows a simple RESTful API architecture:

- **Backend Framework**: Express.js for handling HTTP requests
- **Data Storage**: In-memory array (no database for simplicity)
- **Frontend**: Static HTML/CSS/JavaScript served from `public` directory
- **API Endpoints**: 
  - `GET /api/todos` - Fetch all todos
  - `POST /api/todos` - Create new todo
  - `PUT /api/todos/:id` - Update todo
  - `DELETE /api/todos/:id` - Delete todo
- **Health Check**: `/health` endpoint for monitoring
- **CORS**: Enabled for cross-origin requests
- **Port**: Runs on port 3000 (configurable via PORT env variable)

### Q2: Why did you use Express.js for this application?

**Answer:**
- **Lightweight & Fast**: Minimal overhead, suitable for microservices
- **Middleware Support**: Easy to add CORS, body-parser, logging
- **Large Ecosystem**: Extensive npm packages available
- **Simple Routing**: Clean and intuitive API routing
- **Production-Ready**: Battle-tested in production environments
- **Easy to Containerize**: Works well with Docker

### Q3: What is the purpose of body-parser middleware?

**Answer:**
`body-parser` middleware parses incoming request bodies and makes the data available under `req.body`. It's essential for:
- Parsing JSON payloads from POST/PUT requests
- Converting request body to JavaScript objects
- Supporting different content types (JSON, URL-encoded)

In our app:
```javascript
app.use(bodyParser.json());
```
This allows us to receive JSON data when creating/updating todos.

### Q4: How would you add database persistence to this application?

**Answer:**
To add persistence, I would:

1. **Choose a Database**: MongoDB (NoSQL) or PostgreSQL (SQL)
2. **Add Dependencies**: 
   ```bash
   npm install mongoose  # For MongoDB
   # OR
   npm install pg        # For PostgreSQL
   ```
3. **Create Models**: Define Todo schema
4. **Update Routes**: Replace array operations with database queries
5. **Environment Variables**: Store connection strings
6. **Docker Compose**: Add database service
7. **Kubernetes**: Add StatefulSet for database

Example with MongoDB:
```javascript
const mongoose = require('mongoose');
const Todo = mongoose.model('Todo', {
  text: String,
  done: Boolean
});

// Replace array with database
app.get('/api/todos', async (req, res) => {
  const todos = await Todo.find();
  res.json(todos);
});
```

### Q5: How do you handle errors in the application?

**Answer:**
Current implementation has basic error handling:

```javascript
// Error handling for missing fields
if (!text) return res.status(400).json({ error: 'text is required' });

// Error handling for not found
if (idx === -1) return res.status(404).json({ error: 'not found' });
```

For production, I would add:
- **Global Error Handler**: Catch all errors
- **Logging**: Winston or Morgan for error logs
- **Validation**: Input validation with Joi or express-validator
- **Try-Catch**: Wrap async operations
- **Error Monitoring**: Sentry or New Relic

---

## Docker Questions

### Q6: Explain the Dockerfile used in this project.

**Answer:**
```dockerfile
FROM node:18-alpine          # Base image (lightweight)
WORKDIR /usr/src/app         # Set working directory
COPY package*.json ./        # Copy dependency files first
RUN npm install --production # Install production dependencies
COPY . .                     # Copy application code
EXPOSE 3000                  # Document exposed port
CMD ["node", "index.js"]     # Start command
```

**Key Points**:
- **Alpine Linux**: Reduces image size (5MB vs 900MB)
- **Layer Caching**: Copying package.json first optimizes builds
- **Production Mode**: Only installs necessary dependencies
- **Non-root User**: Should be added for security

### Q7: What is the difference between CMD and ENTRYPOINT?

**Answer:**

| Feature | CMD | ENTRYPOINT |
|---------|-----|------------|
| **Purpose** | Default command/args | Main executable |
| **Override** | Easily overridden | Harder to override |
| **Usage** | Flexible defaults | Fixed executable |

**Example:**
```dockerfile
# CMD - can be overridden
CMD ["node", "index.js"]
docker run myapp node server.js  # Overrides CMD

# ENTRYPOINT - fixed executable
ENTRYPOINT ["node"]
CMD ["index.js"]
docker run myapp server.js  # Runs: node server.js
```

### Q8: How do you reduce Docker image size?

**Answer:**

1. **Use Alpine Base Images**:
   ```dockerfile
   FROM node:18-alpine  # Instead of node:18
   ```

2. **Multi-Stage Builds**:
   ```dockerfile
   FROM node:18 AS builder
   RUN npm install
   
   FROM node:18-alpine
   COPY --from=builder /app/node_modules ./node_modules
   ```

3. **Remove Dev Dependencies**:
   ```dockerfile
   RUN npm install --production
   ```

4. **Use .dockerignore**:
   ```
   node_modules
   .git
   *.md
   ```

5. **Combine RUN Commands**:
   ```dockerfile
   RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*
   ```

### Q9: Explain Docker networking in this project.

**Answer:**

The project uses **bridge networking**:

```yaml
networks:
  todo-network:
    driver: bridge
```

**Bridge Network Benefits**:
- **Isolation**: Containers on same network can communicate
- **DNS Resolution**: Containers resolve each other by name
- **Security**: Isolated from host network
- **Port Mapping**: Map container ports to host ports

**Communication**:
- Containers communicate using service names
- Example: If we add database, app connects to `postgres://todo-db:5432`

### Q10: What is Docker Compose and why use it?

**Answer:**

Docker Compose is a tool for defining and running multi-container applications.

**Benefits**:
- **Single Configuration File**: Define all services in `docker-compose.yml`
- **Service Dependencies**: Control startup order
- **Environment Management**: Separate dev/prod configs
- **Volume Management**: Persistent data handling
- **Network Isolation**: Automatic network creation
- **Easy Commands**: `docker compose up/down`

**Example**:
```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
  db:
    image: postgres
    environment:
      POSTGRES_PASSWORD: secret
```

One command deploys everything: `docker compose up -d`

---

## Kubernetes Questions

### Q11: Why Kubernetes over Docker alone?

**Answer:**

| Feature | Docker | Kubernetes |
|---------|--------|------------|
| **Orchestration** | Manual | Automatic |
| **Scaling** | Manual commands | Auto-scaling (HPA) |
| **Load Balancing** | Manual setup | Built-in Services |
| **Self-Healing** | No | Yes (restarts failed pods) |
| **Rolling Updates** | Manual | Declarative rollouts |
| **Service Discovery** | Manual | Automatic DNS |
| **Health Checks** | Basic | Liveness + Readiness |

**Kubernetes is needed for**:
- Production workloads requiring high availability
- Auto-scaling based on metrics
- Zero-downtime deployments
- Multi-node cluster management

### Q12: Explain the Kubernetes resources used in this project.

**Answer:**

**1. Namespace** (`namespace.yaml`):
```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: todoapp
```
- Provides logical isolation
- Separates resources from other applications

**2. Deployment** (`deployment.yaml`):
```yaml
replicas: 3
containers:
  - name: todoapp
    image: khushalbhavsar/todoapp-nodejs:latest
```
- Manages 3 pod replicas for high availability
- Handles rolling updates and rollbacks
- Defines resource limits and health checks

**3. Service** (`service.yaml`):
```yaml
type: LoadBalancer
ports:
  - port: 80
    targetPort: 3000
```
- Exposes application to external traffic
- Load balances across all pods
- Provides stable IP and DNS

**4. ConfigMap** (`configmap.yaml`):
```yaml
data:
  NODE_ENV: "production"
  PORT: "3000"
```
- Stores non-sensitive configuration
- Decouples config from image

**5. HPA** (`hpa.yaml`):
```yaml
minReplicas: 3
maxReplicas: 10
targetCPUUtilizationPercentage: 70
```
- Auto-scales based on CPU/memory
- Maintains performance under load

### Q13: What is the difference between Deployment and StatefulSet?

**Answer:**

| Feature | Deployment | StatefulSet |
|---------|------------|-------------|
| **Use Case** | Stateless apps | Stateful apps |
| **Pod Identity** | Random names | Ordered, stable names |
| **Storage** | Shared | Per-pod persistent |
| **Scaling** | Parallel | Sequential |
| **Examples** | Web apps, APIs | Databases, Kafka |

**Our Todo App uses Deployment** because:
- It's stateless (no data persistence currently)
- Pods are interchangeable
- Can scale up/down quickly

**When to use StatefulSet**:
- When adding database (PostgreSQL, MongoDB)
- Requires persistent storage per pod
- Need stable network identities

### Q14: Explain Kubernetes health checks in your deployment.

**Answer:**

**Liveness Probe**:
```yaml
livenessProbe:
  httpGet:
    path: /
    port: 3000
  initialDelaySeconds: 30
  periodSeconds: 10
```
- **Purpose**: Check if container is alive
- **Action on Failure**: Restarts the pod
- **Prevents**: Deadlocked/hung containers

**Readiness Probe**:
```yaml
readinessProbe:
  httpGet:
    path: /
    port: 3000
  initialDelaySeconds: 15
```
- **Purpose**: Check if pod is ready for traffic
- **Action on Failure**: Removes from service endpoints
- **Prevents**: Sending traffic to unready pods

**Best Practice**: Add dedicated `/health` endpoint:
```javascript
app.get('/health', (req, res) => res.send('OK'));
```

### Q15: How does Horizontal Pod Autoscaler (HPA) work?

**Answer:**

**HPA Configuration**:
```yaml
minReplicas: 3
maxReplicas: 10
metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

**How it works**:
1. **Metrics Server** collects CPU/memory from pods
2. **HPA Controller** checks metrics every 15 seconds (default)
3. **Calculate Desired Replicas**:
   ```
   desiredReplicas = ceil[currentReplicas * (currentMetric / targetMetric)]
   ```
4. **Scale Up/Down**: Adjusts deployment replicas
5. **Cooldown**: Waits before next scaling operation

**Example**:
- Current: 3 pods, 90% CPU
- Target: 70% CPU
- Calculation: 3 * (90/70) = 3.85 → 4 pods
- Action: Scale to 4 pods

### Q16: What is a Kubernetes Service and its types?

**Answer:**

**Service** provides stable networking for pods.

**Types**:

1. **ClusterIP** (Default):
   ```yaml
   type: ClusterIP
   ```
   - Internal cluster access only
   - Not accessible from outside

2. **NodePort**:
   ```yaml
   type: NodePort
   port: 80
   nodePort: 30001
   ```
   - Exposes on each node's IP at static port
   - Range: 30000-32767

3. **LoadBalancer** (Used in our project):
   ```yaml
   type: LoadBalancer
   port: 80
   targetPort: 3000
   ```
   - Creates external load balancer (AWS ELB, GCP LB)
   - Provides external IP
   - Best for production

4. **ExternalName**:
   ```yaml
   type: ExternalName
   externalName: external-service.example.com
   ```
   - Maps to external DNS name

---

## Jenkins & CI/CD Questions

### Q17: Explain the Jenkins pipeline stages in your project.

**Answer:**

**Pipeline Overview**:

1. **Code Clone**:
   ```groovy
   git url: "${GIT_REPO}", branch: "${GIT_BRANCH}"
   ```
   - Pulls latest code from GitHub
   - Ensures fresh codebase for each build

2. **Code Build & Test**:
   ```groovy
   docker build -t ${DOCKER_IMAGE}:${BUILD_NUMBER} .
   docker tag ${DOCKER_IMAGE}:${BUILD_NUMBER} ${DOCKER_IMAGE}:latest
   ```
   - Builds Docker image
   - Tags with build number for versioning
   - Creates 'latest' tag

3. **Push to DockerHub**:
   ```groovy
   docker login -u $DOCKER_USER --password-stdin
   docker push $DOCKER_USER/${DOCKER_IMAGE}:${BUILD_NUMBER}
   ```
   - Authenticates with Docker Hub
   - Pushes versioned and latest images
   - Makes images available for deployment

4. **Deploy**:
   ```groovy
   kubectl apply -f k8s/
   kubectl rollout status deployment/${K8S_DEPLOYMENT}
   ```
   - Applies Kubernetes manifests
   - Waits for successful rollout
   - Verifies deployment

### Q18: What are Jenkins credentials and how do you use them?

**Answer:**

**Credentials** store sensitive information securely.

**Types**:
- **Username/Password**: Docker Hub, GitHub
- **Secret Text**: API tokens
- **SSH Keys**: Git repositories
- **Secret Files**: Kubeconfig, certificates

**Usage in Pipeline**:
```groovy
withCredentials([usernamePassword(
    credentialsId: "docker-hub-cred",
    usernameVariable: "DOCKER_USER", 
    passwordVariable: "DOCKER_PASS")]) {
    sh """
        echo \$DOCKER_PASS | docker login -u \$DOCKER_USER --password-stdin
    """
}
```

**Benefits**:
- **Security**: Credentials encrypted at rest
- **Centralized**: Managed in one place
- **Audit**: Track credential usage
- **No Hardcoding**: Keep secrets out of code

### Q19: What is the difference between Declarative and Scripted Jenkins Pipeline?

**Answer:**

**Declarative Pipeline** (Used in our project):
```groovy
pipeline {
    agent any
    stages {
        stage('Build') {
            steps {
                sh 'docker build -t myapp .'
            }
        }
    }
}
```
- **Structured**: Fixed syntax
- **Easier**: Simpler for beginners
- **Validation**: Pre-execution validation
- **Best Practice**: Recommended by Jenkins

**Scripted Pipeline**:
```groovy
node {
    stage('Build') {
        sh 'docker build -t myapp .'
    }
}
```
- **Flexible**: Full Groovy power
- **Complex**: More programming needed
- **Legacy**: Older syntax

### Q20: How do you implement rollback in your CI/CD pipeline?

**Answer:**

**Kubernetes Rollback**:
```groovy
stage('Deploy') {
    steps {
        script {
            def rollout = sh(
                script: "kubectl rollout status deployment/${K8S_DEPLOYMENT}",
                returnStatus: true
            )
            if (rollout != 0) {
                sh "kubectl rollout undo deployment/${K8S_DEPLOYMENT}"
                error("Deployment failed, rolled back")
            }
        }
    }
}
```

**Manual Rollback**:
```bash
# View rollout history
kubectl rollout history deployment/todoapp-deployment -n todoapp

# Rollback to previous version
kubectl rollout undo deployment/todoapp-deployment -n todoapp

# Rollback to specific revision
kubectl rollout undo deployment/todoapp-deployment --to-revision=2 -n todoapp
```

**Docker Image Rollback**:
```bash
# Use previous image tag
kubectl set image deployment/todoapp-deployment \
  todoapp=khushalbhavsar/todoapp-nodejs:v1.0.0 -n todoapp
```

### Q21: What are Jenkins webhooks and how do they work?

**Answer:**

**Webhook** allows GitHub to trigger Jenkins builds automatically.

**Setup**:

1. **In GitHub**:
   - Repository → Settings → Webhooks
   - Payload URL: `http://jenkins-server:8080/github-webhook/`
   - Content type: `application/json`
   - Events: Push events

2. **In Jenkins**:
   - Job Configuration → Build Triggers
   - ✅ "GitHub hook trigger for GITScm polling"

**Flow**:
1. Developer pushes code to GitHub
2. GitHub sends HTTP POST to Jenkins webhook
3. Jenkins receives notification
4. Jenkins triggers pipeline build
5. Pipeline executes (build, test, deploy)

**Benefits**:
- **Automatic**: No manual build triggering
- **Fast**: Immediate build on code change
- **Efficient**: No continuous polling needed

---

## AWS & Cloud Questions

### Q22: Explain the EC2 instance setup for this project.

**Answer:**

**Instance Configuration**:
- **Type**: t2.medium (2 vCPU, 4 GB RAM)
- **OS**: Ubuntu 22.04 LTS
- **Storage**: 30 GB gp3 SSD
- **Security Group**: Custom inbound rules

**Why t2.medium?**:
- Jenkins needs 2GB+ RAM
- Docker requires resources
- Kubernetes (Minikube) needs CPU/memory
- Cost-effective for dev/test

**Security Group Ports**:
```
22    - SSH access
80    - HTTP
8080  - Jenkins UI
3000  - Todo App
6443  - Kubernetes API
30000-32767 - NodePort services
```

### Q23: How do you secure your EC2 instance?

**Answer:**

**Security Measures**:

1. **SSH Key Authentication**:
   ```bash
   ssh -i "private-key.pem" ubuntu@ec2-ip
   ```
   - No password authentication
   - Private key only

2. **Security Groups**:
   - Restrict SSH to specific IPs
   - Only open necessary ports
   - Regular audit of rules

3. **IAM Roles**:
   - Attach IAM role to EC2
   - No hardcoded credentials
   - Temporary credentials

4. **OS Hardening**:
   ```bash
   sudo apt update && sudo apt upgrade -y
   sudo ufw enable
   sudo fail2ban-client status
   ```

5. **Regular Updates**:
   ```bash
   sudo apt update && sudo apt upgrade -y
   ```

6. **Monitoring**:
   - CloudWatch for metrics
   - CloudTrail for audit logs
   - VPC Flow Logs

### Q24: What is the difference between EKS and self-managed Kubernetes?

**Answer:**

| Feature | AWS EKS | Self-Managed K8s |
|---------|---------|------------------|
| **Control Plane** | AWS managed | You manage |
| **Updates** | Automatic | Manual |
| **HA** | Multi-AZ by default | Manual setup |
| **Cost** | $0.10/hour cluster fee | Only EC2 costs |
| **Integration** | Native AWS services | Manual integration |
| **Complexity** | Lower | Higher |

**EKS Advantages**:
- Fully managed control plane
- Automatic updates and patches
- Integrated with AWS services (ELB, EBS, IAM)
- High availability out of box

**Self-Managed Advantages**:
- Lower cost (no cluster fee)
- Full control over configuration
- Learning experience
- Flexibility in setup

**For Production**: EKS recommended  
**For Learning**: Minikube or self-managed

### Q25: How would you implement high availability for this application?

**Answer:**

**Multi-AZ Deployment**:

1. **Load Balancer**:
   ```yaml
   service:
     type: LoadBalancer  # AWS ELB
   ```
   - Distributes traffic across AZs
   - Health checks remove unhealthy instances

2. **Auto Scaling**:
   ```yaml
   hpa:
     minReplicas: 3
     maxReplicas: 10
   ```
   - Pods distributed across nodes
   - Scales based on demand

3. **Multi-Node Cluster**:
   ```bash
   # EKS with node groups in multiple AZs
   eksctl create cluster \
     --name todoapp-cluster \
     --nodes 3 \
     --nodes-min 3 \
     --nodes-max 10 \
     --node-zones us-east-1a,us-east-1b,us-east-1c
   ```

4. **Database HA** (when added):
   - RDS Multi-AZ for PostgreSQL
   - Read replicas for scaling
   - Automated backups

5. **Monitoring**:
   - CloudWatch alarms
   - Health check endpoints
   - Auto-recovery

---

## DevOps General Questions

### Q26: What is the difference between DevOps and traditional development?

**Answer:**

| Aspect | Traditional | DevOps |
|--------|------------|--------|
| **Teams** | Siloed (Dev, Ops) | Cross-functional |
| **Deployment** | Manual, infrequent | Automated, frequent |
| **Feedback** | Slow | Fast, continuous |
| **Tools** | Separate | Integrated pipeline |
| **Culture** | Blame game | Collaboration |
| **Quality** | End-of-cycle testing | Continuous testing |

**DevOps Benefits**:
- Faster time to market
- Higher deployment frequency
- Lower failure rate
- Faster recovery time

### Q27: Explain CI/CD in context of this project.

**Answer:**

**Continuous Integration (CI)**:
- Developer commits code to GitHub
- Jenkins automatically pulls code
- Builds Docker image
- Runs tests (if configured)
- Pushes to Docker Hub

**Continuous Deployment (CD)**:
- Automatically deploys to Kubernetes
- Rolling update with zero downtime
- Health checks verify deployment
- Automatic rollback on failure

**Pipeline Flow**:
```
Code Push → Jenkins Trigger → Build → Test → Push Image → Deploy → Verify
```

**Benefits**:
- **Fast Feedback**: Know immediately if build fails
- **Consistency**: Same process every time
- **Automation**: No manual steps
- **Quality**: Automated testing
- **Speed**: Deploy multiple times per day

### Q28: What is Infrastructure as Code (IaC)?

**Answer:**

**IaC** is managing infrastructure through code rather than manual processes.

**Examples in our Project**:

1. **Kubernetes Manifests**:
   ```yaml
   # deployment.yaml
   replicas: 3
   resources:
     limits:
       cpu: 500m
       memory: 256Mi
   ```

2. **Docker Compose**:
   ```yaml
   services:
     todo-app:
       build: .
       ports:
         - "3000:3000"
   ```

3. **Jenkinsfile**:
   ```groovy
   pipeline {
     agent any
     stages { ... }
   }
   ```

**Benefits**:
- **Version Control**: Track infrastructure changes
- **Reproducible**: Same setup every time
- **Documentation**: Code documents architecture
- **Testing**: Test infrastructure changes
- **Automation**: Deploy with single command

**Tools**:
- Terraform (cloud infrastructure)
- Ansible (configuration management)
- Kubernetes YAML (container orchestration)
- CloudFormation (AWS)

### Q29: How do you implement monitoring in this project?

**Answer:**

**Current Monitoring**:
- Health check endpoint: `/health`
- Kubernetes liveness/readiness probes
- Docker health checks

**Production Monitoring Stack**:

1. **Prometheus** (Metrics):
   ```yaml
   # ServiceMonitor for Prometheus
   endpoints:
     - port: metrics
       interval: 30s
   ```
   - Scrapes metrics from pods
   - Stores time-series data

2. **Grafana** (Visualization):
   - Beautiful dashboards
   - Real-time metrics
   - Alerting

3. **ELK Stack** (Logs):
   - Elasticsearch: Store logs
   - Logstash: Process logs
   - Kibana: Visualize logs

4. **Application Monitoring**:
   ```javascript
   const prometheus = require('prom-client');
   const register = new prometheus.Registry();
   
   const httpRequestCounter = new prometheus.Counter({
     name: 'http_requests_total',
     help: 'Total HTTP requests'
   });
   
   register.registerMetric(httpRequestCounter);
   ```

**Key Metrics**:
- Request rate, error rate, duration (RED)
- CPU, memory, disk usage
- Pod restart count
- Deployment status

### Q30: What is GitOps?

**Answer:**

**GitOps** uses Git as single source of truth for infrastructure and applications.

**Principles**:
1. **Declarative**: System state in Git
2. **Versioned**: All changes tracked
3. **Automatic**: Changes auto-applied
4. **Continuous**: Continuous reconciliation

**Implementation with ArgoCD**:

```yaml
# Application definition
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: todoapp
spec:
  source:
    repoURL: https://github.com/khushalbhavsar/Todoapp-nodejs-devops-pipeline
    path: k8s
  destination:
    server: https://kubernetes.default.svc
    namespace: todoapp
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
```

**Benefits**:
- **Audit Trail**: Every change in Git
- **Rollback**: Use Git revert
- **Collaboration**: Pull request reviews
- **Disaster Recovery**: Rebuild from Git

---

## Scenario-Based Questions

### Q31: Your application is running slow. How do you debug?

**Answer:**

**Step-by-Step Approach**:

1. **Check Pod Status**:
   ```bash
   kubectl get pods -n todoapp
   kubectl top pods -n todoapp  # CPU/Memory usage
   ```

2. **View Logs**:
   ```bash
   kubectl logs -f <pod-name> -n todoapp
   ```
   Look for errors, slow queries

3. **Check Resource Limits**:
   ```bash
   kubectl describe pod <pod-name> -n todoapp
   ```
   Look for CPU/Memory throttling

4. **Application Metrics**:
   ```bash
   curl http://app-url/health
   # Check response time
   time curl http://app-url/api/todos
   ```

5. **Database Issues** (if applicable):
   - Slow queries
   - Connection pool exhaustion
   - Missing indexes

6. **Network Issues**:
   ```bash
   kubectl exec -it <pod-name> -- ping google.com
   kubectl exec -it <pod-name> -- wget -O- http://api-service
   ```

**Common Solutions**:
- Increase resource limits
- Add caching (Redis)
- Optimize database queries
- Scale horizontally (HPA)
- Add CDN for static assets

### Q32: Deployment is failing. How do you troubleshoot?

**Answer:**

**Troubleshooting Steps**:

1. **Check Deployment Status**:
   ```bash
   kubectl get deployment todoapp-deployment -n todoapp
   kubectl rollout status deployment/todoapp-deployment -n todoapp
   ```

2. **Check Pod Events**:
   ```bash
   kubectl describe pod <pod-name> -n todoapp
   ```
   Look for:
   - ImagePullBackOff (wrong image name/tag)
   - CrashLoopBackOff (app crashes on start)
   - Pending (resource constraints)

3. **Check Logs**:
   ```bash
   kubectl logs <pod-name> -n todoapp
   kubectl logs <pod-name> --previous -n todoapp  # Previous crashed pod
   ```

4. **Check Image**:
   ```bash
   docker pull khushalbhavsar/todoapp-nodejs:latest
   ```
   Verify image exists and is correct

5. **Check Resources**:
   ```bash
   kubectl describe nodes
   ```
   Check if nodes have enough resources

6. **Check ConfigMap/Secrets**:
   ```bash
   kubectl get configmap -n todoapp
   kubectl describe configmap -n todoapp
   ```

**Common Issues**:
- Wrong image tag
- Missing environment variables
- Insufficient resources
- Application error (check logs)
- Registry authentication failed

### Q33: How do you perform zero-downtime deployment?

**Answer:**

**Kubernetes Rolling Update** (Used in our project):

```yaml
spec:
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1        # Max pods above desired count
      maxUnavailable: 0   # No downtime!
  minReadySeconds: 10    # Wait before marking ready
```

**Process**:
1. Start new pod with new version
2. Wait for readiness probe to pass
3. Add to service endpoints
4. Remove old pod
5. Repeat until all pods updated

**Jenkins Pipeline**:
```groovy
// Update image tag
sh "kubectl set image deployment/todoapp-deployment \
    todoapp=khushalbhavsar/todoapp-nodejs:${BUILD_NUMBER} -n todoapp"

// Wait for rollout
sh "kubectl rollout status deployment/todoapp-deployment -n todoapp --timeout=5m"
```

**Verification**:
```bash
# Watch rollout in real-time
kubectl rollout status deployment/todoapp-deployment -n todoapp -w

# Check revision history
kubectl rollout history deployment/todoapp-deployment -n todoapp
```

**Key Requirements**:
- ✅ Readiness probes configured
- ✅ Graceful shutdown handling
- ✅ Database migrations run separately
- ✅ Backward compatible changes

### Q34: How do you handle secrets in your pipeline?

**Answer:**

**Current Implementation**:
- Jenkins Credentials for Docker Hub
- Environment variables for configs

**Best Practices**:

1. **Jenkins Credentials**:
   ```groovy
   withCredentials([string(
       credentialsId: 'api-key',
       variable: 'API_KEY')]) {
       sh 'echo $API_KEY > /tmp/key'
   }
   ```

2. **Kubernetes Secrets**:
   ```bash
   # Create secret
   kubectl create secret generic app-secrets \
     --from-literal=db-password=secret123 \
     -n todoapp
   
   # Use in deployment
   env:
     - name: DB_PASSWORD
       valueFrom:
         secretKeyRef:
           name: app-secrets
           key: db-password
   ```

3. **External Secret Management**:
   - **AWS Secrets Manager**
   - **HashiCorp Vault**
   - **Azure Key Vault**

4. **Sealed Secrets** (for GitOps):
   ```bash
   # Encrypt secret
   kubeseal < secret.yaml > sealed-secret.yaml
   
   # Commit encrypted version to Git
   git add sealed-secret.yaml
   ```

**Never**:
- ❌ Hardcode secrets in code
- ❌ Commit secrets to Git
- ❌ Print secrets in logs
- ❌ Store in environment files in repo

### Q35: Production database is down. What's your disaster recovery plan?

**Answer:**

**Immediate Actions**:

1. **Switch to Read Replica** (if available):
   ```bash
   # Promote read replica to master
   aws rds promote-read-replica --db-instance-identifier replica-1
   ```

2. **Restore from Backup**:
   ```bash
   # RDS automated backup
   aws rds restore-db-instance-to-point-in-time \
     --source-db-instance-identifier prod-db \
     --target-db-instance-identifier prod-db-restored \
     --restore-time 2025-12-06T10:00:00Z
   ```

3. **Update Application**:
   ```bash
   # Update database connection string
   kubectl set env deployment/todoapp-deployment \
     DB_HOST=new-db-endpoint -n todoapp
   ```

**Prevention Strategy**:

1. **Automated Backups**:
   ```yaml
   # RDS backup configuration
   BackupRetentionPeriod: 7
   PreferredBackupWindow: "03:00-04:00"
   ```

2. **Multi-AZ Deployment**:
   - Automatic failover
   - Synchronous replication

3. **Monitoring & Alerts**:
   ```yaml
   # CloudWatch alarm
   MetricName: DatabaseConnections
   Threshold: 0
   Action: SNS notification
   ```

4. **Regular DR Drills**:
   - Test restore process monthly
   - Document RTO/RPO (Recovery Time/Point Objective)
   - Update runbooks

5. **Database Snapshots**:
   ```bash
   # Manual snapshot before major changes
   aws rds create-db-snapshot \
     --db-instance-identifier prod-db \
     --db-snapshot-identifier pre-migration-snapshot
   ```

---

## Troubleshooting Questions

### Q36: Pod is in CrashLoopBackOff state. How do you fix it?

**Answer:**

**Diagnosis**:

```bash
# Check pod status
kubectl get pod <pod-name> -n todoapp

# View events
kubectl describe pod <pod-name> -n todoapp

# Check current logs
kubectl logs <pod-name> -n todoapp

# Check previous crashed container logs
kubectl logs <pod-name> --previous -n todoapp
```

**Common Causes & Solutions**:

1. **Application Error**:
   ```javascript
   // Missing dependency
   Error: Cannot find module 'express'
   ```
   Solution: Rebuild image with correct dependencies

2. **Wrong Command**:
   ```yaml
   command: ["node", "wrong-file.js"]  # ❌
   ```
   Solution: Fix CMD in Dockerfile

3. **Missing Environment Variables**:
   ```javascript
   const dbHost = process.env.DB_HOST;  // undefined
   ```
   Solution: Add to ConfigMap/Secret

4. **Port Conflict**:
   ```javascript
   Error: listen EADDRINUSE: address already in use :::3000
   ```
   Solution: Check port configuration

5. **Insufficient Permissions**:
   ```
   Error: EACCES: permission denied
   ```
   Solution: Fix file permissions or run as root (not recommended)

**Fix Process**:
```bash
# Delete pod to force recreation
kubectl delete pod <pod-name> -n todoapp

# If deployment issue, update and reapply
kubectl apply -f k8s/deployment.yaml

# Check again
kubectl get pods -n todoapp -w
```

### Q37: Docker build is very slow. How do you optimize?

**Answer:**

**Optimization Techniques**:

1. **Use Layer Caching**:
   ```dockerfile
   # ✅ GOOD - Dependencies cached
   COPY package*.json ./
   RUN npm install
   COPY . .
   
   # ❌ BAD - Always reinstalls
   COPY . .
   RUN npm install
   ```

2. **Use .dockerignore**:
   ```
   node_modules
   .git
   *.md
   .env
   coverage
   dist
   ```

3. **Multi-Stage Builds**:
   ```dockerfile
   FROM node:18 AS builder
   COPY . .
   RUN npm install && npm run build
   
   FROM node:18-alpine
   COPY --from=builder /app/dist ./dist
   ```

4. **BuildKit** (Parallel builds):
   ```bash
   DOCKER_BUILDKIT=1 docker build -t todoapp .
   ```

5. **Prune Build Cache**:
   ```bash
   docker builder prune -f
   ```

6. **Use Smaller Base Images**:
   ```dockerfile
   FROM node:18-alpine  # 5MB
   # vs
   FROM node:18         # 900MB
   ```

7. **Combine RUN Commands**:
   ```dockerfile
   RUN apt-get update && \
       apt-get install -y curl git && \
       apt-get clean && \
       rm -rf /var/lib/apt/lists/*
   ```

### Q38: Jenkins pipeline fails at Docker push. What could be wrong?

**Answer:**

**Common Issues**:

1. **Authentication Failed**:
   ```
   Error: unauthorized: authentication required
   ```
   **Solution**:
   - Verify Docker Hub credentials in Jenkins
   - Check credential ID matches Jenkinsfile
   ```bash
   # Test manually
   docker login -u username -p password
   ```

2. **Repository Doesn't Exist**:
   ```
   Error: repository does not exist
   ```
   **Solution**:
   - Create repository on Docker Hub first
   - Or push as: `username/repo:tag`

3. **Network Issues**:
   ```
   Error: Get https://registry-1.docker.io/v2/: dial tcp: lookup registry-1.docker.io
   ```
   **Solution**:
   - Check internet connectivity
   - Check firewall rules
   ```bash
   curl https://registry-1.docker.io/v2/
   ```

4. **Permission Denied**:
   ```
   Error: Got permission denied while trying to connect to Docker daemon
   ```
   **Solution**:
   ```bash
   sudo usermod -aG docker jenkins
   sudo systemctl restart jenkins
   ```

5. **Image Tag Format Wrong**:
   ```groovy
   // ❌ Wrong
   docker push todoapp-nodejs:latest
   
   // ✅ Correct
   docker push username/todoapp-nodejs:latest
   ```

**Debug Steps**:
```bash
# Check Docker login
docker info | grep Username

# List images
docker images

# Manual push test
docker push username/todoapp-nodejs:test
```

### Q39: How do you debug networking issues between containers?

**Answer:**

**Testing Connectivity**:

1. **DNS Resolution**:
   ```bash
   # From pod
   kubectl exec -it <pod-name> -n todoapp -- nslookup todoapp-service
   kubectl exec -it <pod-name> -n todoapp -- nslookup todoapp-service.todoapp.svc.cluster.local
   ```

2. **Ping Service**:
   ```bash
   kubectl exec -it <pod-name> -n todoapp -- ping todoapp-service
   ```

3. **Test HTTP Connection**:
   ```bash
   kubectl exec -it <pod-name> -n todoapp -- wget -O- http://todoapp-service:80
   kubectl exec -it <pod-name> -n todoapp -- curl http://todoapp-service:80/health
   ```

4. **Check Endpoints**:
   ```bash
   kubectl get endpoints todoapp-service -n todoapp
   ```
   Ensure pods are listed

5. **Network Policies**:
   ```bash
   kubectl get networkpolicies -n todoapp
   kubectl describe networkpolicy <policy-name> -n todoapp
   ```

**Common Issues**:

- **Wrong Service Name**: Use FQDN `service.namespace.svc.cluster.local`
- **Wrong Port**: Check service port vs container port
- **No Endpoints**: Check pod labels match service selector
- **Network Policy**: Blocking traffic between namespaces

**Docker Networking**:
```bash
# Check network
docker network ls
docker network inspect todo-network

# Check container IP
docker inspect <container> | grep IPAddress

# Test from container
docker exec <container> ping <other-container-name>
```

### Q40: How do you handle application memory leaks?

**Answer:**

**Detection**:

1. **Monitor Memory Usage**:
   ```bash
   # Kubernetes
   kubectl top pods -n todoapp
   
   # Docker
   docker stats todo-app
   ```

2. **Check for OOMKilled**:
   ```bash
   kubectl describe pod <pod-name> -n todoapp
   # Look for: Last State: Terminated, Reason: OOMKilled
   ```

**Node.js Specific**:

1. **Add Memory Limits**:
   ```dockerfile
   CMD ["node", "--max-old-space-size=512", "index.js"]
   ```

2. **Heap Snapshot**:
   ```javascript
   const v8 = require('v8');
   const fs = require('fs');
   
   app.get('/heapdump', (req, res) => {
     const filename = `heapdump-${Date.now()}.heapsnapshot`;
     const snapshot = v8.writeHeapSnapshot(filename);
     res.send(`Heap dump written to ${snapshot}`);
   });
   ```

3. **Memory Profiling**:
   ```bash
   node --inspect index.js
   # Use Chrome DevTools for profiling
   ```

**Kubernetes**:

1. **Set Resource Limits**:
   ```yaml
   resources:
     limits:
       memory: "256Mi"
     requests:
       memory: "128Mi"
   ```

2. **Increase Limits** (temporary):
   ```bash
   kubectl set resources deployment todoapp-deployment \
     --limits=memory=512Mi -n todoapp
   ```

3. **Auto-Restart on OOM**:
   ```yaml
   livenessProbe:
     httpGet:
       path: /health
   ```

**Prevention**:
- Close database connections
- Clear event listeners
- Use streaming for large files
- Implement proper garbage collection
- Regular profiling and testing

---

## Summary

This document covers **40 comprehensive interview questions** across:
- ✅ Node.js & Application Architecture
- ✅ Docker Containerization
- ✅ Kubernetes Orchestration
- ✅ Jenkins CI/CD Pipeline
- ✅ AWS Cloud Services
- ✅ DevOps Best Practices
- ✅ Real-World Scenarios
- ✅ Troubleshooting Skills

**Preparation Tips**:
1. Practice explaining concepts out loud
2. Build and deploy the project hands-on
3. Break something and fix it (learn by doing)
4. Understand the "why" behind each decision
5. Keep answers concise but thorough
6. Use examples from this actual project

**Good luck with your interviews! 🚀**

---

**Author:** Khushal Bhavsar  
**Repository:** [Todoapp-nodejs-devops-pipeline](https://github.com/khushalbhavsar/Todoapp-nodejs-devops-pipeline)  
**Last Updated:** December 2025
