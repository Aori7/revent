<div align="center">

<img src="./frontend-web/public/revent-icon.svg" width="100" alt="REVENT Logo" />

# REVENT

**Bank Smarter. Stay Safer.**

*A digital banking prototype designed to help users recognise scams and make safer financial decisions.*

![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)

**OCBC BYTEHackz 2026 · Full Stack Development Project (FSDP)**

</div>

## Overview

REVENT is a student-developed digital banking prototype exploring how scam prevention can be integrated into everyday banking. It combines simulated banking, contextual payment safety checks, AI-assisted scam analysis and interactive education to help users recognise suspicious situations before making financial decisions.

Developed by a multidisciplinary student team, REVENT explores the concept of a meaningful moment of friction: introducing relevant safety checks when a payment presents potential warning signs, rather than relying solely on generic warnings.

> REVENT is an educational prototype, not an official OCBC banking product. It does not process real banking transactions or issue real vouchers. AI assessments are informational and cannot guarantee that a message or recipient is safe.

## Application Preview

<!-- Add actual screenshots here after uploading them to docs/screenshots/. Example:
![Banking dashboard](docs/screenshots/dashboard.png)
![Payment review](docs/screenshots/payment-review.png)
![Riri scam assistant](docs/screenshots/riri.png)
-->

## Key Features

| Module | Functionality |
|---|---|
| Digital banking | Account overview, cards and transaction history |
| Transfers | PayNow, bank transfer, Scan & Pay and scheduled transfer interfaces |
| Recipient management | Saved recipients, simulated cooling-off periods and suspicious recipient reporting |
| Payment safety | Recipient payment history, contextual safety questions, risk assessment, warnings and payment review |
| Riri AI assistant | Conversational scam guidance and suspicious-message analysis using IBM watsonx.ai |
| Scam education | Learning content and readiness assessments |
| Rewards | Simulated rewards and redemption experiences |
| Scenario simulator | Simulated risk conditions for exploring safety interventions |

### Payment Safety Workflow

The payment-review module combines recipient history and server-side checks with contextual questions and acknowledgement workflows. Depending on the assessment, the application can request further review or block a payment action. The prototype also includes client-side simulations of recipient cooling-off periods and other banking interactions.

```mermaid
flowchart TD
    A["Enter payment details"] --> B["Retrieve recipient history and assess risk"]
    B --> C{"Payment blocked?"}
    C -->|Yes| D["Display safety warning"]
    C -->|No| E{"Additional review required?"}
    E -->|Yes| F["Contextual questions and acknowledgement"]
    E -->|No| G["Continue payment review"]
    F --> G
    G --> H["Simulated confirmation"]
```

This diagram is a conceptual overview of the payment-review experience, not a complete state machine for every transfer type.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS, React Router |
| Backend | Node.js, Express.js |
| Database | PostgreSQL through Supabase |
| Authentication | Supabase Auth, Argon2 PIN hashing |
| AI integration | IBM watsonx.ai |
| Additional libraries | Lucide React, Tesseract.js |
| Testing | Node.js test runner, node:assert |
| Development tools | Git, GitHub, ESLint, concurrently |

## System Architecture

```mermaid
flowchart TD
    subgraph Frontend["Presentation Layer"]
        A["React and Vite Web Application"]
        B["Banking, Payment Review, Riri and Education"]
        A --- B
    end
    subgraph Backend["Application Layer"]
        C["Express REST API"]
        D["Authentication and Rate Limiting"]
        E["Routes and Controllers"]
        F["Risk, PIN and AI Services"]
        C --> D --> E --> F
    end
    subgraph Data["Data and External Services"]
        G["Supabase Auth"]
        H[("Supabase PostgreSQL and RPC Functions")]
        I["IBM watsonx.ai"]
    end
    A <-->|HTTP and JSON| C
    D --> G
    E <--> H
    F <--> H
    F <--> I
```

The architecture diagram represents the main components and integrations. Middleware is applied where required; some prototype interactions use browser storage rather than the backend.

## Technical Highlights

