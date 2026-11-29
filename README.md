# AUTO HUB 4.3.0

Полная production-ориентированная версия AUTO HUB на базе текущего рабочего проекта, расширенная до требований MASTER PROMPT.

## Архитектурный принцип
Local-first: пользовательские данные хранятся локально в SQLite, все основные операции выполняются без обязательного сервера. Записи привязаны к `vehicleId`, поэтому данные автомобилей не смешиваются.

## Функции
- первый запуск: Welcome → автомобиль → Dashboard;
- профиль автомобиля и редактирование;
- обслуживание: история/план, поиск, CRUD;
- топливо: реальные заправки, стоимость, расход по последовательности полных баков;
- расходы и финансовые периоды;
- напоминания по дате/пробегу с Android WorkManager;
- проблемы автомобиля;
- шины;
- документы и сроки;
- запчасти;
- сервисные центры;
- статистика;
- журнал активности;
- JSON и ZIP backup/import;
- единая тёмная neon/glass тема;
- RU/EN;
- уведомления;
- сохранение данных после перезапуска;
- unit tests для математического ядра;
- GitHub Actions для тестов и APK.

## Версия
`4.1.0` / `versionCode 403`

## CI
Workflow: `.github/workflows/build.yml`

Порядок CI: SDK → XML/resource preflight → clean → unit tests → lint → debug APK → проверка APK → artifact.

## Ограничения
Приложение не имитирует OBD, GPS-диагностику, цены, рейтинги СТО или другие внешние данные. При отсутствии пользовательских данных выводится состояние «Недостаточно данных».

## UI 4.0.0
- тёмная неоновая glass-система;
- единый цвет быстрых действий;
- edge-to-edge/fullscreen;
- автоподстановка и выпадающие варианты в полях;
- контекст активного автомобиля;
- стеклянная hero-карточка автомобиля;
- привязка деталей к конкретной услуге;
- вложенная навигация раздела «Ещё».

## Production UI 4.0.0
Главный визуальный принцип — тёмный автомобильный HUD: глубокий navy/black фон, прозрачные glass-поверхности, cyan neon-контуры, мягкое свечение, единая геометрия карточек и нижней навигации. Графики строятся только по фактическим данным SQLite; при отсутствии данных показывается «Недостаточно данных».

## Verification
Архив подготовлен из исходного AUTO_HUB 4.0.0. Статические проверки выполняются локально. Финальный Android BUILD/TEST/LINT/APK должны быть подтверждены реальным CI запуском, если локальному окружению недоступно скачивание Gradle/Android dependencies.

## 4.1.0 — Motion & Features
- анимации: press-эффект + haptic на кнопках, каскад появления карточек, ripple на glass-карточках, pulse неонового статуса, reveal графика (модуль UiFx, только фреймворк);
- месячный бюджет с анимированным прогресс-баром и цветовыми порогами (Финансы);
- эффективность заправок: лучшая/худшая л/100 км (Статистика);
- «Поделиться сводкой» — текстовый отчёт (Данные);
- адаптивная неоновая иконка-спидометр + monochrome (Android 13+).

## Исправления сборки (hotfix)
- `setTrackTintList` -> `setProgressBackgroundTintList` (метода нет в android.widget.ProgressBar; ошибка существовала ещё в 4.0.0 и блокировала компиляцию);
- восстановлен `res/drawable/ic_launcher.xml` — используется как small icon уведомлений в NotificationHelper.

## Исправления сборки (hotfix 2)
- `partDialog`: переменная `o` переприсваивалась (`o=new JSONObject(); ... o=row(old)`), из-за чего лямбда `setOnClickListener` не компилировалась («must be final or effectively final»). Тот же скрытый паттерн исправлен во всех 6 диалогах (fuel, expense, reminder, tire, part, service_center) по образцу serviceDialog;
- предыдущий hotfix: `setTrackTintList` -> `setProgressBackgroundTintList` (x2), восстановлен drawable/ic_launcher.xml для NotificationHelper.

## Исправления сборки (hotfix 3)
- lint: удалён `android:windowLightNavigationBar` из styles.xml (требует API 27, minSdk 26; дефолт false — визуально идентично для тёмной темы);
- предыдущие hotfix'ы: effectively-final в 9 диалогах, setTrackTintList -> setProgressBackgroundTintList, восстановлен drawable/ic_launcher.xml.

## 4.3.0
- Added vehicle inspection checklist with six real, user-recorded inspection points and photo attachment.
- Added trip log with validated odometer ranges, per-trip distance and estimated cost based on recorded cost per kilometre.
- Added SQLite v5 migration and backup/restore support for inspections and trips.
