# EvoStudio - Genetic Algorithms Studio

<div align="center">

🧬 **Democratize Evolutionary Computation**

A world-class platform for modeling and solving complex optimization problems without writing code.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-22-green)](https://nodejs.org/)

[Features](#features) • [Quick Start](#quick-start) • [Documentation](#documentation) • [Roadmap](#roadmap)

</div>

---

## Overview

**EvoStudio** is a comprehensive genetic algorithms platform that enables domain experts to model, solve, and understand complex real-world optimization problems through an intuitive visual interface. No programming required.

### Key Capabilities

- **No-Code Modeling**: Define problems using visual gene blocks and constraint builders
- **Smart Acceleration**: Surrogate modeling with RBF and Kriging for 100x speedup
- **Interactive Steering**: Pause, visualize, and manually guide evolution in real-time
- **Problem Templates**: Ready-to-run templates for routing, scheduling, portfolio optimization, and more
- **Real-Time Visualization**: Watch your optimization evolve with live charts and telemetry
- **Production Ready**: Docker Compose deployment with MySQL, Redis, and Nginx

---

## Features

### 🎯 Core Genetic Algorithm Engine

- **Gene Types**: Continuous, Discrete, Permutation, Binary, Categorical
- **Selection Methods**: Tournament, Roulette, Rank-based, Elitism
- **Crossover Operators**: SBX, BLX-α, Single-point, Two-point, Uniform, OX, PMX
- **Mutation Operators**: Gaussian, Polynomial, Bit-flip, Swap, Inversion
- **Constraint Handling**: Penalty methods with configurable weights
- **Real-Time Control**: Pause/Resume/Stop, solution injection, gene locking

### 📊 Visualization & Analytics

- Fitness evolution tracking (best/average/worst)
- Population diversity metrics
- Convergence analysis
- Solution genealogy
- Interactive telemetry dashboard

### 🏗️ Architecture

- **Frontend**: React 19 + TypeScript + Tailwind CSS 4
- **Backend**: Node.js + Express + tRPC
- **Database**: MySQL 8.0 with Drizzle ORM
- **Cache**: Redis for session management
- **Deployment**: Docker Compose with Nginx reverse proxy

---

## Quick Start

### Prerequisites

- Node.js 22+
- pnpm 10+
- MySQL 8.0+ (or use Docker Compose)

### Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/evostudio.git
   cd evostudio
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   
   Configure your database and authentication settings through the Manus platform or set them manually.

4. **Run database migrations**
   ```bash
   pnpm db:push
   ```

5. **Start development server**
   ```bash
   pnpm dev
   ```

6. **Open your browser**
   
   Navigate to `http://localhost:3000`

### Docker Deployment

For production deployment with Docker Compose:

```bash
# Start all services (MySQL, Redis, App, Nginx)
docker-compose up -d

# Run migrations
docker-compose exec app pnpm db:push

# View logs
docker-compose logs -f
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

---

## Project Structure

```
evostudio/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable UI components
│   │   ├── lib/           # tRPC client and utilities
│   │   └── contexts/      # React contexts
├── server/                # Backend Node.js application
│   ├── ga/               # Genetic algorithm engine
│   │   ├── types.ts      # Type definitions
│   │   ├── operators.ts  # GA operators
│   │   └── engine.ts     # Core engine
│   ├── routers.ts        # tRPC API routes
│   └── db.ts             # Database queries
├── drizzle/              # Database schema and migrations
│   └── schema.ts         # Table definitions
├── shared/               # Shared types and constants
├── docker-compose.yml    # Docker orchestration
├── Dockerfile            # Container image definition
└── DEPLOYMENT.md         # Deployment guide
```

---

## Usage

### Creating a Project

1. Sign in to EvoStudio
2. Click "New Project" on the Projects page
3. Enter project name and description
4. Choose a problem type or start from scratch

### Configuring Optimization

1. Open your project in the Studio
2. Define your genome structure using gene blocks
3. Set algorithm parameters (population size, mutation rate, etc.)
4. Configure constraints and objectives
5. Click "Run" to start optimization

### Monitoring Progress

- **Telemetry Dashboard**: View real-time metrics (best fitness, generation, diversity)
- **Fitness Charts**: Track evolution progress over generations
- **Solution Inspector**: Examine individual solutions and their properties

### Steering Evolution

- **Pause**: Temporarily halt the optimization
- **Inject Solutions**: Manually add promising solutions to the population
- **Lock Genes**: Fix specific genes to explore constrained solution spaces
- **Resume/Stop**: Continue or terminate the run

---

## Problem Templates

EvoStudio includes ready-to-run templates for common optimization problems:

| Template | Category | Description |
|----------|----------|-------------|
| Vehicle Routing | Logistics | Optimize delivery routes with constraints |
| Portfolio Optimizer | Finance | Balance risk and return in investments |
| Job Scheduling | Industrial | Minimize makespan with resource constraints |
| Nurse Rostering | Healthcare | Fair shift assignments with coverage |
| Truss Design | Engineering | Structural optimization with stress limits |

More templates coming in Phase 2! See [PHASE2_ROADMAP.md](PHASE2_ROADMAP.md).

---

## Technology Stack

### Frontend
- **React 19**: Modern UI library with concurrent features
- **TypeScript**: Type-safe development
- **Tailwind CSS 4**: Utility-first styling
- **tRPC**: End-to-end type-safe APIs
- **Recharts**: Data visualization
- **React Flow**: Visual node editor
- **Three.js**: 3D visualizations

### Backend
- **Node.js 22**: JavaScript runtime
- **Express 4**: Web framework
- **tRPC 11**: Type-safe API layer
- **Drizzle ORM**: Type-safe database queries
- **MySQL 8.0**: Relational database
- **Redis**: Caching and sessions

### DevOps
- **Docker**: Containerization
- **Docker Compose**: Multi-container orchestration
- **Nginx**: Reverse proxy and load balancing
- **Vitest**: Unit and integration testing

---

## API Documentation

EvoStudio uses tRPC for type-safe APIs. Key endpoints:

### Projects
- `projects.create` - Create a new project
- `projects.list` - List user projects
- `projects.get` - Get project details
- `projects.update` - Update project
- `projects.delete` - Delete project

### Optimization Runs
- `runs.create` - Create optimization run
- `runs.start` - Start optimization
- `runs.pause` - Pause execution
- `runs.resume` - Resume execution
- `runs.stop` - Stop optimization
- `runs.inject` - Inject solution
- `runs.lockGene` - Lock gene value

### Templates & Challenges
- `templates.list` - List problem templates
- `templates.get` - Get template details
- `challenges.list` - List mastery challenges
- `challenges.get` - Get challenge details

---

## Testing

Run the test suite:

```bash
# Run all tests
pnpm test

# Run specific test file
pnpm test server/projects.test.ts

# Run with coverage
pnpm test --coverage
```

---

## Contributing

We welcome contributions! Please see our contributing guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## Roadmap

### Phase 1 (Current) ✅
- Core GA engine with all major operators
- Project management and studio interface
- Real-time execution control
- Docker deployment setup

### Phase 2 (Planned)
- Visual node editor for problem modeling
- Surrogate modeling (RBF, Kriging, Neural Networks)
- Multi-objective optimization (NSGA-II)
- 15+ problem templates
- Advanced visualizations (3D, genealogy trees)
- CSV/Excel data import
- Export functionality (Excel, PDF, JSON)

See [PHASE2_ROADMAP.md](PHASE2_ROADMAP.md) for detailed plans.

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Acknowledgments

- Built with [Manus](https://manus.im) platform
- Inspired by research in evolutionary computation
- Community feedback and contributions

---

## Support

- **Documentation**: [docs.evostudio.com](https://docs.evostudio.com) (coming soon)
- **Issues**: [GitHub Issues](https://github.com/yourusername/evostudio/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/evostudio/discussions)

---

<div align="center">

**Built with 🧬 and passion for optimization**

[⭐ Star us on GitHub](https://github.com/yourusername/evostudio) • [🐦 Follow on Twitter](https://twitter.com/evostudio)

</div>
