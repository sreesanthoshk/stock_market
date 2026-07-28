# PowerShell deployment script for Stock Market Dashboard to AWS S3 & CloudFront

Write-Host "====================================================" -ForegroundColor Cyan
Write-Host " Building Angular SPA and Deploying to AWS CloudFront" -ForegroundColor Cyan
Write-Host "====================================================" -ForegroundColor Cyan

# Step 1: Install frontend dependencies and build production bundle
Write-Host "`n[1/4] Installing Angular dependencies and building production bundle..." -ForegroundColor Yellow
npm install
npm run build -- --configuration production

if ($LASTEXITCODE -ne 0) {
    Write-Host "Error: Angular build failed." -ForegroundColor Red
    exit 1
}

# Step 2: Navigate to CDK directory and install dependencies
Write-Host "`n[2/4] Preparing AWS CDK Infrastructure Stack..." -ForegroundColor Yellow
Set-Location -Path "./aws-cdk"
npm install
npm run build

# Step 3: Deploy AWS CDK Stack
Write-Host "`n[3/4] Deploying AWS CDK Stack (S3 Bucket + CloudFront Distribution)..." -ForegroundColor Yellow
npx cdk deploy --require-approval never

if ($LASTEXITCODE -ne 0) {
    Write-Host "Error: AWS CDK deployment failed. Ensure AWS CLI is configured with valid credentials." -ForegroundColor Red
    Set-Location -Path ".."
    exit 1
}

# Fetch Outputs from CDK
$S3_BUCKET = (aws cloudformation describe-stacks --stack-name StockMarketDashboardStack --query "Stacks[0].Outputs[?OutputKey=='S3BucketName'].OutputValue" --output text).Trim()
$DISTRIBUTION_ID = (aws cloudformation describe-stacks --stack-name StockMarketDashboardStack --query "Stacks[0].Outputs[?OutputKey=='CloudFrontDistributionId'].OutputValue" --output text).Trim()
$CLOUDFRONT_URL = (aws cloudformation describe-stacks --stack-name StockMarketDashboardStack --query "Stacks[0].Outputs[?OutputKey=='CloudFrontURL'].OutputValue" --output text).Trim()

Set-Location -Path ".."

# Step 4: Sync Angular build assets to S3 and invalidate CloudFront cache
Write-Host "`n[4/4] Uploading Angular static files to S3 bucket: $S3_BUCKET..." -ForegroundColor Yellow
aws s3 sync ./dist/stock-market-dashboard/browser s3://$S3_BUCKET/ --delete

Write-Host "`nInvalidating CloudFront cache for distribution: $DISTRIBUTION_ID..." -ForegroundColor Yellow
aws cloudfront create-invalidation --distribution-id $DISTRIBUTION_ID --paths "/*"

Write-Host "`n====================================================" -ForegroundColor Green
Write-Host " Deployment Complete Successfully!" -ForegroundColor Green
Write-Host " Live Website URL: $CLOUDFRONT_URL" -ForegroundColor Green
Write-Host "====================================================" -ForegroundColor Green
