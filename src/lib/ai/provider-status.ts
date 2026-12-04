export type ProviderIssue =
  | "content_refused"
  | "authentication"
  | "permission"
  | "request_rejected"
  | "model_unavailable"
  | "rate_limit"
  | "empty_response"
  | "unavailable"

export const providerIssueText: Record<ProviderIssue, string> = {
  content_refused: "Yandex AI не смог ответить на этот вопрос.",
  authentication:
    "Yandex AI отклонил авторизацию (401). Проверь действительность серверного ключа.",
  permission:
    "Yandex AI отказал в доступе (403). Проверь права сервисного аккаунта и доступ к каталогу.",
  request_rejected:
    "Yandex AI отклонил параметры запроса (400/422). Нужно проверить модель и формат запроса на сервере.",
  model_unavailable:
    "Yandex AI не нашёл запрошенный ресурс (404). Нужно проверить адрес API и настроенную модель.",
  rate_limit:
    "Yandex AI ограничил запросы (429). Возможны лимит частоты или исчерпанная квота.",
  empty_response: "Yandex AI вернул ответ без текста. Попробуй ещё раз.",
  unavailable:
    "Не удалось получить ответ Yandex AI. Возможна ошибка сети или сервиса.",
}
