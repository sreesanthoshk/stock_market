import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
export interface StockMarketStackProps extends cdk.StackProps {
    /**
     * Optional: Custom backend origin URL if FastAPI is hosted on external App Runner or ALB.
     * If not provided, an AWS Lambda function will be created automatically.
     */
    backendOriginUrl?: string;
}
export declare class StockMarketStack extends cdk.Stack {
    readonly distributionDomainName: string;
    readonly s3BucketName: string;
    constructor(scope: Construct, id: string, props?: StockMarketStackProps);
}
