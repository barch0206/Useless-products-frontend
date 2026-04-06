# Useless-products-frontend

## deploy code changes:
-run
cd useless-products-frontend
docker build -t useless-frontend-prod .
-then run
docker run -p 3000:80 useless-frontend-prod

if changes working as expected, merge to main branch
docker will auto-deploy new changes