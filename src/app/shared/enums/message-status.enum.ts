export enum MessageStatusEnum {
  Pending = 'Pending',     // Создано, ещё нет ответа
  Answering = 'Answering',   // Отправлено в AI
  Success = 'Success',     // Успешно получен ответ
  Failed = 'Failed'       // Ошибка при генерации
}
