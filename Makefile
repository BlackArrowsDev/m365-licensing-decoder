.PHONY: help check-node outdated install dev build test test-watch test-coverage lint lint-fix typecheck validate-data ci clean worker-dev deploy

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-16s\033[0m %s\n", $$1, $$2}'

check-node: ## Fail unless the active Node matches .nvmrc
	@node scripts/check-node-version.mjs

outdated: ## List dependencies with newer versions (Renovate opens PRs for these)
	-npm outdated

install: check-node ## Install dependencies
	npm ci

dev: check-node ## Start the Next.js dev server on :3000 (UI only, no /api or /mcp)
	npm run dev

build: check-node ## Static export of the site to out/
	npm run build

test: check-node ## Run all tests
	npx vitest run

test-watch: check-node ## Run tests in watch mode
	npx vitest

test-coverage: check-node ## Run tests with coverage
	npx vitest run --coverage

lint: check-node ## Run ESLint
	npx eslint .

lint-fix: check-node ## Run ESLint with auto-fix
	npx eslint . --fix

typecheck: check-node ## Type-check the app and the Worker
	npm run typecheck

validate-data: check-node ## Validate YAML plan data files
	npm run validate-data

ci: check-node lint typecheck test validate-data build ## Run the full CI pipeline locally

clean: ## Remove build artifacts and caches
	rm -rf .next out .wrangler node_modules/.cache

worker-dev: build ## Build, then run the Worker locally on :8787 (site + /api + /mcp)
	npx wrangler dev

deploy: build ## Build and deploy the Worker to your Cloudflare account
	npx wrangler deploy
