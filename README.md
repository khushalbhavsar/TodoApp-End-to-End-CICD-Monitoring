# 📝 TodoApp Node.js - Complete DevOps Pipeline

A full-stack Todo application built with Node.js and Express, featuring a complete CI/CD pipeline with industry-standard DevOps tools and practices.

## 🚀 Project Overview

This project demonstrates a production-ready DevOps pipeline for a Node.js application, integrating multiple tools for continuous integration, deployment, monitoring, and code quality analysis.

### Tech Stack
- **Application**: Node.js, Express.js
- **Version Control**: GitHub
- **Code Quality**: SonarQube
- **CI/CD**: Jenkins
- **Containerization**: Docker, Docker Compose
- **Orchestration**: Kubernetes (K8s)
- **Monitoring**: Prometheus
- **Visualization**: Grafana

## 📋 Features

### Application Features
- ✅ Create, Read, Update, Delete (CRUD) operations for todos
- ✅ In-memory storage for simplicity
- ✅ RESTful API endpoints
- ✅ Static frontend UI
- ✅ Prometheus metrics integration

### DevOps Features
- 🔄 Automated CI/CD pipeline with Jenkins
- 🔍 Code quality analysis with SonarQube
- 📊 Application monitoring with Prometheus
- 📈 Metrics visualization with Grafana
- 🐳 Docker containerization
- ☸️ Kubernetes deployment support
- 🔒 Security scanning and quality gates

## 🏗️ Architecture

```
Developer → GitHub → Jenkins → SonarQube → Docker Build → Docker Hub → Kubernetes/Docker Compose → Prometheus → Grafana
```

## 📁 Project Structure

```
.
├── index.js                  # Main application file
├── package.json             # Node.js dependencies
├── Dockerfile               # Docker image configuration
├── docker-compose.yml       # Docker Compose setup
├── Jenkinsfile             # Jenkins pipeline definition
├── sonar-project.properties # SonarQube configuration
├── prometheus.yml          # Prometheus configuration
├── public/                 # Frontend static files
│   ├── index.html
│   ├── app.js
│   └── style.css
├── k8s/                    # Kubernetes manifests
│   ├── deployment.yaml
│   ├── service.yaml
│   ├── ingress.yaml
│   ├── configmap.yaml
│   ├── hpa.yaml
│   └── namespace.yaml
└── grafana/                # Grafana provisioning
    └── provisioning/
        ├── dashboards/
        └── datasources/
```

## 🛠️ Prerequisites

- **Node.js** (v14 or higher)
- **Docker** and **Docker Compose**
- **Jenkins** (with required plugins)
- **SonarQube** server
- **Kubernetes** cluster (for K8s deployment)
- **Prometheus** and **Grafana** (for monitoring)

## 🚦 Getting Started

### 1. Local Development

```bash
# Clone the repository
git clone https://github.com/khushalbhavsar/Todoapp-nodejs-devops-pipeline.git
cd Todoapp-nodejs-devops-pipeline

# Install dependencies
npm install

# Run the application
npm start

# Application will be available at http://localhost:3000
```

### 2. Docker Deployment

```bash
# Build Docker image
docker build -t todoapp-nodejs .

# Run container
docker run -p 3000:3000 todoapp-nodejs

# Or use Docker Compose
docker-compose up -d
```

### 3. Kubernetes Deployment

```bash
# Apply Kubernetes manifests
kubectl apply -f k8s/

# Check deployment status
kubectl get pods -n todoapp
kubectl get svc -n todoapp
```

## 🔧 CI/CD Pipeline

### Jenkins Pipeline Stages

1. **Code Clone** 📥
   - Pulls latest code from GitHub repository

2. **SonarQube Analysis** 🔍
   - Performs static code analysis
   - Checks code quality, bugs, and vulnerabilities
   - Enforces coding standards

3. **Quality Gate** ✅
   - Validates SonarQube quality gate status
   - Fails pipeline if quality standards are not met

4. **Docker Build** 🐳
   - Builds Docker image with version tag
   - Tags image with build number

