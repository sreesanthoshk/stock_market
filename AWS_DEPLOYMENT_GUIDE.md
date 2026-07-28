# Stock Market Dashboard - AWS CloudFront Deployment Guide

This guide explains step-by-step how to deploy your **Angular Stock Market Dashboard** frontend and **FastAPI** backend to AWS using **Amazon S3**, **AWS CloudFront**, and **AWS App Runner** (or AWS Lambda).

---

## 🏛️ Architecture Overview

```
                                +---------------------------------------+
                                |            End User / Client          |
                                +-------------------+-------------------+
                                                    |
                                                    | HTTPS
                                                    v
                                +-------------------+-------------------+
                                |    AWS CloudFront Distribution        |
                                +---------+-------------------+---------+
                                          |                   |
                         Static Assets    |                   | API Requests
                         (/*)             |                   | (/api/*)
                                          v                   v
                      +-------------------+---+   +-----------+-------------------+
                      |   Amazon S3 Bucket    |   |     AWS App Runner / ECS        |
                      | (Angular SPA Assets)  |   |    (FastAPI Python Container) |
                      +-----------------------+   +-------------------+-----------+
                                                                      |
                                                                      | Database
                                                                      v
                                                          +-----------+-----------+
                                                          |  Amazon RDS PostgreSQL |
                                                          |  or Persistent SQLite |
                                                          +-----------------------+
```

### Why CloudFront?
1. **Global Content Delivery Network (CDN)**: Fast static file delivery worldwide with low latency.
2. **SPA Deep Link Support**: Custom error responses (403/404 -> `/index.html` with HTTP 200) ensure Angular router deep links (`/portfolio`, `/watchlist`, `/scanner`) work seamlessly on page refresh.
3. **Single-Domain Reverse Proxy**: CloudFront routes frontend requests (`/*`) to S3 and backend requests (`/api/*`) to FastAPI. This **eliminates CORS security issues**.

---

## 📋 Prerequisites

Before deploying, ensure you have installed:

1. **AWS CLI** (configured with your AWS credentials):
   ```bash
   aws configure
   ```
2. **Node.js (v18+) & npm**:
   ```bash
   node -v
   npm -v
   ```
3. **AWS CDK CLI**:
   ```bash
   npm install -g aws-cdk
   ```
4. **Docker** (optional, required if building backend container for AWS App Runner / ECR):
   ```bash
   docker --version
   ```

---

## 🚀 Step-by-Step Deployment Instructions

### Method 1: Automated Deployment Script (Recommended)

Run the included automated script which builds your Angular app, deploys the AWS infrastructure, uploads static files to S3, and invalidates CloudFront cache:

- **On Windows (PowerShell)**:
  ```powershell
  .\deploy.ps1
  ```
- **On Linux / macOS**:
  ```bash
  chmod +x deploy.sh
  ./deploy.sh
  ```

---

### Method 2: Manual Step-by-Step Deployment

#### Step 1: Build the Production Angular Frontend
```bash
npm install
npm run build -- --configuration production
```
This outputs static production files in `./dist/stock-market-dashboard/browser/` using the production environment settings (`environment.prod.ts`), which sets `apiUrl: '/api'`.

#### Step 2: Bootstrap & Deploy AWS Infrastructure (AWS CDK)
Navigate to the `aws-cdk` directory:
```bash
cd aws-cdk
npm install
npm run build

# Bootstrap your AWS account for CDK (only needed once per AWS region)
npx cdk bootstrap

# Deploy the S3 + CloudFront stack
npx cdk deploy
```
Copy the `CloudFrontURL`, `CloudFrontDistributionId`, and `S3BucketName` outputs printed in your terminal.

#### Step 3: Upload Frontend Assets to S3
From the project root directory:
```bash
aws s3 sync ./dist/stock-market-dashboard/browser s3://YOUR_S3_BUCKET_NAME/ --delete
```

#### Step 4: Invalidate CloudFront Cache
To ensure users immediately see your latest Angular deployment:
```bash
aws cloudfront create-invalidation --distribution-id YOUR_DISTRIBUTION_ID --paths "/*"
```

---

## 🐍 Deploying the FastAPI Backend to AWS

You have two main options for hosting your FastAPI backend on AWS:

### Option A: AWS App Runner (Recommended for Containers)

1. Build and push the Docker image to Amazon ECR (Elastic Container Registry):
   ```bash
   # Create ECR repository
   aws ecr create-repository --repository-name stock-portfolio-backend

   # Log in to ECR
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com

   # Build and tag container
   docker build -t stock-portfolio-backend ./backend
   docker tag stock-portfolio-backend:latest YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/stock-portfolio-backend:latest

   # Push image
   docker push YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/stock-portfolio-backend:latest
   ```

2. Create an **App Runner Service** from the AWS Console pointing to your ECR image, exposing port `8000`.

3. Update the `backendOriginUrl` property in `aws-cdk/lib/stock-market-stack.ts` with your App Runner service URL and re-deploy CDK:
   ```bash
   cd aws-cdk
   npx cdk deploy
   ```

### Option B: AWS Lambda + API Gateway (Serverless)

`backend/main.py` is pre-configured with `Mangum`:
```python
from mangum import Mangum
handler = Mangum(app)
```
You can deploy `backend/` directly as an AWS Lambda function with HTTP API Gateway.

---

## 📁 File Structure of Deployment Changes

- `src/environments/environment.prod.ts`: Production environment config (`apiUrl: '/api'`).
- `src/environments/environment.ts`: Development environment config (`apiUrl: 'http://127.0.0.1:8000'`).
- `angular.json`: Updated with `fileReplacements` for production build.
- `src/app/core/services/portfolio.service.ts`: Dynamically uses `environment.apiUrl`.
- `backend/Dockerfile`: Multi-stage Docker container build.
- `backend/requirements.txt`: Locked production Python dependencies.
- `backend/database.py`: Reads `DATABASE_URL` from environment variables.
- `backend/main.py`: Supports dynamic CORS and Mangum handler.
- `aws-cdk/`: AWS CDK TypeScript infrastructure project.
- `deploy.ps1` & `deploy.sh`: One-click deployment scripts.

---

## 🔍 Verification & Testing

1. **Access Website**: Open your `CloudFrontURL` (e.g. `https://d111111abcdef8.cloudfront.net`) in your browser.
2. **Test SPA Navigation**: Refresh the browser on pages like `/portfolio` or `/watchlist` to verify Angular SPA routing works without 404 errors.
3. **Test API Operations**: Buy or sell stocks in the dashboard to verify `/api/buy`, `/api/portfolio`, `/api/sell` calls are proxied through CloudFront.
