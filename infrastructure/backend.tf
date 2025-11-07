terraform {
  backend "s3" {
    bucket         = "interview-s3-tfstate-2025"
    key            = "sti/dev/terraform.tfstate"
    region         = "eu-west-1"
    encrypt        = true
    dynamodb_table = "terraform-state-lock"  # Optional: for state locking
    # profile        = "default"  # Optional: AWS profile name
  }
}

