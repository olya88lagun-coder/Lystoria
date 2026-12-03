# Деплой https://lystoria.ru из GitHub

Сайт крутится на VPS Timeweb (`200.169.178.231`, Caddy → Next.js).  
После настройки ниже **каждый merge в `main`** сам выкатывает код на прод.

## Как это работает

```text
PR → merge в main
       ↓
GitHub Actions: Deploy lystoria.ru
       ↓
SSH на VPS → git pull → npm ci → npm run build → restart
       ↓
https://lystoria.ru обновлён
```

Workflow: `.github/workflows/deploy-lystoria.yml`

## Один раз: ключ на сервере

1. Зайдите на VPS по SSH (пользователь, у которого лежит код сайта).
2. Выполните:

```bash
mkdir -p ~/.ssh && chmod 700 ~/.ssh
echo 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIHkXIXYQNgLOCOatWjd9mieZHgy+/K24ZFFAhXb6lfJ/ github-actions-lystoria-deploy' >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
```

Или скопируйте `scripts/server-bootstrap-deploy-key.sh` на сервер и запустите.

3. Убедитесь, что в папке сайта:

```bash
cd /путь/к/приложению   # там же package.json и content/media
git remote -v           # должен быть github.com/olya88lagun-coder/Lystoria
git status              # лучше чистый checkout ветки main
```

Если репозиторий на сервере ещё не с GitHub — клонируйте:

```bash
git clone https://github.com/olya88lagun-coder/Lystoria.git /путь/к/приложению
```

## Один раз: секреты в GitHub

Репозиторий → **Settings → Secrets and variables → Actions → New repository secret**

| Secret | Значение |
|--------|----------|
| `LYSTORIA_SSH_HOST` | `200.169.178.231` или `lystoria.ru` |
| `LYSTORIA_SSH_USER` | пользователь SSH (`root`, `ubuntu`, …) |
| `LYSTORIA_SSH_KEY` | **приватный** ключ целиком (блок `-----BEGIN OPENSSH PRIVATE KEY-----` …) |
| `LYSTORIA_APP_DIR` | абсолютный путь к приложению, напр. `/var/www/lystoria` |
| `LYSTORIA_GIT_BRANCH` | опционально, по умолчанию `main` |

Приватный ключ к публичному выше выдан агентом при настройке; если потерян — сгенерируйте новую пару `ssh-keygen -t ed25519` и обновите и `authorized_keys`, и секрет `LYSTORIA_SSH_KEY`.

## Проверка

1. Actions → **Deploy lystoria.ru** → **Run workflow** (кнопка workflow_dispatch).
2. После успеха откройте https://lystoria.ru и проверьте обложку/портреты.
3. Дальше достаточно мержить PR в `main`.

## Важно про live vs git

Если на сервере лежит код, которого нет в GitHub, первый `git pull --ff-only` может не пройти. Тогда:

1. Сохраните серверные правки в отдельную ветку / бэкап.
2. Приведите сервер к `origin/main` (или запушьте live-код в GitHub и смержите).
3. Повторите deploy.

## Рестарт процесса

Скрипт сам перезапускает, если находит:

- `pm2` процесс `lystoria` / `listoria`
- systemd unit `lystoria` / `listoria`
- `docker compose`

Иначе сборка пройдёт, а процесс нужно перезапустить один раз вручную и завести pm2/systemd под этими именами.