5. **Docker Push** 📤
   - Pushes image to Docker Hub registry

6. **Deploy** 🚀
   - Deploys to Docker Compose or Kubernetes
   - Configurable deployment target

7. **Verify Deployment** ✔️
   - Checks application health
   - Validates successful deployment

### Pipeline Configuration

The pipeline is defined in `Jenkinsfile` with the following key configurations:

```groovy
environment {
    DOCKER_IMAGE = "todoapp-nodejs"
    DOCKER_TAG = "${BUILD_NUMBER}"
    K8S_NAMESPACE = "todoapp"
    DEPLOY_TARGET = "docker-compose" // or "k8s"
}
```

## 📊 Monitoring & Metrics

### Prometheus

The application exposes Prometheus metrics at `/metrics` endpoint:

- **HTTP request metrics**: Request count, duration, status codes
- **System metrics**: CPU, memory usage
- **Custom metrics**: Todo operations count

**Configuration**: `prometheus.yml`

### Grafana

Pre-configured dashboards for visualizing:
- Application performance metrics
- HTTP request rates and latency
- System resource utilization
- Custom business metrics

**Dashboard**: `grafana/provisioning/dashboards/todoapp-dashboard.json`

## 🔍 SonarQube Integration

### Configuration

Project configuration is defined in `sonar-project.properties`:

```properties
sonar.projectKey=todoapp-nodejs
sonar.projectName=TodoApp Node.js Pipeline
sonar.sources=.
sonar.exclusions=**/node_modules/**,**/coverage/**
```

### Code Quality Metrics Tracked

- Code coverage
- Code smells
- Bugs and vulnerabilities
- Technical debt
- Duplications
- Security hotspots

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Frontend UI |
| GET | `/api/todos` | Get all todos |
| POST | `/api/todos` | Create new todo |
| PUT | `/api/todos/:id` | Update todo |
| DELETE | `/api/todos/:id` | Delete todo |
| GET | `/metrics` | Prometheus metrics |

## 🔐 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Application port | `3000` |
| `NODE_ENV` | Environment | `production` |

## 📖 Additional Documentation

- [Docker Deployment Guide](DOCKER-DEPLOYMENT-GUIDE.md)
- [Kubernetes Deployment Guide](K8S-DEPLOYMENT-GUIDE.md)
- [EC2 Setup Guide](EC2-SETUP-JENKINS-Grafana-Prometheus-Node%20Exporter-Sonarqube.md)
- [Interview Questions](Interview-Question.md)

## 🔄 Deployment Workflow

### Docker Compose Deployment
1. Code changes pushed to GitHub
2. Jenkins webhook triggers pipeline
3. SonarQube analyzes code quality
4. Docker image built and pushed to registry
5. Docker Compose pulls and deploys new image
6. Prometheus scrapes metrics
7. Grafana displays dashboards

### Kubernetes Deployment
1. Code changes pushed to GitHub
2. Jenkins pipeline executes
3. Quality gates validated
4. Container image built and pushed
5. Kubernetes manifests applied
6. Pods rolled out with new version
7. Services expose application
8. HPA manages scaling
9. Monitoring stack collects metrics

## 🧪 Testing

```bash
# Run tests (if available)
npm test

# Check application health
curl http://localhost:3000/api/todos
```

## 📈 Performance & Scaling

- **Horizontal Pod Autoscaling (HPA)**: Configured in `k8s/hpa.yaml`
- **Resource Limits**: Defined in deployment manifests
- **Load Balancing**: Managed by Kubernetes Service
- **Metrics-based Scaling**: Based on CPU/Memory utilization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👤 Author

**Khushal Bhavsar**

## 🙏 Acknowledgments

- Jenkins community for CI/CD tools
- SonarQube for code quality platform
- Prometheus & Grafana for monitoring solutions
- Kubernetes for container orchestration

## 📞 Support

For issues, questions, or contributions, please open an issue in the GitHub repository.

---

**Made with ❤️ for DevOps enthusiasts**
