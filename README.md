# STI Application - Project Structure

This directory contains the complete project structure for the AWS ECS deployment with multi-environment support.

## Directory Structure

```
sti/
├── app/                          # Node.js application
│   ├── src/
│   │   └── index.js             # Main application file
│   ├── package.json             # Node.js dependencies
│   ├── Dockerfile               # Container image definition
│   └── .dockerignore            # Docker ignore file
│
├── infrastructure/               # Terraform infrastructure code
│   ├── backend.tf               # Terraform S3 backend configuration
│   ├── main.tf                  # Main Terraform configuration
│   ├── variables.tf             # Variable definitions
│   ├── outputs.tf               # Output values
│   ├── ecr.tf                   # ECR repository configuration
│   ├── ecs.tf                   # ECS cluster, service, task definition
│   ├── alb.tf                   # Application Load Balancer configuration
│   ├── cloudfront.tf            # CloudFront distribution configuration
│   ├── vpc.tf                   # VPC, subnets, security groups
│   ├── iam.tf                   # IAM roles and policies
│   ├── secrets.tf               # AWS Secrets Manager
│   └── environments/            # Environment-specific configurations
│       ├── dev.tfvars           # Dev environment variables
│       ├── test.tfvars          # Test environment variables
│       └── prod.tfvars          # Prod environment variables
│
├── .github/
│   └── workflows/
│       └── deploy.yml           # GitHub Actions CI/CD workflow
│
├── TERRAFORM_BACKEND.md         # Terraform backend configuration guide
├── ENVIRONMENTS.md              # Multi-environment setup guide
├── INFRASTRUCTURE_SUMMARY.md    # Infrastructure changes summary
└── AWS_AUTHENTICATION.md        # AWS authentication guide
```

## Key Features

- ✅ **Custom VPC**: CIDR 10.10.0.0/16 with public/private subnets
- ✅ **Multi-Environment**: Support for dev, test, and prod environments
- ✅ **Resource Tagging**: All resources tagged with Owner (mmichal) and Project (sti-app)
- ✅ **Secrets Manager**: Secure storage for ECR credentials
- ✅ **Terraform Workspaces**: Separate state files per environment
- ✅ **CI/CD**: GitHub Actions workflow with environment detection

## Terraform Backend Configuration

The Terraform state is stored in S3 bucket: `interview-s3-tfstate-2025`

### Backend Settings

**Location**: `infrastructure/backend.tf`

```hcl
terraform {
  backend "s3" {
    bucket         = "interview-s3-tfstate-2025"
    key            = "sti/${terraform.workspace}/terraform.tfstate"
    region         = "eu-west-1"
    encrypt        = true
    dynamodb_table = "terraform-state-lock"
  }
}
```

State files are organized by workspace:
- `sti/dev/terraform.tfstate`
- `sti/test/terraform.tfstate`
- `sti/prod/terraform.tfstate`

### Prerequisites

Before initializing Terraform:

1. **S3 Bucket**: Ensure `interview-s3-tfstate-2025` exists in `eu-west-1`
2. **DynamoDB Table** (Recommended): Create `terraform-state-lock` table for state locking
3. **IAM Permissions**: Your AWS credentials need appropriate S3 and DynamoDB permissions

### Creating DynamoDB Table for State Locking

```bash
aws dynamodb create-table \
  --table-name terraform-state-lock \
  --attribute-definitions AttributeName=LockID,AttributeType=S \
  --key-schema AttributeName=LockID,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region eu-west-1
```

## Multi-Environment Setup

### Initialize Terraform and Create Workspaces

```bash
cd infrastructure
terraform init

# Create workspaces
terraform workspace new dev
terraform workspace new test
terraform workspace new prod
```

### Deploy to Environment

```bash
# Select workspace
terraform workspace select dev

# Plan with environment-specific variables
terraform plan -var-file=environments/dev.tfvars

# Apply
terraform apply -var-file=environments/dev.tfvars
```

For detailed multi-environment guide, see [ENVIRONMENTS.md](./infrastructure/ENVIRONMENTS.md).

## Environment Configurations

### Dev
- Desired Count: 1 task
- NAT Gateway: Disabled (cost optimization)
- CPU: 256 (0.25 vCPU)
- Memory: 512 MB

### Test
- Desired Count: 1 task
- NAT Gateway: Enabled
- CPU: 256 (0.25 vCPU)
- Memory: 512 MB

### Prod
- Desired Count: 2 tasks (high availability)
- NAT Gateway: Enabled
- CPU: 256 (0.25 vCPU)
- Memory: 512 MB

## Infrastructure Components

### VPC & Networking
- **VPC CIDR**: 10.10.0.0/16
- **Availability Zones**: 3 (eu-west-1a, eu-west-1b, eu-west-1c)
- **Public Subnets**: 3 (for ALB)
- **Private Subnets**: 3 (for ECS tasks)
- **NAT Gateway**: Configurable per environment

### ECR
- Separate repositories per environment:
  - `sti-app-dev`
  - `sti-app-test`
  - `sti-app-prod`

### ECS
- Fargate-based services
- Environment-specific clusters and services
- Tasks in private subnets (when NAT enabled)

### Secrets Manager
- One secret per environment for ECR credentials
- Automatically updated by CI/CD pipeline

## Resource Tagging

All resources are automatically tagged with:
- **Owner**: `mmichal`
- **Project**: `sti-app`
- **Environment**: `dev`, `test`, or `prod`
- **ManagedBy**: `Terraform`

## CI/CD

GitHub Actions workflow supports:
- **Automatic environment detection** based on branch:
  - `main` → `prod`
  - `test` → `test`
  - `develop` or others → `dev`
- **Manual deployment** via workflow_dispatch
- **ECR credential updates** in Secrets Manager

### GitHub Actions Secrets

Configure these secrets in your GitHub repository:
- `AWS_ACCESS_KEY_ID`: AWS access key
- `AWS_SECRET_ACCESS_KEY`: AWS secret key

## Quick Start

1. **Authenticate to AWS** (see [AWS_AUTHENTICATION.md](./AWS_AUTHENTICATION.md))
2. **Set up Terraform backend** (see [TERRAFORM_BACKEND.md](./TERRAFORM_BACKEND.md))
3. **Initialize Terraform**: `cd infrastructure && terraform init`
4. **Create workspaces**: `terraform workspace new dev`
5. **Deploy to dev**: `terraform apply -var-file=environments/dev.tfvars`
6. **Configure GitHub Actions secrets**
7. **Push to branch** to trigger deployment

## Documentation

- [TERRAFORM_BACKEND.md](./TERRAFORM_BACKEND.md) - Backend configuration details
- [ENVIRONMENTS.md](./infrastructure/ENVIRONMENTS.md) - Multi-environment guide
- [INFRASTRUCTURE_SUMMARY.md](./INFRASTRUCTURE_SUMMARY.md) - Infrastructure changes summary
- [AWS_AUTHENTICATION.md](./AWS_AUTHENTICATION.md) - AWS authentication guide

## Next Steps

1. Review infrastructure configuration
2. Set up S3 bucket and DynamoDB table for Terraform state
3. Initialize Terraform and create workspaces
4. Deploy to dev environment first
5. Test and validate
6. Deploy to test and prod environments
7. Configure GitHub Actions secrets
8. Set up CI/CD pipeline
