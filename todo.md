# EvoStudio - Project TODO

## Phase 1: Core Features

### Database Schema & Models
- [x] Projects table (id, user_id, name, description, problem_type, created_at, updated_at)
- [x] Problem definitions table (genome_structure, constraints, data_sources, visualization_config)
- [x] Optimization runs table (algorithm_config, status, best_fitness, generations_completed)
- [x] Generation history table (telemetry data per generation)
- [x] Solutions table (genome, fitness, constraint_violations, parent_ids for genealogy)
- [x] Templates table (pre-built problem configurations)
- [x] Challenges table (mastery challenge definitions)

### Backend GA Engine
- [x] Core genetic algorithm implementation with NumPy vectorization
- [x] Gene types: Continuous, Discrete, Permutation, Binary, Categorical
- [x] Selection methods: Tournament, Roulette, Rank-based, Elitism
- [x] Crossover operators: SBX, BLX-α, Single-point, Two-point, Uniform, OX, PMX
- [x] Mutation operators: Gaussian, Polynomial, Bit-flip, Swap, Inversion
- [ ] Fitness function compiler from visual constraints
- [ ] Multi-objective optimization (NSGA-II)
- [x] Constraint handling with penalty methods
- [x] Real-time execution with pause/resume/stop controls
- [x] Manual solution injection for steering
- [x] Gene locking mechanism

### Surrogate Modeling
- [ ] RBF (Radial Basis Functions) implementation
- [ ] Kriging (Gaussian Process) implementation
- [ ] Trust region management
- [ ] Automatic model recalibration
- [ ] Confidence score tracking (R² correlation)
- [ ] Configurable surrogate usage ratio

### tRPC API Procedures
- [x] Project CRUD operations (create, list, get, update, delete)
- [ ] Data upload and parsing (CSV/Excel)
- [x] Run management (start, pause, resume, stop, inject)
- [ ] Real-time telemetry streaming via WebSocket
- [x] Solution retrieval and genealogy tracking
- [ ] Export functionality (Excel, CSV, JSON, PDF)
- [x] Template listing and loading
- [x] Challenge listing and loading

### Frontend - Visual Node Editor (Blueprint Mode)
- [ ] React Flow integration for node-based interface
- [ ] Gene block components (Continuous, Discrete, Permutation, Binary, Categorical)
- [ ] Constraint builder with formula editor
- [ ] Logic operators (IF/THEN/AND/OR/NOT)
- [ ] Arithmetic operators (+, -, *, /, ^, sqrt, abs)
- [ ] Aggregation functions (SUM, AVG, MIN, MAX, COUNT)
- [ ] Wire connections between nodes
- [ ] Real-time constraint validation
- [ ] Data column mapping to gene blocks
- [ ] Penalty function weight sliders

### Frontend - Live Studio Mode (Execution)
- [ ] Mode toggle between Blueprint and Live Studio
- [ ] Real-time convergence plot (Best/Avg/Worst fitness)
- [ ] Diversity heatmap visualization
- [ ] Hardware monitor (CPU usage, evals/sec)
- [ ] Surrogate accuracy display
- [ ] Constraint violation counter
- [ ] Pause/Resume/Stop controls
- [ ] Manual solution editor (steering)
- [ ] Gene locking UI
- [ ] Population seeding interface

### Frontend - Problem-Specific Visualizations
- [ ] Routing problems: Interactive map with animated routes
- [ ] Scheduling: Gantt chart with real-time updates
- [ ] Packing: 3D container visualization (Three.js)
- [ ] Portfolio: Efficient frontier plot
- [ ] Generic: Parallel coordinates plot
- [ ] Genealogy tree visualization
- [ ] Mutation/crossover history

### Frontend - Layout & Navigation
- [x] Left panel: Project library, data sources, saved experiments
- [x] Center canvas: Blueprint/Live Studio viewport
- [x] Right panel: Algorithm tuning, gene inspector, constraint manager
- [x] Bottom rail: Telemetry dashboard
- [x] Top bar: Run controls, export, settings

### Data Integration
- [ ] CSV file upload and parsing
- [ ] Excel file upload and parsing
- [ ] Automatic header detection
- [ ] Column type inference (numeric/categorical)
- [ ] Data preview table with statistics

### Problem Templates (10 Ready-to-Run)
- [ ] Vehicle Routing (CVRP) with map visualization
- [ ] Portfolio Optimizer with efficient frontier
- [ ] Nurse Rostering with Gantt chart
- [ ] Job Shop Scheduling with machine utilization
- [ ] Truss Design with stress visualization
- [ ] Shelf Space Allocation with planogram
- [ ] Cell Tower Placement with coverage heatmap
- [ ] Wind Farm Layout with wind flow vectors
- [ ] Ad Budget Allocation with ROI charts
- [ ] Image Recreation with polygon evolution

### Mastery Challenges (25 Unmodeled)
- [ ] Tier 1 (Novice): 5 challenges with datasets
- [ ] Tier 2 (Intermediate): 10 challenges with datasets
- [ ] Tier 3 (Expert): 10 challenges with datasets

### Export & Reporting
- [ ] Excel export with solution values
- [ ] CSV export for raw data
- [ ] JSON export with full configuration
- [ ] PDF report generation with charts
- [ ] Python script generation (PyGAD equivalent)

### Performance Optimization
- [ ] NumPy vectorization for batch operations
- [ ] Multi-core parallel evaluation
- [ ] WebSocket for real-time updates
- [ ] Client-side caching with IndexedDB
- [ ] Lazy loading of templates

