# Terraform Backend Configuration

## S3 Backend Settings

The Terraform state is stored in an S3 bucket: `interview-s3-tfstate-2025`

### Current Backend Configuration

The backend is configured in `infrastructure/backend.tf`:

```hcl
terraform {
  backend "s3" {
    bucket         = "interview-s3-tfstate-2025"
    key            = "sti/terraform.tfstate"
    region         = "eu-west-1"
    encrypt        = true
    dynamodb_table = "terraform-state-lock"
  }
}
```

### Backend Configuration Parameters

| Parameter | Value | Description |
|-----------|-------|-------------|
| `bucket` | `interview-s3-tfstate-2025` | S3 bucket name for storing state |
| `key` | `sti/terraform.tfstate` | Path to state file within bucket |
| `region` | `eu-west-1` | AWS region where bucket is located |
| `encrypt` | `true` | Enable server-side encryption |
| `dynamodb_table` | `terraform-state-lock` | DynamoDB table for state locking (optional) |

### Optional Backend Parameters

You can add these optional parameters if needed:

```hcl
terraform {
  backend "s3" {
    bucket         = "interview-s3-tfstate-2025"
    key            = "sti/terraform.tfstate"
    region         = "eu-west-1"
    encrypt        = true
    dynamodb_table = "terraform-state-lock"
    
    # Optional parameters:
    # profile        = "default"              # AWS profile name
    # role_arn       = "arn:aws:iam::..."     # IAM role ARN for cross-account access
    # kms_key_id     = "arn:aws:kms:..."      # KMS key ID for encryption
    # endpoint       = "s3.amazonaws.com"     # Custom S3 endpoint
    # skip_credentials_validation = false     # Skip AWS credentials validation
    # skip_metadata_api_check     = false     # Skip EC2 metadata API check
    # force_path_style            = false     # Force path-style addressing
  }
}
```

### Prerequisites

Before initializing Terraform, ensure:

1. **S3 Bucket Exists**: The bucket `interview-s3-tfstate-2025` must exist in the specified region
2. **Bucket Versioning**: Recommended to enable versioning on the bucket
3. **Bucket Encryption**: Server-side encryption should be enabled (handled by `encrypt = true`)
4. **IAM Permissions**: Your AWS credentials need:
   - `s3:GetObject` on the state file
   - `s3:PutObject` on the state file
   - `s3:ListBucket` on the bucket
   - `dynamodb:GetItem` on the DynamoDB table (if using state locking)
   - `dynamodb:PutItem` on the DynamoDB table (if using state locking)
   - `dynamodb:DeleteItem` on the DynamoDB table (if using state locking)

### DynamoDB Table for State Locking (Recommended)

To prevent concurrent modifications, create a DynamoDB table for state locking:

**Table Name**: `terraform-state-lock`
**Primary Key**: `LockID` (String)
**Region**: Same as S3 bucket (`eu-west-1`)

**AWS CLI Command to Create Table**:
```bash
aws dynamodb create-table \
  --table-name terraform-state-lock \
  --attribute-definitions AttributeName=LockID,AttributeType=S \
  --key-schema AttributeName=LockID,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region eu-west-1
```

### Initializing Terraform

1. Navigate to the infrastructure directory:
   ```bash
   cd sti/infrastructure
   ```

2. Initialize Terraform (this will configure the backend):
   ```bash
   terraform init
   ```

3. If you need to migrate from local state to S3 backend:
   ```bash
   terraform init -migrate-state
   ```

### Changing Backend Configuration

If you need to change the backend configuration:

1. Update `backend.tf` with new settings
2. Run `terraform init -reconfigure` to reconfigure the backend
3. If migrating to a different backend, use `terraform init -migrate-state`

### State File Organization

For multiple environments or projects, you can use different keys:

- Production: `sti/prod/terraform.tfstate`
- Development: `sti/dev/terraform.tfstate`
- Staging: `sti/staging/terraform.tfstate`

Or use Terraform workspaces:
- Workspace: `prod` → `sti/terraform.tfstate`
- Workspace: `dev` → `sti/terraform.tfstate`

### Security Best Practices

1. **Enable Bucket Versioning**: Allows recovery of previous state versions
2. **Enable Bucket Encryption**: Use KMS for additional security
3. **Use IAM Roles**: Prefer IAM roles over access keys when possible
4. **Restrict Bucket Access**: Use bucket policies to limit access
5. **Enable MFA Delete**: Require MFA for bucket deletion (optional)
6. **Enable Access Logging**: Log all access to the state bucket

### Troubleshooting

**Error: "Error loading state: AccessDenied"**
- Check IAM permissions
- Verify bucket exists and is in the correct region
- Check bucket policy

**Error: "Error acquiring the state lock"**
- Another Terraform operation is in progress
- Check DynamoDB table for stuck locks
- Manually remove lock if operation failed (use caution)

**Error: "Backend configuration changed"**
- Run `terraform init -reconfigure` to update backend configuration

