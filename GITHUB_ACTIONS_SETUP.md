# GitHub Actions AWS Authentication Setup

This guide explains how to set up AWS authentication for GitHub Actions workflows.

## Authentication Options

There are two authentication methods available:

### Option 1: OIDC (Recommended - More Secure) ⭐

**Benefits:**
- No long-lived credentials stored in GitHub
- Automatic credential rotation
- Fine-grained access control
- Better security posture

**How it works:**
- GitHub Actions uses OpenID Connect (OIDC) to authenticate
- AWS trusts GitHub's OIDC provider
- Temporary credentials are issued per workflow run

### Option 2: Access Keys (Simpler - Less Secure)

**Benefits:**
- Simpler setup
- Works immediately

**Drawbacks:**
- Long-lived credentials stored in GitHub
- Manual rotation required
- Higher security risk if compromised

## Setup Instructions

### Option 1: OIDC Setup (Recommended)

#### Step 1: Deploy IAM Resources

1. Update `variables.tf` or create `terraform.tfvars` with your GitHub repository:

```hcl
github_repository = "your-username/sti"  # Replace with your actual repo
```

2. Apply Terraform to create the IAM role:

```bash
cd infrastructure
terraform workspace select dev  # or test/prod
terraform apply
```

3. Get the IAM role ARN from outputs:

```bash
terraform output github_actions_role_arn
```

#### Step 2: Configure GitHub Secrets

1. Go to your GitHub repository
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Add the following secrets:
   - **Name**: `AWS_ROLE_ARN`
     **Value**: The ARN from step 1 (e.g., `arn:aws:iam::123456789012:role/sti-app-github-actions-role`)
   - **Name**: `CLOUDFRONT_DISTRIBUTION_ID` (Optional but recommended)
     **Value**: Get from Terraform output: `terraform output cloudfront_distribution_id`
     - If not set, the workflow will query CloudFront to find the distribution

#### Step 3: Verify Workflow

The workflow is already configured to use OIDC. Push to your repository to test:

```bash
git push origin main
```

### Option 2: Access Keys Setup

#### Step 1: Create IAM User (Optional - if not using OIDC)

If you prefer access keys, create an IAM user with the same permissions:

```bash
aws iam create-user --user-name github-actions-user
```

Attach the policy from the GitHub Actions role, or create a similar policy.

#### Step 2: Create Access Keys

```bash
aws iam create-access-key --user-name github-actions-user
```

Save the `AccessKeyId` and `SecretAccessKey`.

#### Step 3: Configure GitHub Secrets

1. Go to your GitHub repository
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Add these secrets:
   - **Name**: `AWS_ACCESS_KEY_ID`
     **Value**: Your access key ID
   - **Name**: `AWS_SECRET_ACCESS_KEY`
     **Value**: Your secret access key
   - **Name**: `USE_ACCESS_KEYS`
     **Value**: `true` (to enable access key authentication)
   - **Name**: `CLOUDFRONT_DISTRIBUTION_ID` (Optional but recommended)
     **Value**: Get from Terraform output: `terraform output cloudfront_distribution_id`

## IAM Permissions Required

The GitHub Actions role/user needs the following permissions:

### ECR Permissions
- `ecr:GetAuthorizationToken`
- `ecr:BatchCheckLayerAvailability`
- `ecr:GetDownloadUrlForLayer`
- `ecr:BatchGetImage`
- `ecr:PutImage`
- `ecr:InitiateLayerUpload`
- `ecr:UploadLayerPart`
- `ecr:CompleteLayerUpload`

### ECS Permissions
- `ecs:DescribeServices`
- `ecs:DescribeTaskDefinition`
- `ecs:DescribeTasks`
- `ecs:ListTasks`
- `ecs:RegisterTaskDefinition`
- `ecs:UpdateService`

### IAM Permissions
- `iam:PassRole` (for ECS task execution and task roles)

### Secrets Manager Permissions
- `secretsmanager:UpdateSecret`
- `secretsmanager:GetSecretValue`
- `secretsmanager:DescribeSecret`

## Workflow Behavior

The workflow triggers **only on push to main branch** and automatically:

1. **Builds Docker image** from `app/Dockerfile`

2. **Logs in to ECR** using AWS credentials

3. **Pushes image to ECR** repository: `sti-app-prod`

4. **Updates ECS service** with new task definition and waits for stability

5. **Invalidates CloudFront cache** for path `/` to ensure fresh content is served

6. **Updates Secrets Manager** with latest ECR credentials (optional step)

## Troubleshooting

### Error: "Not authorized to perform: sts:AssumeRoleWithWebIdentity"

**Solution:**
- Verify the OIDC provider exists in AWS
- Check the GitHub repository name matches the condition in the IAM role
- Ensure the `AWS_ROLE_ARN` secret is correct

### Error: "AccessDenied: User is not authorized to perform: ecr:PutImage"

**Solution:**
- Verify IAM permissions are attached
- Check the ECR repository name matches the policy resource pattern
- Ensure you're using the correct environment

### Error: "ResourceNotFoundException: The task definition does not exist"

**Solution:**
- Ensure Terraform has been applied for the target environment
- Verify the task definition family name matches: `sti-app-{environment}`

## Security Best Practices

1. **Use OIDC** instead of access keys when possible
2. **Limit IAM permissions** to only what's needed
3. **Use environment-specific roles** if deploying to multiple AWS accounts
4. **Enable CloudTrail** to audit GitHub Actions access
5. **Regularly review** IAM policies and remove unused permissions

## Testing the Workflow

1. Make a small change to the code
2. Commit and push to a branch:
   ```bash
   git checkout -b test-deployment
   git add .
   git commit -m "Test deployment"
   git push origin test-deployment
   ```
3. Check GitHub Actions tab for workflow execution
4. Verify deployment in AWS ECS console

## Manual Deployment

You can also trigger deployments manually:

1. Go to **Actions** tab in GitHub
2. Select **Deploy to ECS** workflow
3. Click **Run workflow**
4. Select the environment (dev/test/prod)
5. Click **Run workflow**