### Testing
- [ ] Unit tests for GA operators
- [ ] Integration tests for tRPC procedures
- [ ] Performance tests for population scaling
- [ ] User acceptance tests for workflows

### Documentation
- [ ] Quick start guide (5-minute tutorial)
- [ ] Problem modeling guide
- [ ] Algorithm selection guide
- [ ] Surrogate modeling explanation
- [ ] Template walkthroughs
- [ ] API reference documentation

## Phase 2: Advanced Features (Future)

### Advanced Algorithms
- [ ] Particle Swarm Optimization (PSO)
- [ ] Ant Colony Optimization (ACO)
- [ ] Simulated Annealing
- [ ] Hybrid GA-PSO
- [ ] Memetic Algorithms (GA + Local Search)

### Distributed Computing
- [ ] Cloud bursting to serverless functions
- [ ] GPU acceleration with CUDA/CuPy
- [ ] Cluster support with MPI
- [ ] Federated learning across users

### Advanced Surrogate Models
- [ ] Deep Neural Networks for fitness approximation
- [ ] Ensemble surrogate models
- [ ] Transfer learning from similar problems
- [ ] Active learning sampling strategies

### Collaboration Features
- [ ] Team workspaces
- [ ] Version control for experiments
- [ ] Comments and annotations
- [ ] Leaderboards for challenges

### AI-Assisted Modeling
- [ ] Auto-constraint detection from data
- [ ] Smart parameter tuning (meta-optimization)
- [ ] Problem type classifier
- [ ] Natural language interface

### Extended Problem Domains
- [ ] Time series optimization
- [ ] Neural architecture search
- [ ] Hyperparameter tuning for ML
- [ ] Game AI strategy evolution
- [ ] Procedural content generation

### Enterprise Features
- [ ] SSO/LDAP integration
- [ ] Audit logs for compliance
- [ ] Role-based access control
- [ ] API access for programmatic submission
- [ ] Custom plugin system

### Docker Deployment
- [x] Docker Compose configuration with MySQL, Redis, App, and Nginx
- [x] Multi-stage Dockerfile for optimized builds
- [x] Deployment documentation with setup instructions
- [x] Health checks for all services
- [x] Volume management for data persistence
- [x] Environment variable configuration guide
- [x] Phase 2 roadmap document created


### GitHub Integration
- [x] Create GitHub repository
- [x] Push code to GitHub
- [x] Add README.md with project overview

### CSV/Excel Data Upload
- [x] File upload component in Studio
- [x] CSV parsing with Papa Parse
- [x] Excel parsing with SheetJS
- [x] Data preview and column mapping
- [ ] Store uploaded data in database

### Real-Time Visualization
- [x] Fitness evolution line chart (best/avg/worst)
- [x] Population diversity chart
- [x] Convergence metrics display
- [x] Live update during optimization runs

### WebSocket Streaming
- [ ] WebSocket server setup
- [ ] Client connection management
- [ ] Telemetry data streaming
- [ ] Real-time generation updates

### Problem Templates
- [ ] Vehicle Routing Problem (VRP) template
- [ ] Portfolio Optimization template
- [ ] Template selection UI
- [ ] Template instantiation logic

### Visual Node Editor
- [ ] React Flow canvas integration
- [ ] Gene block components (Continuous, Discrete, etc.)
- [ ] Constraint builder nodes
- [ ] Node connection logic
- [ ] Save/load node configurations

### Export Functionality
- [ ] Excel export with formatting
- [ ] CSV export for solutions
- [ ] PDF report generation
- [ ] Export UI controls


### Visual Node Editor Implementation
- [x] React Flow canvas setup
- [x] Custom node types (Gene, Constraint, Objective, Data)
- [x] Gene block nodes (Continuous, Discrete, Binary, Permutation, Categorical)
- [x] Constraint builder nodes
- [x] Objective function nodes
- [x] Node palette with drag-and-drop
- [x] Node connection validation
- [ ] Save/load node configurations to database
- [ ] Export node graph to JSON


### Remaining UI Tasks
- [x] Templates page with template cards and descriptions
- [x] Template preview and "Use Template" functionality
- [x] Challenges page with difficulty levels
- [x] Challenge leaderboards and progress tracking
- [ ] Export functionality (JSON, CSV for solutions)
- [x] Algorithm settings panel (population size, mutation rate, etc.)
- [x] Telemetry dashboard improvements
- [ ] Run history panel in Studio
- [ ] Solution inspector with genome viewer
- [ ] Settings page for user preferences


### Backend-Frontend Integration Tasks
- [ ] Wire "Start Optimization" button to backend GA engine
- [ ] Pass algorithm settings from UI to backend
- [ ] Implement run state management (start/pause/resume/stop)
- [x] WebSocket server setup for real-time streaming
- [x] WebSocket client integration in Studio
- [x] Real-time telemetry updates (fitness, diversity, generation count)
- [x] Export solutions to JSON format
- [x] Export solutions to CSV format
- [ ] Solution inspector panel with genome viewer
- [ ] Save node graph configurations to database
- [ ] Load node graph configurations from database
- [ ] Node connection validation logic
- [ ] Manual solution injection UI
- [ ] Gene locking UI controls
- [ ] Population seeding interface
- [ ] Routing problem visualization (map with routes)
- [ ] Portfolio optimization visualization (efficient frontier)
- [ ] Scheduling visualization (Gantt chart)
- [ ] Genealogy tree visualization