- Modular Express routes, controllers, services and middleware.
- Authenticated banking and payment-review endpoints with user-scoped data access.
- Server-side payment validation, recipient history retrieval and risk assessment.
- Supabase RPC integration for database-backed payment-review operations.
- Argon2-based PIN hashing and rate limiting for login and AI requests.
- Reusable React components, hooks and feature-specific utilities.
- Automated tests for payment-review validation and recipient-history logic.

## API Overview

| Route group | Purpose |
|---|---|
| `/api/auth` | Registration, login, logout and session verification |
| `/api/banking` | Account overview and transaction details |
| `/api/payment-review` | Saved reviews, recipient history and review actions |
| `/api/scam` | AI scam analysis, follow-up and conversation |
| `/api/readiness` | Readiness assessments |
| `/api/learning` | Learning content and progress |
| `/api/rewards` | Rewards functionality |

## Project Structure

```text
revent/
├── backend/
│   ├── config/          # Supabase configuration
│   ├── controllers/     # Request handling
│   ├── middlewares/     # Authentication middleware
│   ├── routes/          # API routes
│   ├── services/        # Risk assessment, PIN and AI logic
│   ├── scripts/         # Development utilities
│   ├── tests/           # Backend tests
│   ├── app.js
│   └── package.json
├── frontend-web/
│   ├── public/          # Static assets
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── css/
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tests/
│   ├── vite.config.js
│   └── package.json
├── package.json
└── README.md
```

## Team

REVENT was developed by a multidisciplinary team of five students from the School of InfoComm Technology at Ngee Ann Polytechnic for OCBC BYTEHackz 2026.

| Team Member | Specialisation |
|---|---|
| Adawiyah | Software Engineering |
| Megan | Cloud Computing |
| Sankari | Artificial Intelligence |
| Tiara | Enterprise Computing |
| Joelle | Enterprise Computing |

The team brings together expertise across software engineering, artificial intelligence, cloud computing and enterprise computing to develop an integrated digital banking solution focused on scam prevention and digital trust.


## Getting Started

### Prerequisites

- Node.js 22.12+ and npm (use a supported LTS release)
- Git
- An authorised Supabase project with the required database schema and RPC functions
- IBM watsonx.ai credentials for AI features

### 1. Clone and install

Clone this repository using its GitHub Code button, then open a terminal in the cloned repository root.

```bash
npm install
npm run install:all
```

### 2. Configure the backend

Create `backend/.env` using the following template. Obtain authorised project configuration securely from the team.

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY=YOUR_BACKEND_SECRET_KEY
PIN_PEPPER=YOUR_EXISTING_SHARED_PIN_PEPPER
IBM_API_KEY=YOUR_IBM_API_KEY
IBM_PROJECT_ID=YOUR_IBM_PROJECT_ID
IBM_MODEL_ID=YOUR_IBM_MODEL_ID
IBM_REGION=us-south
PORT=3000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

Never commit `.env` files, secret keys or PIN peppers. The database schema and RPC migrations are not currently included in this repository snapshot, so a new Supabase project cannot be fully initialised from these files alone.

### 3. Start the application

From the repository root:

```bash
npm run dev
```

Alternatively, use separate terminals:

```bash
# Terminal 1
cd backend
npm run dev
```

```bash
# Terminal 2
cd frontend-web
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3000

### 4. Access the application

Use an authorised test account or register using fictional information where registration is configured. Never enter real banking credentials or sensitive personal information.

## Testing

From the repository root:

```bash
node --test backend/tests/*.test.js
```

```bash
cd frontend-web
npm test
npm run lint
npm run build
```

The repository includes tests for payment-review validation and recipient payment history. Some existing tests currently fail and require review following changes to payment validation and test fixtures. The backend's default `npm test` script is not yet configured to run its test suite.

## Project Status and Limitations

REVENT is an ongoing educational prototype. Some banking workflows, recipient reports and cooling-off interactions are simulated locally. Database-backed features require the team's Supabase schema and configuration. Some API URLs currently target localhost and require configuration changes for hosted deployment. No live financial services are connected.

## Acknowledgements

Developed for OCBC BYTEHackz 2026 and the Full Stack Development Project module at Ngee Ann Polytechnic. Third-party brands and assets are used in an educational context; their presence does not imply endorsement or affiliation.

<div align="center">

**REVENT | Bank Smarter. Stay Safer.**

</div>
