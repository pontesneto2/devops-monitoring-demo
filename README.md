# DevOps Monitoring Demo (Prometheus + Grafana + Node.js)

Stack simples para demonstrar **Monitoramento & Feedback** (DevOps) com uma API Node.js instrumentada por Prometheus e visualizada no Grafana.

## Como rodar (local)

### 0) Pré-requisitos
- Docker Desktop instalado e aberto (com Docker Compose).
- Git instalado (opcional, só para subir ao GitHub).

Verifique:
```bash
docker --version
docker compose version
```

### 1) Subir os serviços
```bash
docker compose up -d
```

### 2) Acessos
- API:        http://localhost:3000/health
- Métricas:   http://localhost:3000/metrics
- Prometheus: http://localhost:9090
- Alertmanager (demo): http://localhost:9093
- Grafana:    http://localhost:3001  (login: admin / admin)

> O Grafana já vem provisionado com datasource Prometheus e um dashboard em **Dashboards → DevOps Monitoring Demo**.

### 3) Gerar tráfego e problemas (em terminais separados)
```bash
# tráfego saudável
watch -n 0.5 "curl -s http://localhost:3000/health > /dev/null"

# latência alta (p95 deve subir)
watch -n 0.5 "curl -s 'http://localhost:3000/slow?ms=1200' > /dev/null"

# erros 500 (taxa de erros sobe)
watch -n 1 "curl -s http://localhost:3000/error > /dev/null"
```

### 4) Parar tudo
```bash
docker compose down
```

## Estrutura
```
app/                 # API Node com /metrics (prom-client)
prometheus/          # config Prometheus + regras de alerta
grafana/             # provisioning de datasource + dashboard pronto
alertmanager/        # config simples (sem envio real)
docker-compose.yml   # orquestra tudo
```

## Subir pro GitHub (passo-a-passo rápido)
1. Crie um repositório vazio no GitHub (sem README).  
2. Execute na pasta do projeto:

```bash
git init
git branch -M main
git add .
git commit -m "feat: devops monitoring demo (prometheus + grafana + node)"
git remote add origin https://github.com/<seu-usuario>/<seu-repo>.git
git push -u origin main
```

Pronto para enviar o link do repositório para a professora.
