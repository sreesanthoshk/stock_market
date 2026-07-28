import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as path from 'path';

export interface StockMarketStackProps extends cdk.StackProps {
  /**
   * Optional: Custom backend origin URL if FastAPI is hosted on external App Runner or ALB.
   * If not provided, an AWS Lambda function will be created automatically.
   */
  backendOriginUrl?: string;
}

export class StockMarketStack extends cdk.Stack {
  public readonly distributionDomainName: string;
  public readonly s3BucketName: string;

  constructor(scope: Construct, id: string, props?: StockMarketStackProps) {
    super(scope, id, props);

    // -------------------------------------------------------------
    // 1. Amazon S3 Bucket (Private, Block All Public Access)
    // -------------------------------------------------------------
    const websiteBucket = new s3.Bucket(this, 'StockMarketSpaBucket', {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    this.s3BucketName = websiteBucket.bucketName;

    // -------------------------------------------------------------
    // 2. CloudFront Origin Access Control (OAC) for S3
    // -------------------------------------------------------------
    const s3Origin = origins.S3BucketOrigin.withOriginAccessControl(websiteBucket);

    // -------------------------------------------------------------
    // 3. FastAPI Serverless Backend (Native AWS Lambda Python Package)
    // -------------------------------------------------------------
    let apiBackendOrigin: cloudfront.IOrigin;

    if (props?.backendOriginUrl) {
      const cleanUrl = props.backendOriginUrl.replace(/^https?:\/\//, '');
      apiBackendOrigin = new origins.HttpOrigin(cleanUrl, {
        protocolPolicy: cloudfront.OriginProtocolPolicy.HTTPS_ONLY,
      });
    } else {
      // Deploy backend Python package as AWS Lambda function (zero Docker daemon dependency)
      const backendLambda = new lambda.Function(this, 'StockMarketFastApiLambda', {
        runtime: lambda.Runtime.PYTHON_3_11,
        handler: 'main.handler',
        code: lambda.Code.fromAsset(path.join(__dirname, '../../backend_lambda')),
        memorySize: 512,
        timeout: cdk.Duration.seconds(30),
        environment: {
          ALLOWED_ORIGINS: '*',
          DATABASE_URL: 'sqlite:////tmp/portfolio.db',
        },
      });

      const functionUrl = backendLambda.addFunctionUrl({
        authType: lambda.FunctionUrlAuthType.NONE,
        cors: {
          allowedOrigins: ['*'],
          allowedMethods: [lambda.HttpMethod.ALL],
          allowedHeaders: ['*'],
        },
      });

      // Extract domain name from Lambda Function URL (https://<domain>/ -> <domain>)
      const lambdaDomain = cdk.Fn.select(2, cdk.Fn.split('/', functionUrl.url));

      apiBackendOrigin = new origins.HttpOrigin(lambdaDomain, {
        protocolPolicy: cloudfront.OriginProtocolPolicy.HTTPS_ONLY,
      });

      new cdk.CfnOutput(this, 'BackendLambdaFunctionUrl', {
        value: functionUrl.url,
        description: 'AWS Lambda Function URL for FastAPI Backend',
      });
    }

    // -------------------------------------------------------------
    // 4. AWS CloudFront Distribution with SPA Routing & /api/* proxy
    // -------------------------------------------------------------
    const distribution = new cloudfront.Distribution(this, 'StockMarketCloudFrontDist', {
      comment: 'CloudFront Distribution for Stock Market Dashboard Angular SPA + FastAPI Backend',
      defaultRootObject: 'index.html',
      priceClass: cloudfront.PriceClass.PRICE_CLASS_100,

      // SPA Default Behavior -> S3 Bucket
      defaultBehavior: {
        origin: s3Origin,
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        compress: true,
        allowedMethods: cloudfront.AllowedMethods.ALLOW_GET_HEAD_OPTIONS,
        cachedMethods: cloudfront.CachedMethods.CACHE_GET_HEAD_OPTIONS,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
      },

      // Custom Error Responses for SPA Client-Side Routing (Angular Router)
      errorResponses: [
        {
          httpStatus: 403,
          responseHttpStatus: 200,
          responsePagePath: '/index.html',
          ttl: cdk.Duration.seconds(0),
        },
        {
          httpStatus: 404,
          responseHttpStatus: 200,
          responsePagePath: '/index.html',
          ttl: cdk.Duration.seconds(0),
        },
      ],

      // Additional Behavior -> Route /api/* requests to FastAPI Backend
      additionalBehaviors: {
        '/api/*': {
          origin: apiBackendOrigin,
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          allowedMethods: cloudfront.AllowedMethods.ALLOW_ALL,
          cachePolicy: cloudfront.CachePolicy.CACHING_DISABLED,
          originRequestPolicy: cloudfront.OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER,
        },
      },
    });

    this.distributionDomainName = distribution.distributionDomainName;

    // -------------------------------------------------------------
    // Stack Outputs
    // -------------------------------------------------------------
    new cdk.CfnOutput(this, 'CloudFrontURL', {
      value: `https://${distribution.distributionDomainName}`,
      description: 'Public Website CloudFront URL for Stock Market Dashboard SPA',
    });

    new cdk.CfnOutput(this, 'CloudFrontDistributionId', {
      value: distribution.distributionId,
      description: 'CloudFront Distribution ID (used for cache invalidation)',
    });

    new cdk.CfnOutput(this, 'S3BucketName', {
      value: websiteBucket.bucketName,
      description: 'S3 Bucket Name storing Angular static files',
    });
  }
}
