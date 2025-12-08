pipeline {
    agent any
    
    environment {
        DOCKER_IMAGE = "todoapp-nodejs"
        DOCKER_TAG = "${BUILD_NUMBER}"
        REGISTRY_CREDENTIALS = "docker-hub-cred"
        GIT_CREDENTIALS = "github-token-cred"
        GIT_REPO = "https://github.com/khushalbhavsar/TodoApp-End-to-End-CICD-Monitoring.git"
        GIT_BRANCH = "main"
        SONARQUBE_CREDENTIALS = "sonarqube-token"
        K8S_NAMESPACE = "todoapp"
        K8S_DEPLOYMENT = "todoapp-deployment"
        DEPLOY_TARGET = "docker-compose" // Options: "docker" or "k8s"
    }
    
    stages {
        stage("Code Clone") {
            steps {
                echo "🔄 Cloning repository from GitHub..."
                git url: "${GIT_REPO}", 
                    branch: "${GIT_BRANCH}",
                    credentialsId: "${GIT_CREDENTIALS}"
            }
        }
        
        stage('SonarQube Analysis') {
            environment {
                scannerHome = tool 'sonar-scanner'
            }
            steps {
                echo "🔍 Running SonarQube code analysis..."
                withCredentials([string(credentialsId: "${SONARQUBE_CREDENTIALS}", variable: 'SONAR_TOKEN')]) {
                    withSonarQubeEnv('My-SonarQube') {
                        sh """
                            ${scannerHome}/bin/sonar-scanner \
                            -Dsonar.projectKey=todoapp-nodejs \
                            -Dsonar.projectName='TodoApp Node.js Pipeline' \
                            -Dsonar.projectVersion=1.0 \
                            -Dsonar.sources=. \
                            -Dsonar.exclusions='**/node_modules/**,**/coverage/**,**/k8s/**,**/*.md' \
                            -Dsonar.language=js \
                            -Dsonar.sourceEncoding=UTF-8 \
                            -Dsonar.host.url=http://18.234.77.237:9000 \
                            -Dsonar.token=\$SONAR_TOKEN
                        """
                    }
                }
                echo "✅ SonarQube analysis completed"
            }
        }
        
        stage('Quality Gate') {
            steps {
                echo "⏳ Waiting for SonarQube Quality Gate result..."
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
                echo "✅ Quality Gate passed successfully"
            }
        }
        
        stage("Code Build & Test") {
            steps {
                echo "🏗️ Building Docker image..."
                script {
                    sh """
                        docker build -t ${DOCKER_IMAGE}:${DOCKER_TAG} .
                        docker tag ${DOCKER_IMAGE}:${DOCKER_TAG} ${DOCKER_IMAGE}:latest
                    """
                }
                echo "✅ Build completed successfully"
            }
        }
        
        stage("Push To DockerHub") {
            steps {
                echo "🔐 Authenticating with Docker Hub..."
                script {
                    withCredentials([usernamePassword(
                        credentialsId: "${REGISTRY_CREDENTIALS}",
                        usernameVariable: "DOCKER_USER", 
                        passwordVariable: "DOCKER_PASS")]) {
                        sh """
                            echo \$DOCKER_PASS | docker login -u \$DOCKER_USER --password-stdin
                            docker tag ${DOCKER_IMAGE}:${DOCKER_TAG} \$DOCKER_USER/${DOCKER_IMAGE}:${DOCKER_TAG}
                            docker tag ${DOCKER_IMAGE}:latest \$DOCKER_USER/${DOCKER_IMAGE}:latest
                            docker push \$DOCKER_USER/${DOCKER_IMAGE}:${DOCKER_TAG}
                            docker push \$DOCKER_USER/${DOCKER_IMAGE}:latest
                        """
                    }
                }
                echo "✅ Images pushed to Docker Hub successfully"
            }
        }
        
        stage("Deploy") {
            steps {
                script {
                    if (env.DEPLOY_TARGET == "k8s") {
                        echo "🚀 Deploying to Kubernetes..."
                        sh """
                            # Update image tag in deployment
                            sed -i 's|image: khushalbhavsar/${DOCKER_IMAGE}:.*|image: khushalbhavsar/${DOCKER_IMAGE}:${DOCKER_TAG}|g' k8s/deployment.yaml
                            
                            # Apply Kubernetes manifests
                            kubectl apply -f k8s/namespace.yaml
                            kubectl apply -f k8s/configmap.yaml
                            kubectl apply -f k8s/deployment.yaml
                            kubectl apply -f k8s/service.yaml
                            kubectl apply -f k8s/hpa.yaml
                            
                            # Wait for rollout to complete
                            kubectl rollout status deployment/${K8S_DEPLOYMENT} -n ${K8S_NAMESPACE} --timeout=5m
                            
                            # Verify deployment
                            kubectl get pods -n ${K8S_NAMESPACE}
                            kubectl get svc -n ${K8S_NAMESPACE}
                        """
                        echo "✅ Application deployed to Kubernetes successfully"
                    } else {
                        echo "🚀 Deploying with Docker..."
                        sh """
                            # Stop and remove existing container
                            docker stop todo-node-app || true
                            docker rm todo-node-app || true
                            
                            # Create network if it doesn't exist
                            docker network create todo-network || true
                            
                            # Run new container
                            docker run -d \
                                --name todo-node-app \
                                --network todo-network \
                                -p 8000:8000 \
                                -e NODE_ENV=production \
                                -e PORT=8000 \
                                --restart unless-stopped \
                                khushalbhavsar/${DOCKER_IMAGE}:${DOCKER_TAG}
                            
                            sleep 5
                            docker ps
                        """
                        echo "✅ Application deployed successfully"
                    }
                }
            }
        }
        
        stage("Health Check") {
            steps {
                echo "🏥 Performing application health check..."
                script {
                    if (env.DEPLOY_TARGET == "k8s") {
                        sh """
                            # Wait for pods to be ready
                            kubectl wait --for=condition=ready pod -l app=todoapp -n ${K8S_NAMESPACE} --timeout=300s
                            
                            # Get service endpoint
                            kubectl get svc ${K8S_DEPLOYMENT%-deployment}-service -n ${K8S_NAMESPACE}
                            
                            # Check pod status
                            kubectl get pods -n ${K8S_NAMESPACE} -l app=todoapp
                        """
                        echo "✅ Kubernetes pods are running and healthy"
                    } else {
                        sh """
                            sleep 10
                            curl -f http://localhost:8000/health || exit 1
                        """
                        echo "✅ Application is running and healthy"
                    }
                }
            }
        }
    }
    
    post {
        always {
            echo "🧹 Cleaning up..."
            sh """
                docker logout || true
                docker image prune -f || true
            """
        }
        success {
            script {
                if (env.DEPLOY_TARGET == "k8s") {
                    echo """
            ════════════════════════════════════════════
            ✅ Pipeline Completed Successfully!
            ════════════════════════════════════════════
            📦 Build Number: ${BUILD_NUMBER}
            🐳 Docker Image: khushalbhavsar/${DOCKER_IMAGE}:${DOCKER_TAG}
            ☸️  Kubernetes Namespace: ${K8S_NAMESPACE}
            🚀 Deployment: ${K8S_DEPLOYMENT}
            🌐 Get Service URL: kubectl get svc -n ${K8S_NAMESPACE}
            🔍 SonarQube Report: Check SonarQube Dashboard
            ════════════════════════════════════════════
            """
                } else {
                    echo """
            ════════════════════════════════════════════
            ✅ Pipeline Completed Successfully!
            ════════════════════════════════════════════
            📦 Build Number: ${BUILD_NUMBER}
            🐳 Docker Image: ${DOCKER_IMAGE}:${DOCKER_TAG}
            🌐 Application: http://<EC2_IP>:8000
            🔍 SonarQube Report: Check SonarQube Dashboard
            ════════════════════════════════════════════
            """
                }
            }
        }
        failure {
            script {
                if (env.DEPLOY_TARGET == "k8s") {
                    echo """
            ════════════════════════════════════════════
            ❌ Pipeline Failed!
            ════════════════════════════════════════════
            📋 Check logs above for details
            🔍 Build Number: ${BUILD_NUMBER}
            ════════════════════════════════════════════
            """
                    sh """
                        kubectl get pods -n ${K8S_NAMESPACE} || true
                        kubectl describe deployment ${K8S_DEPLOYMENT} -n ${K8S_NAMESPACE} || true
                        kubectl logs -l app=todoapp -n ${K8S_NAMESPACE} --tail=50 || true
                    """
                } else {
                    echo """
            ════════════════════════════════════════════
            ❌ Pipeline Failed!
            ════════════════════════════════════════════
            📋 Check logs above for details
            🔍 Build Number: ${BUILD_NUMBER}
            ════════════════════════════════════════════
            """
                    sh """
                        docker logs todo-node-app || true
                        docker ps -a || true
                    """
                }
            }
        }
        unstable {
            echo "⚠️ Pipeline completed with warnings"
        }
    }
}
