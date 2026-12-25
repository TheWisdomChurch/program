.PHONY: dev dev-build dev-down dev-logs prod prod-build prod-down prod-logs health clean

DEV_COMPOSE  := docker compose -f docker-compose.dev.yml
PROD_COMPOSE := docker compose -f docker-compose.prod.yml

# ---- Development ----
dev:
	$(DEV_COMPOSE) up

dev-build:
	DOCKER_BUILDKIT=1 $(DEV_COMPOSE) up --build

dev-down:
	$(DEV_COMPOSE) down

dev-logs:
	$(DEV_COMPOSE) logs -f wpc27-web

# ---- Production ----
prod:
	DOCKER_BUILDKIT=1 $(PROD_COMPOSE) up -d

prod-build:
	DOCKER_BUILDKIT=1 $(PROD_COMPOSE) up -d --build --remove-orphans

prod-down:
	$(PROD_COMPOSE) down

prod-logs:
	$(PROD_COMPOSE) logs -f wpc27-web

# ---- Operations ----
health:
	@curl -fsS http://127.0.0.1:3027/api/health && echo ""

clean:
	$(DEV_COMPOSE) down -v --remove-orphans || true
	$(PROD_COMPOSE) down --remove-orphans || true
