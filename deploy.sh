#!/usr/bin/env bash
set -e

echo "===================================================="
echo " Building Angular SPA and Deploying to AWS CloudFront"
echo "===================================================="

# Step 1: Install frontend dependencies and build production bundle
echo -e "\n[1/4] Installing Angular dependencies and building production bundle..."
npm install
npm run build -- --configuration production

# Step 2: Navigate to CDK directory and install dependencies
echo -e "\n[2/4] Preparing AWS CDK Infrastructure Stack..."
cd aws-cdk
npm install
npm run build

# Step 3: Deploy AWS CDK Stack
echo -e "\n[3/4] Deploying AWS CDK Stack (S3 Bucket + CloudFront Distribution)..."
npx cdk deploy --require-approval never

# Fetch Outputs from CDK
S3_BUCKET=$(aws cloudformation describe-stacks --stack-name StockMarketDashboardStack --query "Stacks[0].Outputs[?OutputKey=='S3BucketName'].OutputValue" --output text | tr -d '\r')
DISTRIBUTION_ID=$(aws cloudformation describe-stacks --stack-name StockMarketDashboardStack --query "Stacks[0].Outputs[?OutputKey=='CloudFrontDistributionId'].OutputValue" --output text | tr -d '\r')
CLOUDFRONT_URL=$(aws cloudformation describe-stacks --stack-name StockMarketDashboardStack --query "Stacks[0].Outputs[?OutputKey=='CloudFrontURL'].OutputValue" --output text | tr -d '\r')

cd ..

# Step 4: Sync Angular build assets to S3 and invalidate CloudFront cache
echo -e "\n[4/4] Uploading Angular static files to S3 bucket: $S3_BUCKET..."
aws s3 sync ./dist/stock-market-dashboard/browser s3://$S3_BUCKET/ --delete

echo -e "\nInvalidating CloudFront cache for distribution: $DISTRIBUTION_ID..."
aws cloudfront create-invalidation --distribution-id $DISTRIBUTION_ID --paths "/*"

echo "===================================================="
echo " Deployment Complete Successfully!"
echo " Live Website URL: $CLOUDFRONT_URL"
echo "===================================================="
