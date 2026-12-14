# Деплой https://lystoria.ru из GitHub

Прод крутится на VPS Timeweb (`200.169.178.231`) в Docker: Caddy → контейнер `lystoria-web`.

## Как это работает после merge в `main`

```text
merge в main
    ↓
GitHub Actions: Lystoria images
    → собирает и пушит ghcr.io/olya88lagun-coder/lystoria-web:sha-<commit>
    ↓
На VPS каждые 3 минуты: /opt/lystoria/bin/auto-deploy.sh
    → видит новый main
    → docker pull образа (или локальная сборка, если образа ещё нет)
    → обновляет LYSTORIA_IMAGE_TAG и перезапускает compose
    ↓
https://lystoria.ru обновлён
```

Секреты GitHub Actions для SSH **не нужны**: выкат делает таймер на сервере.

## Файлы

| Путь | Назначение |
|------|------------|
| `Dockerfile` | multi-stage: `web` + `migrate` |
| `.github/workflows/lystoria-images.yml` | сборка образов в GHCR |
| `.github/workflows/deploy-lystoria.yml` | smoke после успешной сборки |
| `scripts/lystoria-server-auto-deploy.sh` | скрипт на VPS |
| `deploy/docker-compose*.yml` | эталон compose |

## Установка таймера на сервере (один раз)

Уже сделано агентом при настройке. Если нужно заново:

```bash
install -d /opt/lystoria/bin
install -m 755 scripts/lystoria-server-auto-deploy.sh /opt/lystoria/bin/auto-deploy.sh
# unit-файлы: lystoria-auto-deploy.service + .timer (см. ниже)
systemctl enable --now lystoria-auto-deploy.timer
```

Ручной прогон:

```bash
/opt/lystoria/bin/auto-deploy.sh
```

## Диск заполнен (`no space left on device`)

Симптом: `docker pull` / `git clone` падают, live SHA не двигается, таймер каждые 3 минуты повторяет ошибку.

```bash
systemctl stop lystoria-auto-deploy.timer
df -h /
docker system df
rm -rf /opt/lystoria/releases/*
docker container prune -f
docker image prune -af
docker builder prune -af
journalctl --vacuum-size=80M
df -h /
systemctl start lystoria-auto-deploy.timer
/opt/lystoria/bin/auto-deploy.sh
```

Скрипт перед выкатом сам чистит неиспользуемые образы; при ENOSPC больше не уходит в локальную сборку (она только усугубляет нехватку места). После правки в `main` обновите `/opt/lystoria/bin/auto-deploy.sh` с репозитория.

## Проверка

```bash
curl -sS https://lystoria.ru/api/health
# {"status":"ok","service":"lystoria","sha":"..."}
```

`sha` должен совпасть с последним коммитом `main`.
