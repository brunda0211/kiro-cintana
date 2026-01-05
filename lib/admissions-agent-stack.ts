import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as lambdaEventSources from 'aws-cdk-lib/aws-lambda-event-sources';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as ecr from 'aws-cdk-lib/aws-ecr';

export class AdmissionsAgentStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // ========================================
    // S3 Bucket for Knowledge Base Documents
    // ========================================
    const knowledgeBaseBucket = new s3.Bucket(this, 'KnowledgeBaseBucket', {
      bucketName: `admissions-agent-kb-${this.account}`,
      versioned: true,
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      autoDeleteObjects: false,
    });

    // Grant Bedrock access to the bucket
    knowledgeBaseBucket.addToResourcePolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        principals: [new iam.ServicePrincipal('bedrock.amazonaws.com')],
        actions: [
          's3:GetObject',
          's3:ListBucket',
        ],
        resources: [
          knowledgeBaseBucket.bucketArn,
          `${knowledgeBaseBucket.bucketArn}/*`,
        ],
        conditions: {
          StringEquals: {
            'aws:SourceAccount': this.account,
          },
        },
      })
    );

    // Output the bucket name
    new cdk.CfnOutput(this, 'KnowledgeBaseBucketName', {
      value: knowledgeBaseBucket.bucketName,
      description: 'S3 bucket for knowledge base documents',
      exportName: 'AdmissionsAgent-KnowledgeBaseBucket',
    });

    // ========================================
    // DynamoDB Tables
    // ========================================
    
    // WhatsappSessions table
    const sessionsTable = new dynamodb.Table(this, 'WhatsappSessionsTable', {
      tableName: 'WhatsappSessions',
      partitionKey: {
        name: 'phone_number',
        type: dynamodb.AttributeType.STRING,
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      pointInTimeRecovery: true,
    });

    // WhatsAppMessageTracking table
    const messageTrackingTable = new dynamodb.Table(this, 'WhatsAppMessageTrackingTable', {
      tableName: 'WhatsAppMessageTracking',
      partitionKey: {
        name: 'eum_msg_id',
        type: dynamodb.AttributeType.STRING,
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      pointInTimeRecovery: true,
    });

    // Output table names
    new cdk.CfnOutput(this, 'SessionsTableName', {
      value: sessionsTable.tableName,
      description: 'DynamoDB table for WhatsApp sessions',
      exportName: 'AdmissionsAgent-SessionsTable',
    });

    new cdk.CfnOutput(this, 'MessageTrackingTableName', {
      value: messageTrackingTable.tableName,
      description: 'DynamoDB table for WhatsApp message tracking',
      exportName: 'AdmissionsAgent-MessageTrackingTable',
    });

    // ========================================
    // SQS Queue for WhatsApp Messages
    // ========================================
    
    // Dead-letter queue
    const whatsappDLQ = new sqs.Queue(this, 'WhatsAppMessageDLQ', {
      queueName: 'admissions-agent-whatsapp-dlq',
      retentionPeriod: cdk.Duration.days(14),
    });

    // Main WhatsApp message queue
    const whatsappQueue = new sqs.Queue(this, 'WhatsAppMessageQueue', {
      queueName: 'admissions-agent-whatsapp-queue',
      visibilityTimeout: cdk.Duration.seconds(300),
      retentionPeriod: cdk.Duration.days(4),
      deadLetterQueue: {
        queue: whatsappDLQ,
        maxReceiveCount: 3,
      },
    });

    // Output queue URLs
    new cdk.CfnOutput(this, 'WhatsAppQueueUrl', {
      value: whatsappQueue.queueUrl,
      description: 'SQS queue URL for WhatsApp messages',
      exportName: 'AdmissionsAgent-WhatsAppQueueUrl',
    });

    new cdk.CfnOutput(this, 'WhatsAppDLQUrl', {
      value: whatsappDLQ.queueUrl,
      description: 'SQS dead-letter queue URL for failed WhatsApp messages',
      exportName: 'AdmissionsAgent-WhatsAppDLQUrl',
    });

    // ========================================
    // IAM Role for AgentCore
    // ========================================
    
    const agentCoreRole = new iam.Role(this, 'AgentCoreExecutionRole', {
      roleName: 'AdmissionsAgentCoreExecutionRole',
      assumedBy: new iam.CompositePrincipal(
        new iam.ServicePrincipal('bedrock.amazonaws.com'),
        new iam.ServicePrincipal('lambda.amazonaws.com')
      ),
      description: 'Execution role for Bedrock AgentCore',
    });

    // Bedrock permissions
    agentCoreRole.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
          'bedrock:InvokeModel',
          'bedrock:InvokeModelWithResponseStream',
          'bedrock:Retrieve',
          'bedrock:RetrieveAndGenerate',
        ],
        resources: ['*'],
      })
    );

    // S3 permissions for knowledge base
    knowledgeBaseBucket.grantRead(agentCoreRole);

    // DynamoDB permissions
    sessionsTable.grantReadWriteData(agentCoreRole);
    messageTrackingTable.grantReadWriteData(agentCoreRole);

    // SQS permissions
    whatsappQueue.grantSendMessages(agentCoreRole);

    // CloudWatch Logs permissions
    agentCoreRole.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
          'logs:CreateLogGroup',
          'logs:CreateLogStream',
          'logs:PutLogEvents',
        ],
        resources: ['*'],
      })
    );

    // Output the role ARN
    new cdk.CfnOutput(this, 'AgentCoreRoleArn', {
      value: agentCoreRole.roleArn,
      description: 'IAM role ARN for AgentCore execution',
      exportName: 'AdmissionsAgent-AgentCoreRoleArn',
    });

    // ========================================
    // ECR Repository for AgentCore
    // ========================================
    
    const agentCoreRepository = new ecr.Repository(this, 'AgentCoreRepository', {
      repositoryName: 'admissions-agent-core',
      imageScanOnPush: true,
      imageTagMutability: ecr.TagMutability.MUTABLE,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      lifecycleRules: [
        {
          description: 'Keep last 10 images',
          maxImageCount: 10,
        },
      ],
    });

    // Output the repository URI
    new cdk.CfnOutput(this, 'AgentCoreRepositoryUri', {
      value: agentCoreRepository.repositoryUri,
      description: 'ECR repository URI for AgentCore container images',
      exportName: 'AdmissionsAgent-AgentCoreRepositoryUri',
    });

    // ========================================
    // Lambda Layers
    // ========================================
    
    // Salesforce layer
    const salesforceLayer = new lambda.LayerVersion(this, 'SalesforceLayer', {
      code: lambda.Code.fromAsset('lambda/layers/salesforce/salesforce-layer.zip'),
      compatibleRuntimes: [lambda.Runtime.PYTHON_3_12],
      description: 'Salesforce simple-salesforce library',
    });

    // Twilio layer
    const twilioLayer = new lambda.LayerVersion(this, 'TwilioLayer', {
      code: lambda.Code.fromAsset('lambda/layers/twilio/twilio-layer.zip'),
      compatibleRuntimes: [lambda.Runtime.PYTHON_3_12],
      description: 'Twilio WhatsApp API library',
    });

    // ========================================
    // Lambda Functions
    // ========================================
    
    // Form Submission Lambda
    const formSubmissionLambda = new lambda.Function(this, 'FormSubmissionFunction', {
      functionName: 'admissions-agent-form-submission',
      runtime: lambda.Runtime.PYTHON_3_12,
      handler: 'lambda_function.lambda_handler',
      code: lambda.Code.fromAsset('lambda/form-submission'),
      timeout: cdk.Duration.seconds(15),
      memorySize: 256,
      layers: [salesforceLayer],
      environment: {
        SF_USERNAME: process.env.SF_USERNAME || '',
        SF_PASSWORD: process.env.SF_PASSWORD || '',
        SF_TOKEN: process.env.SF_TOKEN || '',
      },
    });

    // WhatsApp Sender Lambda
    const whatsappSenderLambda = new lambda.Function(this, 'WhatsAppSenderFunction', {
      functionName: 'admissions-agent-whatsapp-sender',
      runtime: lambda.Runtime.PYTHON_3_12,
      handler: 'lambda_function.lambda_handler',
      code: lambda.Code.fromAsset('lambda/whatsapp-sender'),
      timeout: cdk.Duration.seconds(30),
      memorySize: 256,
      layers: [twilioLayer],
      environment: {
        TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID || '',
        TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN || '',
        TWILIO_PHONE_NUMBER: process.env.TWILIO_PHONE_NUMBER || '',
        MESSAGE_TRACKING_TABLE: messageTrackingTable.tableName,
      },
    });

    // Grant permissions
    messageTrackingTable.grantReadWriteData(whatsappSenderLambda);
    whatsappQueue.grantConsumeMessages(whatsappSenderLambda);

    // Add SQS trigger
    whatsappSenderLambda.addEventSource(
      new lambdaEventSources.SqsEventSource(whatsappQueue, {
        batchSize: 10,
      })
    );

    // Agent Proxy Lambda (Node.js with streaming)
    const agentProxyLambda = new lambda.Function(this, 'AgentProxyFunction', {
      functionName: 'admissions-agent-proxy',
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('lambda/agent-proxy'),
      timeout: cdk.Duration.seconds(300),
      memorySize: 512,
      environment: {
        AWS_REGION: this.region,
        AGENT_ID: process.env.AGENT_ID || '',
        AGENT_ALIAS_ID: process.env.AGENT_ALIAS_ID || 'TSTALIASID',
      },
    });

    // Grant Bedrock permissions to agent proxy
    agentProxyLambda.addToRolePolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
          'bedrock:InvokeAgent',
          'bedrock:InvokeModel',
          'bedrock:InvokeModelWithResponseStream',
        ],
        resources: ['*'],
      })
    );

    // ========================================
    // API Gateway for Form Submission
    // ========================================
    
    const api = new apigateway.RestApi(this, 'AdmissionsAgentAPI', {
      restApiName: 'Admissions Agent API',
      description: 'API for form submission',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization'],
      },
    });

    // Form submission endpoint
    const formResource = api.root.addResource('submit-form');
    formResource.addMethod(
      'POST',
      new apigateway.LambdaIntegration(formSubmissionLambda)
    );

    // Output API URL
    new cdk.CfnOutput(this, 'FormSubmissionApiUrl', {
      value: api.url,
      description: 'API Gateway URL for form submission',
      exportName: 'AdmissionsAgent-FormSubmissionApiUrl',
    });

    // ========================================
    // Lambda Function URL for Agent Proxy
    // ========================================
    
    const agentProxyFunctionUrl = agentProxyLambda.addFunctionUrl({
      authType: lambda.FunctionUrlAuthType.NONE,
      cors: {
        allowedOrigins: ['*'],
        allowedMethods: [lambda.HttpMethod.POST, lambda.HttpMethod.OPTIONS],
        allowedHeaders: ['Content-Type'],
      },
      invokeMode: lambda.InvokeMode.RESPONSE_STREAM,
    });

    // Output Function URL
    new cdk.CfnOutput(this, 'AgentProxyFunctionUrl', {
      value: agentProxyFunctionUrl.url,
      description: 'Lambda Function URL for agent proxy (SSE streaming)',
      exportName: 'AdmissionsAgent-AgentProxyFunctionUrl',
    });
  }
}
