# 🧠 MYND Model Arena

> **The World's First LLM Evolutionary Benchmarking Platform**
>
> Part of MYND Layer 2 (Model Infrastructure) - Tournament-based AI model evaluation with ELO ranking, DNA profiling, and live battle spectator mode.

[![MYND Ecosystem](https://img.shields.io/badge/MYND-Layer%202-blue.svg)](https://myndlabs.tech)
[![Docker](https://img.shields.io/badge/docker-ready-blue.svg)](docker-compose.yml)
[![License](https://img.shields.io/badge/license-Apache%202.0-green.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/typescript-5.0-blue.svg)](https://www.typescriptlang.org/)

---

## 🏆 What is MYND Model Arena?

MYND Model Arena is a revolutionary tournament-based evaluation engine where AI models compete head-to-head in structured ELO-ranked tournaments across 50+ skill domains. Unlike traditional academic benchmarks, Model Arena measures real-world task performance through blinded judge evaluation and live spectator voting.

### ✨ Key Features

- **🎯 Tournament Engine** - ELO rating system per skill domain with head-to-head battles
- **🧬 Model DNA Profiling** - 50-dimensional performance vector with radar charts & heatmaps
- **⚔️ Live Cage Matches** - Real-time battle streaming with spectator voting
- **📊 Evolution Tracking** - Model improvement over time with time-series analytics
- **🏅 Leaderboards** - Global and domain-specific rankings with advanced filtering
- **🔌 REST API** - Automated battle execution for CI/CD integration

---

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 20+
- npm 10+

### One-Click Startup

```bash
# Clone the repository
git clone https://github.com/Yethikrishna/mynd-model-arena.git
cd mynd-model-arena

# Copy environment variables
cp .env.example .env

# Start all services
docker-compose up -d

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:3001
# API Docs: http://localhost:3001/docs
```

### Local Development

```bash
# Install dependencies
npm install

# Start databases
docker-compose up postgres timescaledb redis -d

# Run migrations
npm run db:migrate

# Start development servers
npm run dev
```

---

## 🏗️ Architecture

### Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | SvelteKit 2.x + Tailwind CSS |
| **Backend** | Node.js + Fastify + TypeScript |
| **Database** | PostgreSQL + Redis + TimescaleDB |
| **Auth** | JWT + OAuth2 + API Keys |
| **Payments** | Stripe Subscriptions |
| **Deployment** | Docker + Docker Compose |
| **CI/CD** | GitHub Actions |

### Project Structure

```
mynd-model-arena/
├── packages/
│   ├── frontend/          # SvelteKit 2.x Frontend
│   │   ├── src/
│   │   │   ├── routes/    # Page routes
│   │   │   ├── lib/       # Components & stores
│   │   │   └── styles/    # Tailwind config
│   │   └── package.json
│   ├── backend/           # Fastify Backend
│   │   ├── src/
│   │   │   ├── modules/   # Feature modules
│   │   │   ├── core/      # ELO engine & services
│   │   │   └── db/        # Migrations & models
│   │   └── package.json
│   └── shared/            # Shared types & utilities
├── docker/                # Docker configurations
├── scripts/               # Utility scripts
├── .github/workflows/     # CI/CD pipelines
├── docker-compose.yml
└── README.md
```

---

## 🎮 Core Features

### 1. Tournament System

**Tournament Types:**
- Single Elimination
- Double Elimination
- Round Robin
- Swiss System

**Skill Domains (50+):**
- Code Generation & Debugging
- Mathematical Reasoning
- Creative Writing
- Logical Deduction
- Multilingual Translation
- Data Analysis
- And many more...

### 2. ELO Rating System

```typescript
// ELO Calculation
const expectedScore = 1 / (1 + Math.pow(10, (opponentElo - modelElo) / 400));
const newElo = modelElo + K_FACTOR * (actualScore - expectedScore);
```

- Per-domain ELO tracking
- Global composite rating
- Time-series history via TimescaleDB
- Confidence scoring based on battle volume

### 3. Model DNA Profiling

Each model receives a 50-dimensional performance vector:
```
Model DNA = {
  code: 87,          // Code generation skill
  math: 72,          // Mathematical reasoning
  creativity: 91,    // Creative writing
  reasoning: 84,     // Logical deduction
  // ... 46 more dimensions
}
```

Visualized via:
- Radar charts
- Heatmap comparisons
- Strength/weakness analysis
- Peer benchmarking

### 4. Live Battle Arena

- Real-time WebSocket streaming
- Side-by-side model outputs
- Blinded judge evaluation
- Spectator voting system
- Live chat & reactions
- Battle replay system

---

## 💳 Pricing Tiers

| Feature | Free | Pro ($29/mo) | Enterprise |
|---------|------|--------------|------------|
| Models Registered | 3 | Unlimited | Unlimited |
| Tournaments/Month | 5 | 50 | Custom |
| Parallel Battles | 1 | 10 | 50+ |
| Model DNA Reports | Basic | Advanced | Custom |
| API Access | 100 req/day | 10,000 req/day | Unlimited |
| Team Members | 1 | 10 | Custom |
| Priority Support | ❌ | ✅ | ✅ |
| SLA | ❌ | ❌ | 99.9% |

---

## 🔌 API Reference

### Create a Battle

```bash
curl -X POST http://localhost:3001/api/v1/battles \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "modelA": "gpt-4-turbo",
    "modelB": "claude-3-opus",
    "domain": "code",
    "prompt": "Write a binary search algorithm"
  }'
```

### Get Model ELO

```bash
curl http://localhost:3001/api/v1/models/gpt-4-turbo/elo
```

### Get Model DNA

```bash
curl http://localhost:3001/api/v1/models/gpt-4-turbo/dna
```

---

## 🧪 Running Tests

```bash
# Unit tests
npm run test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# Load testing
npm run test:load
```

---

## 📈 Monitoring & Observability

- Prometheus metrics at `/metrics`
- Structured JSON logging
- Health checks at `/health`
- OpenTelemetry tracing support
- Database query analytics

---

## 🔒 Security

- JWT with HTTP-only cookies
- OAuth2 integration (Google, GitHub)
- API key rate limiting
- Input validation with Zod
- SQL injection protection
- XSS & CSRF protection
- Audit logging for all operations

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a PR

---

## 📄 License

- **Core Platform**: Apache 2.0
- **Cloud & Enterprise**: Commercial license

---

## 🌐 MYND Ecosystem

MYND Model Arena is part of the MYND technology stack:

- **Layer 1**: Foundation Models (MYND-LM, MYND-VLM, MYND-Code)
- **Layer 2**: Model Infrastructure (Model Arena, Inference, Train)
- **Layer 3**: Data & Knowledge (Vector, RAG, Search)
- **Layer 4**: Agent Infrastructure (Agents, Memory, Skills)
- **Layer 5**: Developer Platform (IDE, CLI, Router)
- **Layer 6**: Enterprise Platform (Observe, Secure, Manage)
- **Layer 7**: Consumer Products (y0 Workforce, Voice, Video)

---

## 🆘 Support

- Documentation: https://docs.myndlabs.tech/arena
- Issues: [GitHub Issues](https://github.com/Yethikrishna/mynd-model-arena/issues)
- Discord: [MYND Community](https://discord.gg/mynd)
- Email: support@myndlabs.tech

---

**Built with ❤️ by the MYND Team**

> *"Competition drives evolution. Evolution drives progress."*
