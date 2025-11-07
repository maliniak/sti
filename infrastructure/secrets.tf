# AWS Secrets Manager - ECR Credentials
resource "aws_secretsmanager_secret" "ecr" {
  name        = "${var.app_name}-${var.environment}-ecr-credentials"
  description = "ECR repository credentials for ${var.app_name} ${var.environment} environment"

  tags = {
    Name = "${var.app_name}-${var.environment}-ecr-secret"
  }
}

# Secret version - This should be populated manually or via CI/CD
# Format: {"username":"AWS","password":"<ecr-token>"}
resource "aws_secretsmanager_secret_version" "ecr" {
  secret_id = aws_secretsmanager_secret.ecr.id
  secret_string = jsonencode({
    username = "AWS"
    password = "" # This will be populated by CI/CD or manually
    repository_url = aws_ecr_repository.main.repository_url
  })

  lifecycle {
    ignore_changes = [secret_string]
  }
}

