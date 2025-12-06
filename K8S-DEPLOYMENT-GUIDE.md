# Complete Kubernetes Deployment Guide for Todo Node.js App

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [Jenkins Setup for K8s](#jenkins-setup-for-k8s)
4. [Kubernetes Cluster Setup](#kubernetes-cluster-setup)
5. [Deploy Using Jenkins Pipeline](#deploy-using-jenkins-pipeline)
6. [Manual Deployment](#manual-deployment)
7. [Verification & Testing](#verification--testing)
8. [Monitoring & Troubleshooting](#monitoring--troubleshooting)
9. [Rollback & Updates](#rollback--updates)

---

## 🔧 Prerequisites

### Required Tools
- **Docker** (v20.10+)
- **kubectl** (v1.19+)
- **Kubernetes Cluster** (Minikube, EKS, AKS, GKE, or any K8s cluster)
- **Jenkins** (v2.300+)
- **Git**
- **Docker Hub account**

### Required Access
- ✅ Kubernetes cluster admin access
- ✅ Docker Hub credentials
- ✅ GitHub repository access
- ✅ Jenkins admin access

---

## 🏗️ Local Development Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/khushalbhavsar/Todoapp-nodejs-devops-pipeline.git
cd Todoapp-nodejs-devops-pipeline
```

### Step 2: Build Docker Image Locally

```bash
# Build the image
docker build -t todoapp-nodejs:latest .

# Test locally
docker run -d -p 3000:3000 --name todoapp-test todoapp-nodejs:latest

# Verify
curl http://localhost:3000

# Clean up
docker stop todoapp-test
docker rm todoapp-test
```

### Step 3: Push to Docker Hub

```bash
# Login to Docker Hub
docker login

# Tag the image
docker tag todoapp-nodejs:latest khushalbhavsar/todoapp-nodejs:latest
docker tag todoapp-nodejs:latest khushalbhavsar/todoapp-nodejs:v1.0

# Push to Docker Hub
docker push khushalbhavsar/todoapp-nodejs:latest
docker push khushalbhavsar/todoapp-nodejs:v1.0
```

---

## ☸️ Kubernetes Cluster Setup

### Option 1: Minikube (Local Development)

```bash
# Install Minikube
# Windows (PowerShell as Admin)
choco install minikube

# Linux
curl -LO https://storage.googleapis.com/minikube/releases/latest/minikube-linux-amd64
sudo install minikube-linux-amd64 /usr/local/bin/minikube

# Start Minikube
minikube start --driver=docker --cpus=2 --memory=4096

# Verify
kubectl cluster-info
kubectl get nodes
```

### Option 2: AWS EKS

```bash
# Install eksctl
curl --silent --location "https://github.com/weaveworks/eksctl/releases/latest/download/eksctl_$(uname -s)_amd64.tar.gz" | tar xz -C /tmp
sudo mv /tmp/eksctl /usr/local/bin

# Create EKS cluster
eksctl create cluster \
  --name todoapp-cluster \
  --region us-east-1 \
  --nodegroup-name todoapp-nodes \
  --node-type t3.medium \
  --nodes 2 \
  --nodes-min 1 \
  --nodes-max 4 \
  --managed

# Configure kubectl
aws eks update-kubeconfig --region us-east-1 --name todoapp-cluster

# Verify
kubectl get nodes
```

### Option 3: Azure AKS

```bash
# Login to Azure
az login

# Create resource group
az group create --name todoapp-rg --location eastus

# Create AKS cluster
az aks create \
  --resource-group todoapp-rg \
  --name todoapp-cluster \
  --node-count 2 \
  --node-vm-size Standard_B2s \
  --enable-managed-identity \
  --generate-ssh-keys

# Get credentials
az aks get-credentials --resource-group todoapp-rg --name todoapp-cluster

# Verify
kubectl get nodes
```

### Option 4: Google GKE

```bash
# Set project
gcloud config set project YOUR_PROJECT_ID

# Create GKE cluster
gcloud container clusters create todoapp-cluster \
  --num-nodes=2 \
  --machine-type=e2-medium \
  --zone=us-central1-a

# Get credentials
gcloud container clusters get-credentials todoapp-cluster --zone=us-central1-a

# Verify
kubectl get nodes
```

---

## 🔨 Jenkins Setup for K8s

### Step 1: Install Required Jenkins Plugins

Go to **Manage Jenkins** → **Manage Plugins** → **Available**, install:
- ✅ Kubernetes CLI Plugin
- ✅ Kubernetes Plugin
- ✅ Docker Pipeline Plugin
- ✅ Git Plugin
- ✅ Pipeline Plugin

### Step 2: Configure kubectl in Jenkins

#### Option A: Install kubectl on Jenkins Server

```bash
# SSH into Jenkins server
ssh jenkins-user@jenkins-server

# Install kubectl
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl

# Verify
kubectl version --client
```

#### Option B: Use Kubernetes Plugin

1. Go to **Manage Jenkins** → **Manage Nodes and Clouds** → **Configure Clouds**
2. Click **Add a new cloud** → **Kubernetes**
3. Configure Kubernetes URL and credentials

### Step 3: Configure Kubeconfig in Jenkins

```bash
# On Jenkins server, copy your kubeconfig
mkdir -p /var/lib/jenkins/.kube
cp ~/.kube/config /var/lib/jenkins/.kube/config
chown -R jenkins:jenkins /var/lib/jenkins/.kube
```

**OR** add as Jenkins credential:

1. Go to **Manage Jenkins** → **Manage Credentials**
2. Click **Add Credentials**
3. Kind: **Secret file**
4. Upload your `~/.kube/config` file
5. ID: `kubeconfig`

### Step 4: Add Docker Hub Credentials

1. Go to **Manage Jenkins** → **Manage Credentials**
2. Click **Add Credentials**
3. Kind: **Username with password**
4. Username: Your Docker Hub username
5. Password: Your Docker Hub password/token
6. ID: `docker-hub-cred`

### Step 5: Update Jenkinsfile for Kubeconfig (if using credential)

If you stored kubeconfig as a credential, update the Deploy stage:

```groovy
stage("Deploy") {
    steps {
        script {
            if (env.DEPLOY_TARGET == "k8s") {
                withKubeConfig([credentialsId: 'kubeconfig']) {
                    sh """
                        kubectl apply -f k8s/
                        kubectl rollout status deployment/${K8S_DEPLOYMENT} -n ${K8S_NAMESPACE}
                    """
                }
            }
        }
    }
}
```

---

## 🚀 Deploy Using Jenkins Pipeline

### Step 1: Create Jenkins Pipeline Job

1. **New Item** → Enter name: `todoapp-k8s-deploy`
2. Select **Pipeline**
3. Click **OK**

### Step 2: Configure Pipeline

In **Pipeline** section:
- **Definition**: Pipeline script from SCM
- **SCM**: Git
- **Repository URL**: `https://github.com/khushalbhavsar/Todoapp-nodejs-devops-pipeline.git`
- **Branch**: `*/main`
- **Script Path**: `Jenkinsfile`

### Step 3: Set Environment Variables

Add these in **Pipeline** → **Environment Variables** or directly in Jenkinsfile:

```groovy
environment {
    DEPLOY_TARGET = "k8s"  // Use K8s deployment
    K8S_NAMESPACE = "todoapp"
    K8S_DEPLOYMENT = "todoapp-deployment"
}
```

### Step 4: Run the Pipeline

1. Click **Build Now**
2. Monitor the console output
3. Pipeline stages:
   - ✅ Code Clone
   - ✅ Code Build & Test
   - ✅ Push To DockerHub
   - ✅ Deploy (to K8s)
   - ✅ Health Check

### Step 5: Verify Deployment

```bash
# Check pods
kubectl get pods -n todoapp

# Check service
kubectl get svc -n todoapp

# Check deployment
kubectl get deployment -n todoapp

# Check HPA
kubectl get hpa -n todoapp
```

---

## 🔧 Manual Deployment (Without Jenkins)

### Step 1: Update Image Tag (Optional)

Edit `k8s/deployment.yaml`:

```yaml
spec:
  containers:
  - name: todoapp
    image: khushalbhavsar/todoapp-nodejs:v1.0  # Change to your version
```

### Step 2: Apply All Manifests

```bash
# Deploy all at once
kubectl apply -f k8s/

# Or step by step
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
kubectl apply -f k8s/hpa.yaml
```

### Step 3: Using Kustomize

```bash
# Deploy using kustomize
kubectl apply -k k8s/

# Or with specific image tag
cd k8s/
kustomize edit set image khushalbhavsar/todoapp-nodejs:v2.0
kubectl apply -k .
```

---

## ✅ Verification & Testing

### Step 1: Check Pod Status

```bash
# Watch pods coming up
kubectl get pods -n todoapp -w

# Detailed pod info
kubectl describe pod <pod-name> -n todoapp

# Pod logs
kubectl logs -f <pod-name> -n todoapp

# All pods logs
kubectl logs -l app=todoapp -n todoapp --tail=50
```

### Step 2: Get Service Endpoint

#### For LoadBalancer

```bash
# Get external IP
kubectl get svc todoapp-service -n todoapp

# Example output:
# NAME              TYPE           EXTERNAL-IP      PORT(S)        AGE
# todoapp-service   LoadBalancer   35.123.45.67     80:30123/TCP   2m

# Access application
curl http://35.123.45.67
```

#### For Minikube

```bash
# Get URL
minikube service todoapp-service -n todoapp --url

# Open in browser
minikube service todoapp-service -n todoapp
```

#### For NodePort (if you change service type)

```bash
# Get node port
kubectl get svc todoapp-service -n todoapp

# Get node IP
kubectl get nodes -o wide

# Access: http://<NODE-IP>:<NODE-PORT>
```

### Step 3: Port Forward (Development)

```bash
# Forward port 8080 to service port 80
kubectl port-forward -n todoapp svc/todoapp-service 8080:80

# Access at http://localhost:8080
```

### Step 4: Test the Application

```bash
# Health check
curl http://<SERVICE-URL>

# Should see the Todo app HTML
curl -I http://<SERVICE-URL>

# Check in browser
# Navigate to http://<SERVICE-URL>
```

---

## 📊 Monitoring & Troubleshooting

### Check Cluster Resources

```bash
# Cluster info
kubectl cluster-info

# Node resources
kubectl top nodes

# Pod resources
kubectl top pods -n todoapp

# All resources in namespace
kubectl get all -n todoapp
```

### View Events

```bash
# Recent events
kubectl get events -n todoapp --sort-by='.lastTimestamp'

# Watch events
kubectl get events -n todoapp -w
```

### Debugging Pods

```bash
# Describe deployment
kubectl describe deployment todoapp-deployment -n todoapp

# Describe pod
kubectl describe pod <pod-name> -n todoapp

# Execute into pod
kubectl exec -it <pod-name> -n todoapp -- sh

# Inside pod, test
wget -O- http://localhost:3000
ps aux
env
```

### Check HPA Status

```bash
# HPA details
kubectl get hpa -n todoapp

# Describe HPA
kubectl describe hpa todoapp-hpa -n todoapp

# If HPA not working, check metrics-server
kubectl top pods -n todoapp
```

### Install Metrics Server (if needed)

```bash
# For general K8s
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml

# For Minikube
minikube addons enable metrics-server
```

### Common Issues

#### Pods not starting - ImagePullBackOff

```bash
# Check image name in deployment
kubectl get deployment todoapp-deployment -n todoapp -o yaml | grep image:

# Verify image exists on Docker Hub
docker pull khushalbhavsar/todoapp-nodejs:latest
```

#### Pods CrashLoopBackOff

```bash
# Check logs
kubectl logs <pod-name> -n todoapp --previous

# Check events
kubectl describe pod <pod-name> -n todoapp
```

#### Service not accessible

```bash
# Check endpoints
kubectl get endpoints -n todoapp

# Check service
kubectl describe svc todoapp-service -n todoapp

# Check pod labels match service selector
kubectl get pods -n todoapp --show-labels
```

---

## 🔄 Rollback & Updates

### Rolling Update

```bash
# Update image in deployment
kubectl set image deployment/todoapp-deployment -n todoapp \
  todoapp=khushalbhavsar/todoapp-nodejs:v2.0

# Watch rollout
kubectl rollout status deployment/todoapp-deployment -n todoapp

# Check rollout history
kubectl rollout history deployment/todoapp-deployment -n todoapp
```

### Rollback

```bash
# Rollback to previous version
kubectl rollout undo deployment/todoapp-deployment -n todoapp

# Rollback to specific revision
kubectl rollout history deployment/todoapp-deployment -n todoapp
kubectl rollout undo deployment/todoapp-deployment -n todoapp --to-revision=2
```

### Scale Manually

```bash
# Scale up
kubectl scale deployment todoapp-deployment -n todoapp --replicas=5

# Scale down
kubectl scale deployment todoapp-deployment -n todoapp --replicas=2
```

### Update ConfigMap

```bash
# Edit configmap
kubectl edit configmap todoapp-config -n todoapp

# Restart deployment to pick up changes
kubectl rollout restart deployment/todoapp-deployment -n todoapp
```

---

## 🧹 Cleanup

### Remove Application

```bash
# Delete all resources
kubectl delete -f k8s/

# Or delete namespace (removes everything)
kubectl delete namespace todoapp
```

### Delete Cluster

#### Minikube
```bash
minikube stop
minikube delete
```

#### EKS
```bash
eksctl delete cluster --name todoapp-cluster --region us-east-1
```

#### AKS
```bash
az aks delete --resource-group todoapp-rg --name todoapp-cluster --yes
az group delete --name todoapp-rg --yes
```

#### GKE
```bash
gcloud container clusters delete todoapp-cluster --zone=us-central1-a
```

---

## 📝 Quick Reference Commands

```bash
# Deployment
kubectl apply -f k8s/
kubectl apply -k k8s/

# Status Check
kubectl get all -n todoapp
kubectl get pods -n todoapp -w
kubectl get svc -n todoapp

# Logs
kubectl logs -f <pod-name> -n todoapp
kubectl logs -l app=todoapp -n todoapp --tail=100

# Debugging
kubectl describe pod <pod-name> -n todoapp
kubectl exec -it <pod-name> -n todoapp -- sh
kubectl get events -n todoapp

# Port Forward
kubectl port-forward -n todoapp svc/todoapp-service 8080:80

# Scaling
kubectl scale deployment todoapp-deployment -n todoapp --replicas=5

# Updates
kubectl set image deployment/todoapp-deployment -n todoapp todoapp=khushalbhavsar/todoapp-nodejs:v2.0
kubectl rollout status deployment/todoapp-deployment -n todoapp

# Rollback
kubectl rollout undo deployment/todoapp-deployment -n todoapp

# Cleanup
kubectl delete -f k8s/
kubectl delete namespace todoapp
```

---

## 🎯 CI/CD Pipeline Flow

```
1. Developer pushes code to GitHub
   ↓
2. Jenkins detects change (webhook/poll)
   ↓
3. Clone repository
   ↓
4. Build Docker image
   ↓
5. Push to Docker Hub
   ↓
6. Update K8s deployment with new image tag
   ↓
7. Apply K8s manifests
   ↓
8. Wait for rollout completion
   ↓
9. Health check
   ↓
10. Notify success/failure
```

---

## 🔐 Security Best Practices

1. **Use specific image tags** instead of `:latest`
2. **Create Kubernetes secrets** for sensitive data
3. **Enable RBAC** in your cluster
4. **Use network policies** to restrict traffic
5. **Scan images** for vulnerabilities
6. **Keep cluster updated**
7. **Use namespaces** for isolation
8. **Limit resource usage** with quotas

---

## 📚 Additional Resources

- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [kubectl Cheat Sheet](https://kubernetes.io/docs/reference/kubectl/cheatsheet/)
- [Jenkins Pipeline Documentation](https://www.jenkins.io/doc/book/pipeline/)
- [Docker Hub](https://hub.docker.com/)

---

## ✨ Summary

You now have:
- ✅ Complete K8s manifests in `k8s/` directory
- ✅ Jenkins pipeline with K8s support
- ✅ Auto-scaling with HPA
- ✅ Health checks and monitoring
- ✅ LoadBalancer service
- ✅ Production-ready configuration

Choose your deployment method:
- **Automated**: Use Jenkins pipeline (recommended)
- **Manual**: Use `kubectl apply -f k8s/`
- **GitOps**: Integrate with ArgoCD/Flux (advanced)

---

**Happy Deploying! 🚀**
