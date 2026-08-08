# Student App

A three-tier student-registration application designed for Azure Kubernetes Service (AKS). It provides a responsive browser interface and a REST API for creating, viewing, updating, searching, and deleting student records. Student data is stored in PostgreSQL.

## Architecture

```text
Browser
  |  / and /api
NGINX Ingress (AKS)
  |----> Frontend (Nginx static site)
  `----> Backend (Node.js / Express) ---> Azure Database for PostgreSQL
```

Infrastructure is defined with Terraform; Kubernetes workloads and routing are packaged as a Helm chart.

## Features

- Register students with contact and enrolment details
- List and search students by name or email
- Edit and delete existing student records
- REST API with validation and duplicate-email protection
- Container images for the frontend and backend
- Terraform modules for Azure networking, ACR, AKS, PostgreSQL, and Log Analytics
- Helm deployment with configurable replicas, images, database connection, and ingress

## Repository layout

```text
backend/              Express API and PostgreSQL integration
frontend/             Static HTML, CSS, and JavaScript interface
docker/                Legacy local Docker Compose configuration
helm/studentapp/      Helm chart for the application workloads
terraform/             Azure infrastructure modules and configuration
```

## Requirements

- Node.js 20+ and npm (for backend development)
- Docker (to build images or run PostgreSQL locally)
- Azure CLI, Terraform 1.6+, kubectl, and Helm 3 (for Azure deployment)
- An Azure subscription with permission to create the required resources

## Run the API locally

Start a PostgreSQL container:

```bash
docker run --name studentapp-postgres --rm -p 5432:5432 \
  -e POSTGRES_USER=studentapp \
  -e POSTGRES_PASSWORD=change-me \
  -e POSTGRES_DB=studentdb \
  postgres:16
```

In a second terminal, configure and start the API:

```bash
cd backend
npm install

# PowerShell
$env:DB_HOST = "localhost"
$env:DB_PORT = "5432"
$env:DB_NAME = "studentdb"
$env:DB_USER = "studentapp"
$env:DB_PASSWORD = "change-me"
$env:PORT = "5000"
npm start
```

The API creates the `students` table on startup. Confirm it is available:

```bash
curl http://localhost:5000/api/health
```

The frontend uses the relative API address `/api`. For local browser development, serve it through a reverse proxy that routes `/api` to `http://localhost:5000`, or deploy it through the included Helm chart where the ingress supplies that route.

> Note: `docker/docker-compose.yml` is retained from an earlier MySQL-based version. The current API uses PostgreSQL, so that Compose stack is not compatible with the current backend without updating it.

## API

Base path: `/api`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Service health check |
| `GET` | `/students` | List students, newest enrolments first |
| `GET` | `/students/:id` | Get a student |
| `POST` | `/students` | Register a student |
| `PUT` | `/students/:id` | Update a student |
| `DELETE` | `/students/:id` | Delete a student |

A create or update request uses this JSON shape:

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "phone": "5551234567",
  "dateOfBirth": "2000-12-10",
  "gender": "Other",
  "address": "12 Example Street",
  "city": "London",
  "state": "Greater London",
  "zipCode": "SW1A 1AA"
}
```

## Build container images

From the repository root:

```bash
docker build -t studentapp-backend:latest ./backend
docker build -t studentapp-frontend:latest ./frontend
```

Push the images to a registry, then set `frontend.image.repository`, `backend.image.repository`, and their tags in `helm/studentapp/values.yaml` (or a separate, untracked values file).

## Deploy to Azure

### 1. Provision infrastructure

Authenticate to Azure and review `terraform/terraform.tfvars`. Use unique names for globally scoped Azure resources, particularly the container registry and PostgreSQL server. Do not commit real passwords to this file.

```bash
az login
cd terraform
terraform init
terraform plan
terraform apply
```

Terraform outputs the Azure Container Registry login server, AKS cluster name, and PostgreSQL FQDN.

### 2. Configure the chart

Create a private values file such as `values.production.yaml` outside source control. Set image repositories/tags and database values:

```yaml
frontend:
  image:
    repository: <acr-login-server>/frontend
    tag: <image-tag>

backend:
  image:
    repository: <acr-login-server>/backend
    tag: <image-tag>

database:
  host: <postgres-fqdn>
  port: "5432"
  name: <database-name>
  user: <database-user>
  password: <strong-password>
```

The chart creates a Kubernetes Secret from these database settings and enables TLS for the PostgreSQL connection.

### 3. Install the application

Get the AKS credentials, ensure an NGINX ingress controller is installed, and deploy:

```bash
az aks get-credentials --resource-group <resource-group> --name <aks-name>
helm upgrade --install studentapp ./helm/studentapp \
  --namespace studentapp --create-namespace \
  -f values.production.yaml
```

Check rollout status:

```bash
kubectl get pods,svc,ingress -n studentapp
```

## Configuration

The backend reads the following environment variables:

| Variable | Required | Description |
| --- | --- | --- |
| `DB_HOST` | Yes | PostgreSQL host |
| `DB_PORT` | No | PostgreSQL port; defaults to `5432` |
| `DB_NAME` | Yes | Database name |
| `DB_USER` | Yes | Database user |
| `DB_PASSWORD` | Yes | Database password |
| `DB_SSL` | No | Set to `true` for TLS connections |
| `PORT` | No | API listening port; defaults to `5000` |

## Security notes

- Treat database passwords and Terraform variables as secrets. Use Azure Key Vault, CI/CD secret storage, or Kubernetes external secrets for real deployments.
- Replace placeholder passwords before provisioning or deploying.
- The API does not currently include authentication or authorization; place it behind appropriate access controls before exposing it publicly.

## License

No license file is currently included in this repository.
