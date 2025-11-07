# Multi-Environment Setup Guide

This infrastructure supports multiple environments (dev, test, prod) using Terraform workspaces.

## Terraform Workspaces

Terraform workspaces allow you to manage multiple environments with the same codebase. Each workspace maintains its own state file.

## Available Environments

- **dev**: Development environment
- **test**: Testing environment
- **prod**: Production environment

## Setup Instructions

### 1. Initialize Terraform

```bash
cd sti/infrastructure
terraform init
```

### 2. Create Workspaces

```bash
# Create dev workspace
terraform workspace new dev

# Create test workspace
terraform workspace new test

# Create prod workspace
terraform workspace new prod
```

### 3. List Workspaces

```bash
terraform workspace list
```

### 4. Select Workspace

```bash
# Switch to dev
terraform workspace select dev

# Switch to test
terraform workspace select test

# Switch to prod
terraform workspace select prod
```

### 5. Plan and Apply

For each environment, use the corresponding `.tfvars` file:

```bash
# For dev environment
terraform workspace select dev
terraform plan -var-file=environments/dev.tfvars
terraform apply -var-file=environments/dev.tfvars

# For test environment
terraform workspace select test
terraform plan -var-file=environments/test.tfvars
terraform apply -var-file=environments/test.tfvars

# For prod environment
terraform workspace select prod
terraform plan -var-file=environments/prod.tfvars
terraform apply -var-file=environments/prod.tfvars
```

## State File Organization

State files are stored in S3 with workspace-specific paths:

- Dev: `s3://interview-s3-tfstate-2025/sti/dev/terraform.tfstate`
- Test: `s3://interview-s3-tfstate-2025/sti/test/terraform.tfstate`
- Prod: `s3://interview-s3-tfstate-2025/sti/prod/terraform.tfstate`

## Environment-Specific Configuration

### Dev Environment
- **Desired Count**: 1 task
- **NAT Gateway**: Disabled (cost optimization)
- **CPU**: 256 (0.25 vCPU)
- **Memory**: 512 MB

### Test Environment
- **Desired Count**: 1 task
- **NAT Gateway**: Enabled
- **CPU**: 256 (0.25 vCPU)
- **Memory**: 512 MB

### Prod Environment
- **Desired Count**: 2 tasks (high availability)
- **NAT Gateway**: Enabled
- **CPU**: 256 (0.25 vCPU)
- **Memory**: 512 MB

## Resource Naming

All resources are prefixed with environment name:
- Dev: `sti-app-dev-*`
- Test: `sti-app-test-*`
- Prod: `sti-app-prod-*`

## Tags

All resources are tagged with:
- `Owner`: mmichal
- `Project`: sti-app
- `Environment`: dev/test/prod
- `ManagedBy`: Terraform

## Secrets Manager

Each environment has its own Secrets Manager secret:
- Dev: `sti-app-dev-ecr-credentials`
- Test: `sti-app-test-ecr-credentials`
- Prod: `sti-app-prod-ecr-credentials`

## ECR Repositories

Each environment has its own ECR repository:
- Dev: `sti-app-dev`
- Test: `sti-app-test`
- Prod: `sti-app-prod`

## Best Practices

1. **Always select the correct workspace** before running Terraform commands
2. **Use environment-specific tfvars files** for configuration
3. **Review changes carefully** before applying to prod
4. **Test in dev/test** before deploying to prod
5. **Use separate AWS accounts** for prod if possible (additional security)

## Troubleshooting

### Wrong Workspace Selected

If you apply changes to the wrong environment:

```bash
# Check current workspace
terraform workspace show

# Switch to correct workspace
terraform workspace select <correct-workspace>
```

### State Lock Issues

If you encounter state lock issues:

```bash
# Check DynamoDB table for locks
aws dynamodb scan --table-name terraform-state-lock --region eu-west-1

# Force unlock (use with caution)
terraform force-unlock <lock-id>
```

## CI/CD Integration

Update your GitHub Actions workflow to use workspaces:

```yaml
- name: Select Terraform Workspace
  run: terraform workspace select ${{ github.ref == 'refs/heads/main' && 'prod' || 'dev' }}
```

