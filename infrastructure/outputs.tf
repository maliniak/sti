output "ecr_repository_url" {
  description = "URL of the ECR repository"
  value       = aws_ecr_repository.main.repository_url
}

output "ecs_cluster_name" {
  description = "Name of the ECS cluster"
  value       = aws_ecs_cluster.main.name
}

output "ecs_service_name" {
  description = "Name of the ECS service"
  value       = aws_ecs_service.main.name
}

output "alb_dns_name" {
  description = "DNS name of the Application Load Balancer"
  value       = aws_lb.main.dns_name
}

output "alb_arn" {
  description = "ARN of the Application Load Balancer"
  value       = aws_lb.main.arn
}

output "cloudfront_domain_name" {
  description = "CloudFront distribution domain name"
  value       = aws_cloudfront_distribution.main.domain_name
}

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID"
  value       = aws_cloudfront_distribution.main.id
}

output "cloudfront_url" {
  description = "Full URL to access the application via CloudFront"
  value       = "https://${aws_cloudfront_distribution.main.domain_name}"
}

output "vpc_id" {
  description = "VPC ID"
  value       = aws_vpc.main.id
}

output "public_subnet_ids" {
  description = "Public subnet IDs"
  value       = aws_subnet.public[*].id
}

output "private_subnet_id" {
  description = "Private subnet ID"
  value       = aws_subnet.private.id
}

output "secrets_manager_arn" {
  description = "ARN of the Secrets Manager secret for ECR"
  value       = aws_secretsmanager_secret.ecr.arn
}

output "secrets_manager_name" {
  description = "Name of the Secrets Manager secret for ECR"
  value       = aws_secretsmanager_secret.ecr.name
}

output "github_actions_role_arn" {
  description = "ARN of the IAM role for GitHub Actions (OIDC)"
  value       = var.github_repository != "" ? aws_iam_role.github_actions[0].arn : "Set github_repository variable to create role"
}
