# AWS Authentication Guide

This guide explains how to authenticate to AWS using access keys for local development and Terraform operations.

## Prerequisites

- AWS Access Key ID
- AWS Secret Access Key
- AWS CLI installed (optional but recommended)

## Method 1: Environment Variables (Recommended for Local Development)

Set the following environment variables in your terminal:

### Linux/macOS (bash/zsh)

```bash
export AWS_ACCESS_KEY_ID="your-access-key-id"
export AWS_SECRET_ACCESS_KEY="your-secret-access-key"
export AWS_DEFAULT_REGION="eu-west-1"
```

To make these persistent, add them to your shell profile (`~/.bashrc`, `~/.zshrc`, etc.):

```bash
echo 'export AWS_ACCESS_KEY_ID="AKIARGND3VYD3SHYBUKT' >> ~/.zshrc
echo 'export AWS_SECRET_ACCESS_KEY="ZG6RGWzMSaf9LDZ9U2t0vRGDZDZZ2L1M388Sg+lw"' >> ~/.zshrc
echo 'export AWS_DEFAULT_REGION="eu-west-1"' >> ~/.zshrc
source ~/.zshrc
```

### Windows (PowerShell)

```powershell
$env:AWS_ACCESS_KEY_ID="your-access-key-id"
$env:AWS_SECRET_ACCESS_KEY="your-secret-access-key"
$env:AWS_DEFAULT_REGION="eu-west-1"
```

For persistent configuration in PowerShell, add to your profile:

```powershell
[System.Environment]::SetEnvironmentVariable('AWS_ACCESS_KEY_ID', 'your-access-key-id', 'User')
[System.Environment]::SetEnvironmentVariable('AWS_SECRET_ACCESS_KEY', 'your-secret-access-key', 'User')
[System.Environment]::SetEnvironmentVariable('AWS_DEFAULT_REGION', 'eu-west-1', 'User')
```

## Method 2: AWS CLI Configuration (Recommended)

Configure AWS CLI with your credentials:

```bash
aws configure
```

You'll be prompted to enter:
- **AWS Access Key ID**: Your access key ID
- **AWS Secret Access Key**: Your secret access key
- **Default region name**: `eu-west-1`
- **Default output format**: `json` (or leave blank)

This creates/updates `~/.aws/credentials` and `~/.aws/config` files.

### Using Named Profiles

You can create multiple profiles for different AWS accounts:

```bash
aws configure --profile sti-project
```

Then use the profile with:

```bash
export AWS_PROFILE=sti-project
```

Or in Terraform, uncomment the `profile` line in `backend.tf`:

```hcl
terraform {
  backend "s3" {
    # ...
    profile = "sti-project"
  }
}
```

## Method 3: Credentials File (Manual)

Create or edit `~/.aws/credentials`:

```ini
[default]
aws_access_key_id = your-access-key-id
aws_secret_access_key = your-secret-access-key

[sti-project]
aws_access_key_id = your-access-key-id
aws_secret_access_key = your-secret-access-key
```

And `~/.aws/config`:

```ini
[default]
region = eu-west-1
output = json

[profile sti-project]
region = eu-west-1
output = json
```

## Verifying Authentication

Test your authentication:

```bash
aws sts get-caller-identity
```

This should return your AWS account ID, user ARN, and user ID.

## For Terraform

Once authenticated, Terraform will automatically use your AWS credentials. Initialize Terraform:

```bash
cd sti/infrastructure
terraform init
terraform plan
```

## Security Best Practices

1. **Never commit credentials**: Add `.aws/` to `.gitignore`
2. **Use IAM roles when possible**: For EC2 instances, use IAM roles instead of access keys
3. **Rotate keys regularly**: Change access keys periodically
4. **Use least privilege**: Grant only necessary permissions
5. **Use temporary credentials**: Consider using AWS SSO or temporary credentials for better security
6. **Environment variables**: Prefer environment variables over hardcoded values

## Required IAM Permissions

Your AWS user/role needs the following permissions:

### For Terraform State (S3 & DynamoDB)
- `s3:GetObject`, `s3:PutObject`, `s3:ListBucket` on `interview-s3-tfstate-2025`
- `dynamodb:GetItem`, `dynamodb:PutItem`, `dynamodb:DeleteItem` on `terraform-state-lock`

### For Infrastructure Deployment
- Full permissions for: ECR, ECS, VPC, ALB, CloudFront, IAM, CloudWatch Logs
- Or use an IAM policy with specific resource permissions

## Troubleshooting

### Error: "Unable to locate credentials"
- Check that environment variables are set: `echo $AWS_ACCESS_KEY_ID`
- Verify AWS CLI configuration: `aws configure list`
- Check credentials file exists: `cat ~/.aws/credentials`

### Error: "Access Denied"
- Verify your access keys are correct
- Check IAM permissions for your user
- Ensure the S3 bucket exists and you have access

### Error: "The security token included in the request is invalid"
- Your access keys may have expired
- Check if your account requires MFA
- Verify the keys are correct

## For GitHub Actions

In GitHub Actions, use secrets (not environment variables in code):

1. Go to your GitHub repository
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Add the following secrets:
   - `AWS_ACCESS_KEY_ID`: Your access key ID
   - `AWS_SECRET_ACCESS_KEY`: Your secret access key

The workflow will automatically use these secrets (see `.github/workflows/deploy.yml`).

