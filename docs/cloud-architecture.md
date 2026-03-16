# Cloud Architecture Documentation

## Architecture Overview

This document describes the cloud architecture for a scalable tech community platform deployed on AWS.  
The system is designed to ensure high availability, security, and efficient scaling during traffic spikes such as community events or content releases.

## 1. System Overview

This document describes the cloud architecture for a scalable tech community platform hosted on AWS. The platform is designed for high availability, secure access, and predictable scaling under variable traffic (for example, community events, content drops, and announcement spikes).

### Objectives

- Deliver fast global access to web content and APIs.
- Run containerized application services on EC2 with controlled scaling.
- Store transactional data reliably in Amazon RDS.
- Offload static and media assets to Amazon S3.
- Automate build, test, and deployment with GitHub Actions.

### High-Level Stack

- **Edge & Delivery:** Amazon CloudFront
- **Traffic Distribution:** AWS Application Load Balancer (ALB)
- **Compute:** Amazon EC2 (Dockerized app containers)
- **Database:** Amazon RDS (managed relational database)
- **Object Storage:** Amazon S3
- **CI/CD:** GitHub Actions

---

## 2. Architecture Diagram

```mermaid
flowchart TB
	U[Users / Browsers / Mobile Clients] --> CF[CloudFront CDN]

	CF -->|Static assets| S3[(S3 Bucket)]
	CF -->|Dynamic requests| ALB[Application Load Balancer]

	ALB --> EC2A[EC2 Instance A\nDocker Containers]
	ALB --> EC2B[EC2 Instance B\nDocker Containers]
	ALB --> EC2N[EC2 Auto Scaling Group\nAdditional Instances]

	EC2A --> RDS[(Amazon RDS)]
	EC2B --> RDS
	EC2N --> RDS

	GH[GitHub Repository] --> GHA[GitHub Actions CI/CD]
	GHA -->|Build/Test/Deploy| EC2A
	GHA -->|Rolling updates| EC2B
	GHA -->|Scale-aware deploy| EC2N
```

---

## 3. Components Explanation

### CloudFront CDN

- Acts as the global entry layer, reducing latency by serving cached content from edge locations.
- Caches static content (images, JS, CSS, docs) from S3.
- Forwards dynamic API/web requests to the ALB.
- Improves resilience and reduces origin load.

### Application Load Balancer (ALB)

- Receives HTTPS traffic and routes requests to healthy EC2 targets.
- Enables path- or host-based routing if services are split later (e.g., `/api`, `/auth`, `/admin`).
- Supports health checks and graceful failover across instances.

### EC2 with Docker Containers

- Application services run in Docker containers on EC2.
- Provides runtime consistency across environments.
- Works with Auto Scaling Groups to add/remove instances based on CPU, memory, or request metrics.
- Supports rolling deployments with minimal downtime.

### Amazon RDS

- Stores core transactional data such as users, posts, comments, roles, and audit records.
- Managed backups, patching, and monitoring reduce operational overhead.
- Multi-AZ configuration can be used for high availability and automated failover.

### Amazon S3

- Stores static assets and user-generated media (avatars, attachments, community banners).
- Integrates with CloudFront for efficient global distribution.
- Durable storage with lifecycle policies for cost optimization.

### GitHub Actions CI/CD

- Automates linting, tests, image build, and deployment steps.
- Uses environment-based workflows (e.g., staging and production).
- Can enforce branch protections and manual approvals for production releases.

---

## 4. Data Flow

1. A client sends an HTTPS request to the platform domain.
2. CloudFront receives the request.
3. If the request targets cacheable static content, CloudFront serves it from edge cache or fetches it from S3.
4. If the request is dynamic, CloudFront forwards it to the ALB.
5. ALB routes the request to a healthy EC2 instance running the relevant Docker container.
6. The application reads/writes relational data in RDS.
7. For media uploads, the application stores files in S3 and persists references in RDS.
8. The response returns through ALB and CloudFront to the client.

---

## 5. Deployment Workflow

### CI Pipeline (GitHub Actions)

1. Developer pushes code or opens a pull request.
2. GitHub Actions runs validation jobs (lint, tests, security checks).
3. On success, a release workflow builds Docker images and tags artifacts.

### CD Pipeline (GitHub Actions → AWS)

4. Deployment job connects securely to AWS (OIDC or short-lived credentials).
5. Updated containers are rolled out to EC2 instances behind ALB.
6. ALB health checks confirm instance readiness before shifting traffic.
7. Failed health checks trigger rollback logic (previous image/version).

### Recommended Environments

- **Staging:** Mirrors production shape for pre-release verification.
- **Production:** Protected branch + approval gates + post-deploy smoke tests.

---

## 6. Security Considerations

### Network & Access

- Use private subnets for EC2 and RDS where possible.
- Restrict inbound traffic with least-privilege Security Group rules.
- Expose only ALB publicly; keep database inaccessible from the public internet.

### Identity & Secrets

- Use IAM roles for EC2 and deployment workflows instead of long-lived keys.
- Store secrets in AWS Secrets Manager or SSM Parameter Store.
- Rotate database credentials and access tokens regularly.

### Data Protection

- Enforce TLS for all client-to-edge and edge-to-origin traffic.
- Encrypt data at rest for RDS and S3.
- Enable bucket policies to block public S3 access unless explicitly required.

### Monitoring & Audit

- Enable CloudWatch metrics/alarms for ALB, EC2, and RDS.
- Capture access and application logs for incident investigation.
- Track CI/CD activity and deployment history for compliance and rollback confidence.

---

## 7. Scalability Strategy

### Horizontal Scaling

- Scale EC2 instances via Auto Scaling Groups using utilization and request-based policies.
- Keep services stateless so any instance can handle any request.

### Edge & Caching Strategy

- Use CloudFront caching policies to absorb traffic spikes.
- Serve static assets from S3 + CloudFront to reduce load on application servers.

### Database Scaling

- Right-size RDS instance class based on workload patterns.
- Add read replicas for read-heavy scenarios.
- Use indexing, query optimization, and connection pooling to improve throughput.

### Operational Readiness

- Use rolling or blue/green-style deployments to reduce release risk.
- Load test periodically and tune auto-scaling thresholds.
- Define SLOs and alerting thresholds for latency, error rate, and saturation.

---

## Appendix: Assumptions

- Single AWS region for primary deployment, with potential future multi-region expansion.
- Docker images are built in CI and deployed to EC2 hosts running a standard container runtime.
- Initial architecture targets MVP-to-growth stage and can evolve toward ECS/EKS if operational complexity increases.
