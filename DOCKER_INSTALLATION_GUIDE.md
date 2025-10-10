# 🐳 **DOCKER INSTALLATION GUIDE FOR LINUX**

## **🚀 DOCKER INSTALLATION METHODS**

Your system doesn't have Docker installed. Here are several methods to install Docker on Linux:

---

## **📦 METHOD 1: PACKAGE MANAGER INSTALLATION (RECOMMENDED)**

### **Ubuntu/Debian:**
```bash
# Update package index
apt update

# Install Docker
apt install -y docker.io docker-compose

# Start and enable Docker service
systemctl start docker
systemctl enable docker

# Add user to docker group (optional)
usermod -aG docker $USER
```

### **CentOS/RHEL/Fedora:**
```bash
# Install Docker
yum install -y docker docker-compose
# OR for newer versions:
dnf install -y docker docker-compose

# Start and enable Docker service
systemctl start docker
systemctl enable docker
```

### **Arch Linux:**
```bash
# Install Docker
pacman -S docker docker-compose

# Start and enable Docker service
systemctl start docker
systemctl enable docker
```

---

## **📦 METHOD 2: OFFICIAL DOCKER SCRIPT**

```bash
# Download and run Docker installation script
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Start Docker service
systemctl start docker
systemctl enable docker
```

---

## **📦 METHOD 3: MANUAL INSTALLATION**

### **For Ubuntu/Debian:**
```bash
# Remove old versions
apt remove docker docker-engine docker.io containerd runc

# Install prerequisites
apt update
apt install -y apt-transport-https ca-certificates curl gnupg lsb-release

# Add Docker's official GPG key
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# Add Docker repository
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker Engine
apt update
apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Start Docker service
systemctl start docker
systemctl enable docker
```

---

## **🔧 ROOTLESS DOCKER INSTALLATION**

If you don't have root access, you can install Docker in rootless mode:

```bash
# Install rootless Docker
curl -fsSL https://get.docker.com/rootless | sh

# Add to PATH
export PATH=/home/$USER/bin:$PATH

# Start rootless Docker
systemctl --user start docker
systemctl --user enable docker

# Set environment variables
export DOCKER_HOST=unix:///run/user/$(id -u)/docker.sock
```

---

## **🐳 ALTERNATIVE: USE PODMAN (DOCKER ALTERNATIVE)**

If Docker installation fails, you can use Podman as a Docker alternative:

```bash
# Install Podman
apt install -y podman podman-compose
# OR
yum install -y podman podman-compose

# Create Docker alias
echo 'alias docker=podman' >> ~/.bashrc
echo 'alias docker-compose=podman-compose' >> ~/.bashrc
source ~/.bashrc
```

---

## **🔍 VERIFICATION COMMANDS**

After installation, verify Docker is working:

```bash
# Check Docker version
docker --version

# Check Docker Compose version
docker-compose --version

# Test Docker installation
docker run hello-world

# Check Docker service status
systemctl status docker
```

---

## **🚀 DEPLOY PONYXPRESS AFTER DOCKER INSTALLATION**

Once Docker is installed, you can deploy PonyXpress:

```bash
# Build the cosmic image
docker build -t ponyxpress:cosmic-ultimate .

# Deploy with Docker Compose
docker-compose up -d

# Check deployment status
docker ps

# Test the deployment
curl http://localhost:3000/api/universal/health
```

---

## **🔧 TROUBLESHOOTING**

### **Permission Denied Error:**
```bash
# Add user to docker group
usermod -aG docker $USER

# Logout and login again, or run:
newgrp docker
```

### **Docker Service Not Starting:**
```bash
# Check Docker service status
systemctl status docker

# Start Docker service
systemctl start docker

# Enable Docker to start on boot
systemctl enable docker
```

### **Docker Compose Not Found:**
```bash
# Install Docker Compose manually
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Verify installation
docker-compose --version
```

---

## **🌐 CLOUD DEPLOYMENT ALTERNATIVES**

If local Docker installation is problematic, consider these cloud options:

### **1. Docker Hub + Cloud Instance:**
- Deploy to AWS EC2, Google Cloud, or DigitalOcean
- Use pre-configured Docker images

### **2. Container Services:**
- AWS ECS/Fargate
- Google Cloud Run
- Azure Container Instances

### **3. Kubernetes Services:**
- AWS EKS
- Google GKE
- Azure AKS

---

## **📞 NEXT STEPS**

1. **Choose installation method** based on your system and permissions
2. **Install Docker and Docker Compose**
3. **Verify installation** with test commands
4. **Deploy PonyXpress** using the provided Docker files
5. **Test deployment** to ensure everything works

---

## **🎯 QUICK DEPLOYMENT SCRIPT**

Here's a complete script to install Docker and deploy PonyXpress:

```bash
#!/bin/bash

echo "🐳 Installing Docker and deploying PonyXpress..."

# Install Docker (Ubuntu/Debian)
apt update
apt install -y docker.io docker-compose

# Start Docker service
systemctl start docker
systemctl enable docker

# Build and deploy PonyXpress
cd /path/to/ponyxpress
docker build -t ponyxpress:cosmic-ultimate .
docker-compose up -d

# Test deployment
sleep 30
curl http://localhost:3000/api/universal/health

echo "🎉 PonyXpress deployment complete!"
```

**🐳 Choose your preferred installation method and get your cosmic platform running on Docker! 🐳**
