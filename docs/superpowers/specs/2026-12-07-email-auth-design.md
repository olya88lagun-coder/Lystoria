# Дизайн: вход по email (код)

Дата: 7 декабря 2026. Утверждено в чате.

## Цель

Полноценный вход на `lystoria.ru` без Cursor identity: email → код из письма → сессия. Регистрация открыта любому; платные миры (Престиж, Чернобыль) остаются за оплатой/клубом. Владелец — `ECHO_LIBRARY_OWNER_EMAILS`.

## Поток

1. Пользователь вводит email.
2. Сервер создаёт одноразовый 6-значный код (TTL 10 мин), шлёт письмо через Resend.
3. Пользователь вводит код; сервер ставит httpOnly cookie сессии (TTL ~30 дней).
4. Выход удаляет сессию.

Лимиты: не чаще 1 письма / email / 60 с; суточный лимит попыток на IP/email.

## Модель данных

- `auth_login_codes`: email, code_hash, expires_at, attempts, created_at
- `auth_sessions`: id, viewer_sub, email, token_hash, expires_at, created_at
- `viewer_sub` = `email:` + нормализованный email (stable key для `world_access` / `work_progress`)

Отдельная таблица «users» не нужна на первом шаге.

## Идентичность в API

`resolveViewer(request)`:

1. Сессия по cookie (email-вход)
2. Иначе Cursor `getIdentity` (если есть)
3. Иначе гость

`guardJsonPost` / `AllowGuest` используют этот резолвер. Гостевые бесплатные миры не ломаем.

## Бесплатное / платное после входа

`freePersonalBetaWorldIds` возвращает постоянный бесплатный набор (не все closed worlds):

- harry-potter-film, master-and-margarita, beartown, friends, little-prince, crime-and-punishment, nineteen-eighty-four, arrival
- (+ jane-eyre, когда мир в main)

Не в списке: `the-prestige`, `chernobyl` — нужен grant (оплата/клуб/owner).

## Почта

Resend API. Env: `RESEND_API_KEY`, `AUTH_EMAIL_FROM` (например `Листория <noreply@lystoria.ru>`), `AUTH_SESSION_SECRET`. Без ключа в production — явная ошибка конфигурации; в dev код можно логировать.

## UI

Кнопка «Войти» в шапке → модалка: email → код → готово. Показ email / «Выйти».

## Вне объёма

VK, пароли, полный личный кабинет, мерж гостевых localStorage-заметок в аккаунт (можно позже).
