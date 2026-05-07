.PHONY: up shell db logs reset

up:
	docker compose up -d

shell:
	docker compose exec dev bash

db:
	docker compose exec postgres psql -U postgres -d cupomteca

logs:
	docker compose logs -f

reset:
	docker compose down -v
	docker compose up -d
