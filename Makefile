.PHONY: help install dev build test test-watch test-coverage lint lint-fix typecheck validate-data ci clean worker-dev deploy

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-16s\033[0m %s\n", $$1, $$2}'

install: ## Install dependencies
	npm ci

dev: ## Start the Next.js dev server on :3000 (UI only, no /api or /mcp)
	npm run dev

build: ## Static export of the site to out/
	npm run build

test: ## Run all tests
	npx vitest run

test-watch: ## Run tests in watch mode
	npx vitest

test-coverage: ## Run tests with coverage
	npx vitest run --coverage

lint: ## Run ESLint
	npx eslint .

lint-fix: ## Run ESLint with auto-fix
	npx eslint . --fix

typecheck: ## Type-check the app and the Worker
	npm run typecheck

validate-data: ## Validate YAML plan data files
	npm run validate-data

ci: lint typecheck test validate-data build ## Run the full CI pipeline locally

clean: ## Remove build artifacts and caches
	rm -rf .next out .wrangler node_modules/.cache

worker-dev: build ## Build, then run the Worker locally on :8787 (site + /api + /mcp)
	npx wrangler dev

deploy: build ## Build and deploy the Worker to your Cloudflare account
	npx wrangler deploy
