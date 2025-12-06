# Kubernetes Deployment for Todo Node.js App

This directory contains Kubernetes manifests for deploying the Todo Node.js application.

## Prerequisites

- Kubernetes cluster (v1.19+)
- kubectl configured to communicate with your cluster
- Docker image pushed to registry: `khushalbhavsar/todoapp-nodejs:latest`

## Quick Start

### Deploy all resources

```bash
# Apply all manifests
kubectl apply -f k8s/

# Or use kustomize
kubectl apply -k k8s/
```

### Verify deployment

```bash
# Check namespace
kubectl get ns todoapp

# Check pods
kubectl get pods -n todoapp

# Check services
kubectl get svc -n todoapp

# Check deployment
kubectl get deployment -n todoapp

# Check HPA
kubectl get hpa -n todoapp
```

## Resources Overview

### 1. Namespace (`namespace.yaml`)
Creates isolated namespace for the application.

### 2. Deployment (`deployment.yaml`)
- **Replicas**: 3 (can be scaled by HPA)
- **Image**: khushalbhavsar/todoapp-nodejs:latest
- **Resources**:
  - Requests: 128Mi memory, 100m CPU
  - Limits: 256Mi memory, 500m CPU
- **Health Checks**: Liveness and readiness probes configured

### 3. Service (`service.yaml`)
- **Type**: LoadBalancer
- **Port**: 80 (external) → 3000 (container)
- **Session Affinity**: ClientIP

### 4. ConfigMap (`configmap.yaml`)
Stores application configuration (environment variables).

### 5. HorizontalPodAutoscaler (`hpa.yaml`)
- **Min Replicas**: 2
- **Max Replicas**: 10
- **Target CPU**: 70%
- **Target Memory**: 80%

### 6. Ingress (`ingress.yaml`)
- **Ingress Controller**: Nginx
- **Host**: todoapp.example.com (update with your domain)
- **TLS**: Commented out (uncomment and configure as needed)

### 7. Kustomization (`kustomization.yaml`)
Manages all resources using Kustomize.

## Step-by-Step Deployment

### 1. Create Namespace

```bash
kubectl apply -f k8s/namespace.yaml
```

### 2. Deploy ConfigMap

```bash
kubectl apply -f k8s/configmap.yaml
```

### 3. Deploy Application

```bash
kubectl apply -f k8s/deployment.yaml
```

### 4. Expose Service

```bash
kubectl apply -f k8s/service.yaml
```

### 5. Configure Auto-scaling

```bash
kubectl apply -f k8s/hpa.yaml
```

### 6. Setup Ingress (Optional)

First, install Nginx Ingress Controller:

```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.1/deploy/static/provider/cloud/deploy.yaml
```

Then apply ingress:

```bash
kubectl apply -f k8s/ingress.yaml
```

## Accessing the Application

### Via LoadBalancer

```bash
# Get external IP
kubectl get svc todoapp-service -n todoapp

# Access application
curl http://<EXTERNAL-IP>
```

### Via Port Forward (Development)

```bash
kubectl port-forward -n todoapp svc/todoapp-service 8080:80
# Access at http://localhost:8080
```

### Via Ingress

Update your DNS to point `todoapp.example.com` to the ingress controller's external IP, then access:
```
http://todoapp.example.com
```

## Scaling

### Manual Scaling

```bash
kubectl scale deployment todoapp-deployment -n todoapp --replicas=5
```

### Auto-scaling
HPA automatically scales based on CPU and memory utilization (already configured).

## Monitoring

### View Logs

```bash
# All pods
kubectl logs -n todoapp -l app=todoapp --tail=100 -f

# Specific pod
kubectl logs -n todoapp <pod-name> -f
```

### Describe Resources

```bash
kubectl describe deployment todoapp-deployment -n todoapp
kubectl describe pod <pod-name> -n todoapp
kubectl describe hpa todoapp-hpa -n todoapp
```

### Check Events

```bash
kubectl get events -n todoapp --sort-by='.lastTimestamp'
```

## Updating the Application

### Update Image

```bash
kubectl set image deployment/todoapp-deployment -n todoapp todoapp=khushalbhavsar/todoapp-nodejs:v2.0
```

### Rolling Update

Edit `deployment.yaml` with new image tag and apply:

```bash
kubectl apply -f k8s/deployment.yaml
```

### Rollback

```bash
# View rollout history
kubectl rollout history deployment/todoapp-deployment -n todoapp

# Rollback to previous version
kubectl rollout undo deployment/todoapp-deployment -n todoapp

# Rollback to specific revision
kubectl rollout undo deployment/todoapp-deployment -n todoapp --to-revision=2
```

## Cleanup

### Delete all resources

```bash
kubectl delete -f k8s/
# Or
kubectl delete namespace todoapp
```

## Troubleshooting

### Pods not starting

```bash
kubectl describe pod <pod-name> -n todoapp
kubectl logs <pod-name> -n todoapp
```

### Service not accessible

```bash
kubectl get svc -n todoapp
kubectl get endpoints -n todoapp
```

### HPA not scaling

```bash
# Check metrics server is installed
kubectl top nodes
kubectl top pods -n todoapp

# If not, install metrics server
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
```

## Production Considerations

1. **Update the image tag** in deployment.yaml to use specific versions instead of `:latest`
2. **Configure resource limits** based on your application's needs
3. **Setup TLS/SSL** in ingress.yaml for secure connections
4. **Add persistent storage** if needed for data persistence
5. **Configure monitoring** with Prometheus/Grafana
6. **Setup logging** with ELK or Loki stack
7. **Implement network policies** for security
8. **Use secrets** for sensitive data instead of ConfigMaps
9. **Configure backup strategy** for critical data
10. **Setup CI/CD pipeline** for automated deployments
