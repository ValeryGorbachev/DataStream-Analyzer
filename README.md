# DataStream Analyzer

Full Stack приложение для потокового анализа CSV (Java 17 + Spring Boot, Angular 17 + NgRx).

Видео работы и большой файл https://drive.google.com/drive/folders/1wn8d_VYuCC80l4sECoV56c6v0zVjwBdO?usp=sharing

## Запуск в Docker

```bash
# из корня проекта
docker-compose up -d --build

После запуска:
- Frontend: http://localhost
- Backend API: http://localhost:8080
- H2 Console: http://localhost:8080/h2-console (jdbc:h2:mem:testdb, user: sa, password: password)

## Запуск локально

Backend:
```bash
cd backend
mvn clean spring-boot:run
```

Frontend:
```bash
cd frontend
npm install
npm start
```

## REST API
- POST `/api/analyze` — загрузка и анализ CSV
- GET `/api/history?page=0&size=10&fileName=` — история (Page) + фильтр по имени
- GET `/api/history/{id}` — детали
- DELETE `/api/history/{id}` — удаление
- POST `/api/cancel/{sessionId}` — отмена анализа
- GET `/api/checkConnection` — проверка соединения

## Архитектура
- Потоковая обработка: чтение файла построчно, пропуск невалидных строк
- Прогресс WebSocket: `/topic/progress/{sessionId}`
- Отмена: серверно прерывает чтение немедленно
- Храним последние 10 анализов (старые удаляются)

## MapStruct
Используется `AnalysisResultMapper` для конвертации сущности в DTO.

## Flyway
Миграции в `backend/src/main/resources/db/migration/`.
- `V1__init.sql` — создание таблицы ANALYSIS_RESULTS

## ОПТИМИЗАЦИЯ ПАМЯТИ
Удалось успешно обработать файл при настройке -Xms80m


