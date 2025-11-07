# Infrastructure Summary

## Overview

This infrastructure has been updated with the following enhancements:

## ✅ Completed Changes

### 1. Custom VPC with CIDR 10.10.0.0/16
- **VPC**: Created custom VPC with CIDR block `10.10.0.0/16`
- **Subnets**: 
  - Public subnets for ALB (one per availability zone)
  - Private subnets for ECS tasks (one per availability zone)
- **Networking**:
  - Internet Gateway for public subnets
  - NAT Gateway for private subnets (configurable per environment)
  - Route tables and associations

### 2. Resource Tagging
All resources are tagged with:
- **Owner**: `mmichal`
- **Project**: `sti-app`
- **Environment**: `dev`, `test`, or `prod`
- **ManagedBy**: `Terraform`

Tags are applied via:
- Provider `default_tags` (applied to all resources)
- Individual resource tags for `Name` attribute

### 3. AWS Secrets Manager
- **Secret**: Created for each environment to store ECR credentials
- **Naming**: `sti-app-{environment}-ecr-credentials`
- **IAM**: ECS task execution role has permissions to read secrets
- **Structure**: Stores username, password (ECR token), and repository URL

### 4. Multi-Environment Support
- **Workspaces**: Using Terraform workspaces (dev, test, prod)
- **State Files**: Separate state files per environment:
  - `sti/dev/terraform.tfstate`
  - `sti/test/terraform.tfstate`
  - `sti/prod/terraform.tfstate`
- **Configuration Files**: Environment-specific `.tfvars` files in `environments/` directory
- **Resource Naming**: All resources include environment suffix

## Infrastructure Components

### VPC & Networking
- **VPC**: `10.10.0.0/16`
- **Availability Zones**: 3 (eu-west-1a, eu-west-1b, eu-west-1c)
- **Public Subnets**: 3 (for ALB)
- **Private Subnets**: 3 (for ECS tasks)
- **NAT Gateway**: Configurable per environment (disabled in dev for cost)

### ECR
- **Repositories**: Separate per environment
  - `sti-app-dev`
  - `sti-app-test`
  - `sti-app-prod`
- **Features**: Image scanning, encryption, lifecycle policies

### ECS
- **Clusters**: One per environment
- **Services**: Fargate-based services
- **Task Definitions**: Environment-specific
- **Networking**: Uses private subnets when NAT Gateway enabled

### ALB
- **Type**: Application Load Balancer
- **Subnets**: Public subnets
- **Target Groups**: Environment-specific

### CloudFront
- **Distribution**: One per environment
- **Origin**: ALB
- **Caching**: Minimal (for dynamic content)

### Secrets Manager
- **Secrets**: One per environment for ECR credentials
- **Access**: ECS task execution role can read secrets

## Environment Configurations

### Dev
- **Desired Count**: 1 task
- **NAT Gateway**: Disabled (cost optimization)
- **CPU**: 256 (0.25 vCPU)
- **Memory**: 512 MB

### Test
- **Desired Count**: 1 task
- **NAT Gateway**: Enabled
- **CPU**: 256 (0.25 vCPU)
- **Memory**: 512 MB

### Prod
- **Desired Count**: 2 tasks (high availability)
- **NAT Gateway**: Enabled
- **CPU**: 256 (0.25 vCPU)
- **Memory**: 512 MB

## File Structure

```
infrastructure/
├── main.tf                 # Provider and Terraform configuration
├── backend.tf              # S3 backend with workspace support
├── variables.tf            # Variable definitions
├── outputs.tf              # Output values
├── vpc.tf                  # VPC, subnets, networking
├── ecr.tf                  # ECR repositories
├── ecs.tf                  # ECS cluster, service, task definition
├── alb.tf                  # Application Load Balancer
├── cloudfront.tf           # CloudFront distribution
├── iam.tf                  # IAM roles and policies
├── secrets.tf              # Secrets Manager
├── environments/
│   ├── dev.tfvars          # Dev environment variables
│   ├── test.tfvars         # Test environment variables
│   └── prod.tfvars         # Prod environment variables
├── ENVIRONMENTS.md         # Multi-environment guide
└── TERRAFORM_BACKEND.md    # Backend configuration guide
```

## Usage

### Initialize Terraform
```bash
cd infrastructure
terraform init
```

### Create Workspaces
```bash
terraform workspace new dev
terraform workspace new test
terraform workspace new prod
```

### Deploy to Environment
```bash
# Select workspace
terraform workspace select dev

# Plan
terraform plan -var-file=environments/dev.tfvars

# Apply
terraform apply -var-file=environments/dev.tfvars
```

## CI/CD Integration

GitHub Actions workflow supports:
- **Automatic environment detection** based on branch
- **Manual deployment** via workflow_dispatch
- **ECR credential updates** in Secrets Manager

Branch mapping:
- `main` → `prod`
- `test` → `test`
- `develop` or others → `dev`

## Security Features

1. **Private Subnets**: ECS tasks in private subnets (when NAT enabled)
2. **Security Groups**: Least privilege access
3. **Secrets Manager**: Secure credential storage
4. **IAM Roles**: Least privilege permissions
5. **Encryption**: ECR and Secrets Manager encryption enabled

## Cost Optimization

1. **Dev Environment**: NAT Gateway disabled
2. **Scaling**: Environment-specific task counts
3. **Resource Sizing**: Minimal CPU/memory for all environments

## Next Steps

1. Review and customize environment configurations
2. Initialize Terraform and create workspaces
3. Deploy to dev environment first
4. Test and validate
5. Deploy to test and prod environments

