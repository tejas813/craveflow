# CraveFlow — Microservices-Based Food Ordering System with Automated CI/CD Pipeline

A full-stack, containerized microservices food ordering platform featuring **Customer**, **Restaurant Admin**, **Delivery Partner**, and **DevOps Monitoring** portals, automated end-to-end with **GitHub**, **Jenkins**, **Docker & Docker Compose**, **SonarQube**, and **Selenium (Java + TestNG)**.

---

## 1. System Architecture

```mermaid
flowchart LR
    Browser[React + Vite + Tailwind UI :5173] --> Gateway[API Gateway :8000]
    Gateway --> UserSvc[User Service :3001]
    Gateway --> RestSvc[Restaurant Service :3002]
    Gateway --> OrderSvc[Order Service :3003]
    Gateway --> PaySvc[Payment Service :3004]
    Gateway --> DelSvc[Delivery Service :3005]
    Gateway --> NotifSvc[Notification Service :3006]

    UserSvc --> DB1[(user_service_db)]
    RestSvc --> DB2[(restaurant_service_db)]
    OrderSvc --> DB3[(order_service_db)]
    PaySvc --> DB4[(payment_service_db)]
    DelSvc --> DB5[(delivery_service_db)]
    NotifSvc --> DB6[(notification_service_db)]

    OrderSvc -.REST.-> DelSvc
    OrderSvc -.REST.-> NotifSvc
    PaySvc -.REST.-> OrderSvc
    PaySvc -.REST.-> NotifSvc
    DelSvc -.REST.-> OrderSvc
    DelSvc -.REST.-> NotifSvc
```

### Microservices Overview
| Service | Port | Owned Database | Responsibilities |
| :--- | :--- | :--- | :--- |
| **API Gateway** | `8000` | — | Single entry point, rate-limiting, JWT verification, reverse proxy, DevOps health aggregation |
| **User Service** | `3001` | `user_service_db` | Registration, login, bcrypt hashing, JWT issuance, profiles, saved addresses |
| **Restaurant Service** | `3002` | `restaurant_service_db` | Restaurant CRUD, categories, food menu management, search & availability |
| **Order Service** | `3003` | `order_service_db` | Order creation, totals/tax calculation, order history, cancellation, status orchestration |
| **Payment Service** | `3004` | `payment_service_db` | Simulated & Razorpay test-mode payments, signature verification, payment history (no card storage) |
| **Delivery Service** | `3005` | `delivery_service_db` | Delivery partner auto-assignment, live status tracking, partner portal |
| **Notification Service** | `3006` | `notification_service_db` | Order, payment, and delivery notifications (simulated email / SMTP) |
| **Frontend** | `5173` | — | React + Vite + Tailwind CSS + Nginx SPA |

---

## 2. Quick Start (Docker Compose)

### Prerequisites
- Docker Engine & Docker Compose (`docker compose version`)
- Git

### Run Locally
1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
2. Build and start all containers:
   ```bash
   docker compose up --build
   ```
3. Access the application:
   - **Frontend Web App**: http://localhost:5173
   - **API Gateway Health**: http://localhost:8000/health
   - **PostgreSQL**: `localhost:5432`

4. Stop containers (preserves persistent PostgreSQL volumes):
   ```bash
   docker compose down
   ```

### Demo Accounts (Password: `Password@123`)
| Role | Email | Portal |
| :--- | :--- | :--- |
| **Customer** | `customer@craveflow.com` | Customer Portal (`/`) |
| **Restaurant Admin** | `admin@spicegarden.com` | Restaurant Admin Portal (`/admin`) |
| **Delivery Partner** | `delivery@craveflow.com` | Delivery Partner Portal (`/delivery`) |
| **DevOps Admin** | `devops@craveflow.com` | DevOps Monitoring Dashboard (`/devops`) |

---

## 3. Automated CI/CD Pipeline Workflow

```mermaid
flowchart LR
    GH[GitHub Push / Webhook] --> J1[1. Checkout & Install]
    J1 --> J2[2. Jest Unit Tests]
    J2 --> J3[3. SonarQube Scan & Quality Gate]
    J3 --> J4[4. Docker Build Affected Services]
    J4 --> J5[5. Selenium E2E Tests]
    J5 --> J6[6. Tag & Deploy via Docker Compose]
    J6 --> J7[7. Health Check & DevOps Report]
```

### Running Jenkins & SonarQube Locally
Start the optional DevOps stack using the `devops` Compose profile:
```bash
docker compose --profile devops up -d
```
- **Jenkins UI**: http://localhost:8080
- **SonarQube UI**: http://localhost:9000 (default credentials: `admin` / `admin`)

#### Jenkins Setup Instructions
1. Open http://localhost:8080 and unlock Jenkins using the initial admin password (`docker exec foodapp-jenkins cat /var/jenkins_home/secrets/initialAdminPassword`).
2. Install suggested plugins plus **SonarQube Scanner**, **GitHub Integration**, and **JUnit**.
3. Configure **Manage Jenkins → System → SonarQube servers**:
   - Name: `SonarQube`
   - Server URL: `http://sonarqube:9000`
   - Authentication token: Generate a token in SonarQube (`My Account → Security → Generate Tokens`) and add it as a Jenkins Secret Text credential.
4. Configure **Manage Jenkins → Tools → SonarQube Scanner** named `SonarScanner`.
5. Add Secret Text credential `craveflow-internal-service-key` matching `INTERNAL_SERVICE_KEY` in `.env`.
6. Create a **Pipeline** job pointing to your GitHub repository and `jenkins/Jenkinsfile`, and enable **GitHub hook trigger for GITScm polling**.
7. In GitHub Repository **Settings → Webhooks**, add `http://<your-jenkins-host>:8080/github-webhook/` (`application/json`, `push` events).

#### Viewing SonarQube Results
1. Navigate to http://localhost:9000.
2. Select project **CraveFlow Microservices Food Ordering System**.
3. Inspect **Bugs**, **Vulnerabilities**, **Code Smells**, **Duplications**, **Coverage**, and **Quality Gate** status.
4. Configure a webhook in SonarQube (**Administration → Configuration → Webhooks**) pointing to `http://jenkins:8080/sonarqube-webhook/` so `waitForQualityGate` receives instant results.

---

## 4. Selenium Automated E2E Tests (Java + TestNG)

Located in `selenium-tests/`:
- **Pattern**: Page Object Model (`BasePage`, `AuthPage`, `RestaurantsPage`, `RestaurantDetailPage`, `CartAndCheckoutPage`, `AdminPage`)
- **Features**: Explicit `WebDriverWait`, ExtentReports (`target/extent-report.html`), automatic failure screenshots (`screenshots/*.png`).

### Run Against Running Docker Compose Stack
```bash
cd selenium-tests
mvn clean test -Dapp.url=http://localhost:5173 -Dheadless=true
```

---

## 5. GitHub Repository & Branching Workflow

1. Initialize and push branches:
   ```bash
   git init
   git add .
   git commit -m "feat: initial microservices food ordering system with CI/CD"
   git branch -M main
   git checkout -b develop
   ```
2. **Branching Strategy**:
   - `main`: Production-ready, stable releases only.
   - `develop`: Integration branch for completed features.
   - `feature/<name>`: Short-lived feature branches (e.g., `feature/payment-webhook`).
3. **Commit Convention**: Conventional Commits (`feat:`, `fix:`, `chore:`, `test:`, `docs:`, `ci:`).
4. **Pull Request Workflow**: Open PR from `feature/*` → `develop`, pass Jenkins CI + SonarQube Quality Gate, then merge `develop` → `main`.
