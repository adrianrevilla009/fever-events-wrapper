---
name: fever-delivery
description: Change the pipelines, Docker image, Kubernetes files, ArgoCD or Terraform of fever-events. Use for anything that affects how it is built, configured or deployed.
---

**What happens after a merge to `main`:** GitHub Actions tests, builds `adrian2606/fever-events:sha-…` and pushes it to
Docker Hub. ArgoCD's Image Updater finds the tag, writes it to git, and ArgoCD deploys it. So a merge is a deployment.

- A new setting has to be in all of these: `application.properties` with a default, `docker-compose.yml`,
  `k8s/base/config.yml` or its secret, and the `ecs` module of `terraform/`.
- Kubernetes sets variables such as `REDIS_PORT` for its services by itself, and they broke the app once. That is why
  `k8s/base/config.yml` sets it again. Leave that in.
- The app gets 512Mi and is slow to start there. Keep the startup probe, and check memory after adding a library.
- Check Kubernetes files with `kustomize build k8s/overlays/minikube-argocd`, and Terraform with `terraform fmt -check`
  and `terraform validate`. Neither tool is in this machine. Say so if you could not check.
- In `pr-checks.yml`, the steps for Checkstyle and OWASP may fail without anybody noticing (`continue-on-error`), and
  they call `./mvnw`, which does not exist. Green there proves little.
- The pipelines listen to `develop`, but the branch is called `development`.

Never run `terraform apply`, `kubectl apply` or a push to Docker Hub. Prepare it, and let the person do it.
