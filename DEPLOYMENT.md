# EvoStudio - Deployment Guide

## Docker Compose Deployment

EvoStudio can be deployed using Docker Compose for easy setup and management.

### Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+
- At least 2GB RAM
- 10GB disk space

### Quick Start

1. **Clone or download the project**

2. **Configure environment variables**

   All necessary environment variables are already configured through the Manus platform. For local Docker deployment, you'll need to set:

   - `DB_PASSWORD`: Database password
   - `DB_ROOT_PASSWORD`: Database root password
   - `JWT_SECRET`: Secret key for JWT tokens

   These can be set in a `.env` file in the project root:

   ```bash
   DB_PASSWORD=your_secure_password
   DB_ROOT_PASSWORD=your_secure_root_password
   JWT_SECRET=your_random_secret_key_here
   ```

3. **Start the services**

   ```bash
   docker-compose up -d
   ```

   This will start:
   - MySQL database (port 3306)
   - Redis cache (port 6379)
   - EvoStudio application (port 3000)
   - Nginx reverse proxy (ports 80/443)

4. **Run database migrations**

   ```bash
   docker-compose exec app pnpm db:push
   ```

5. **Access the application**

   Open your browser and navigate to:
   - Development: `http://localhost:3000`
   - Production (with Nginx): `http://localhost`

### Service Architecture

```
┌─────────────┐
│   Nginx     │  (Port 80/443)
│   Proxy     │
└──────┬──────┘
       │
┌──────▼──────┐
│  EvoStudio  │  (Port 3000)
│     App     │
└──┬────────┬─┘
   │        │
   │        │
┌──▼────┐ ┌─▼─────┐
│ MySQL │ │ Redis │
│  DB   │ │ Cache │
└───────┘ └───────┘
```

### Docker Compose Services

#### Database (MySQL 8.0)
- **Container**: `evostudio-db`
- **Port**: 3306
- **Volume**: `db_data` (persistent storage)
- **Health check**: MySQL ping every 10s

#### Redis Cache
- **Container**: `evostudio-redis`
- **Port**: 6379
- **Volume**: `redis_data` (persistent storage)
- **Health check**: Redis ping every 10s

#### Application
- **Container**: `evostudio-app`
- **Port**: 3000
- **Depends on**: database, redis
- **Health check**: HTTP GET /health every 30s

#### Nginx (Optional)
- **Container**: `evostudio-nginx`
- **Ports**: 80 (HTTP), 443 (HTTPS)
- **Configuration**: `nginx.conf`
- **SSL Certificates**: `./ssl` directory

### Management Commands

#### View logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f app
docker-compose logs -f database
```

#### Stop services
```bash
docker-compose down
```

#### Stop and remove volumes (WARNING: deletes data)
```bash
docker-compose down -v
```

#### Restart a service
```bash
docker-compose restart app
```

#### Execute commands in container
```bash
# Run database migrations
docker-compose exec app pnpm db:push

# Access database shell
docker-compose exec database mysql -u evostudio_user -p evostudio

# Access Redis CLI
docker-compose exec redis redis-cli
```

### Production Deployment

For production deployment, consider:

1. **Use strong passwords** for database and JWT secret
2. **Configure SSL/TLS** with valid certificates in Nginx
3. **Set up backups** for database volumes
4. **Configure firewall** to restrict access
5. **Use environment-specific configs** for different environments
6. **Monitor logs** and set up alerts
7. **Scale services** using Docker Swarm or Kubernetes for high availability

### Nginx Configuration (Optional)

Create `nginx.conf` in the project root:

```nginx
events {
    worker_connections 1024;
}

http {
    upstream app {
        server app:3000;
    }

    server {
        listen 80;
        server_name your-domain.com;

        location / {
            proxy_pass http://app;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }
}
```

### SSL/TLS Setup

For HTTPS support:

1. Place your SSL certificates in `./ssl/` directory:
   - `./ssl/cert.pem` (certificate)
   - `./ssl/key.pem` (private key)

2. Update `nginx.conf` to include SSL configuration:

```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;

    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;

    # ... rest of configuration
}
```

### Troubleshooting

#### Database connection issues
```bash
# Check database is running
docker-compose ps database

# Check database logs
docker-compose logs database

# Test connection
docker-compose exec app sh -c 'mysql -h database -u evostudio_user -p'
```

#### Application not starting
```bash
# Check application logs
docker-compose logs app

# Verify environment variables
docker-compose exec app env | grep DATABASE_URL
```

#### Port conflicts
If ports are already in use, modify them in `docker-compose.yml`:
```yaml
ports:
  - "8080:3000"  # Change 3000 to 8080 externally
```

### Backup and Restore

#### Backup database
```bash
docker-compose exec database mysqldump -u root -p evostudio > backup.sql
```

#### Restore database
```bash
docker-compose exec -T database mysql -u root -p evostudio < backup.sql
```

### Scaling

For horizontal scaling, use Docker Swarm or Kubernetes:

```bash
# Docker Swarm example
docker swarm init
docker stack deploy -c docker-compose.yml evostudio
docker service scale evostudio_app=3
```

### Monitoring

Monitor container health:
```bash
docker-compose ps
docker stats
```

Set up monitoring tools like:
- **Prometheus** for metrics
- **Grafana** for visualization
- **ELK Stack** for log aggregation

---

For more information, visit the [EvoStudio documentation](https://github.com/yourusername/evostudio).
