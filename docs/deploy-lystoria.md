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

Симптом: `docker pull` / `git clone` падают (`failed to extract layer` / `No space left on device`), live SHA не двигается, таймер каждые 3 минуты повторяет ошибку и **снова забивает** частично скачанные слои.

Типичная картина на 48G VPS: после вчерашней чистки снова 99% — не «раздулся media» (в образе ~сотни МБ), а **хвосты неудачных pull** в `/var/lib/docker` + старые `releases/` + повтор таймера.

**Сейчас на VPS (остановить таймер до чистки):**

```bash
systemctl stop lystoria-auto-deploy.timer
df -h /
docker system df
rm -rf /opt/lystoria/releases/*
docker container prune -f
docker image prune -af
docker builder prune -af
docker system prune -af
journalctl --vacuum-size=50M
df -h /
# нужно ≥2G свободно, лучше ≥5G
du -xh /var/lib/docker 2>/dev/null | sort -hr | head -15
```

Обновить скрипт с `main` (или с ветки фикса), затем выкат:

```bash
curl -fsSL https://raw.githubusercontent.com/olya88lagun-coder/Lystoria/main/scripts/lystoria-server-auto-deploy.sh \
  -o /opt/lystoria/bin/auto-deploy.sh
chmod 755 /opt/lystoria/bin/auto-deploy.sh
/opt/lystoria/bin/auto-deploy.sh
systemctl start lystoria-auto-deploy.timer
curl -sS https://lystoria.ru/api/health
```

Скрипт перед выкатом чистит `releases/` и unused docker; при ENOSPC **не** уходит в локальную сборку; отказывается деплоить, пока нет ≥12% и ≥2 GiB свободно (`MIN_FREE_PERCENT` / `MIN_FREE_GIB`). После правки в `main` всегда обновляйте `/opt/lystoria/bin/auto-deploy.sh` — systemd не подхватывает файл из git сам.

## Проверка

```bash
curl -sS https://lystoria.ru/api/health
# {"status":"ok","service":"lystoria","sha":"..."}
```

`sha` должен совпасть с последним коммитом `main`.
