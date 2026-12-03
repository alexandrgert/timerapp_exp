# TaskTimer Experiment

[Читать инструкцию PWA со скриншотами](https://alexandrgert.github.io/timerapp_exp/guide/) · [Скачать HTML](https://github.com/alexandrgert/timerapp_exp/raw/refs/heads/main/docs/user-guide/TaskTimer-instruction.html)

<!-- pwa-latest-release:start -->
## Последний выпуск PWA — 3 декабря 2026: журнал резервных копий

**[Открыть TaskTimer PWA](https://alexandrgert.github.io/timerapp_exp/)** · [Описание выпуска](https://github.com/alexandrgert/timerapp_exp/blob/pwa/development/pwa/docs/release-notes-2026-12-03-backup-journal.md) · [Развёртывание своего экземпляра](docs/pwa-self-hosting.md)

- В настройках появилась кнопка «Журнал копий»: последние 24 часа, выбранная дата или период. Видны ручные и автоматические копии, время, файл и результат.
- Для GitHub показываются репозиторий, ветка и точный путь архива. Для выбранной папки — её имя. Обычные скачивания отмечаются как переданные браузеру, без подтверждения записи на диск и полного пути.
- Последняя копия отображается в настройках. Ошибки выделены отдельно. Журнал отдельный для устройства, до 10 000 событий, не входит в синхронизацию или JSON-копию.
- Обновлены инструкция и скриншоты, добавлены пояснения для Firefox и сохранения через загрузки браузера.

Проверено: **191 тест без ошибок и пропусков**, настоящий Service Worker. Публичная HTTPS-проверка прошла: экспорт и журнал, дата и период, узкий экран, совпадение инструкции с исходником, офлайн-перезагрузка с сохранённым журналом. [Успешная публикация](https://github.com/alexandrgert/timerapp_exp/actions/runs/47087431919).

Отдельная проверка Firefox в рабочей среде заблокирована библиотеками; native выбор папки Chrome на Linux этим выпуском не объявляется исправленным. Далее развиваем **только PWA**. Self-host ведётся в отдельной ветке; Android и desktop этим выпуском не обновляются.
<!-- pwa-latest-release:end -->

<!-- selfhost-preview:start -->
## Серверный вариант PWA — preview от 12 ноября 2026

[Скачать проверенный self-host релиз](https://github.com/alexandrgert/timerapp_exp/releases/tag/selfhost-preview-2026.11.12.1) · [Установка на свой сервер](https://github.com/alexandrgert/timerapp_exp/blob/pwa/selfhost-sync/pwa/selfhost/README.md)

Отдельный вариант с собственным API, SQLite и ключами устройств. Проверены175общих и11серверных сценариев, настоящий Service Worker и офлайн-работа. Архив, SHA256SUMS и REVISION опубликованы. Это предварительный выпуск; установка на ваш сервер не выполнялась. GitHub Pages продолжает работать отдельно.
<!-- selfhost-preview:end -->

## О проекте и прежних desktop/Android-версиях

Экспериментальный форк **TaskTimer link B24** — песочница для UX и модели данных ([`timerapp_exp`](https://github.com/alexandrgert/timerapp_exp)).  
Стабильные релизы продукта — [alexandrgert/timer-app](https://github.com/alexandrgert/timer-app).

Десктопный таймер задач на Python + [PySide6](https://doc.qt.io/qtforpython/) с интеграцией **Битрикс24**: импорт проектов (СПА) и задач, создание задач на портале, синхронизация завершения. **Синхронизация базы задач через WebDAV** (Nextcloud, Яндекс.Диск и др.).

**Upstream:** [useraitester-creator/win-timer-app-v1](https://github.com/useraitester-creator/win-timer-app-v1). От upstream: пакет `timerapp_ag`, WebDAV, Android, `.deb`, расширенная интеграция Bitrix24, **дневные приоритеты 1–4**.

Инструкция для пользователей — [`ИНСТРУКЦИЯ.md`](ИНСТРУКЦИЯ.md). Сборка `.exe` — [`README-DISTRIBUTION.txt`](README-DISTRIBUTION.txt).

## Возможности

- Три вида списка: **план на сегодня**, **в работе**, **все задачи**; фильтр по дате учёта времени; в развёрнутой карточке — **даты «Создана» / «Завершена»** (read-only).
- **Дневные приоритеты 1–4** — цветные бейджи, фильтр и массовое применение на вкладках **Сегодня / В работе / Все**; диалог при старте и «В план», если приоритет на сегодня ещё не задан.
- Таймер по задачам, история интервалов, напоминание «продолжать?», **режим концентрации** (обратный отсчёт в правой колонке).
- Системный трей и плавающий виджет активной или приостановленной задачи (скрывается после завершения); щелчок по иконке в трее показывает или скрывает главное окно.
- **Объединение баз** от старых версий — по запросу при обновлении или из меню «Настройки».
- **Битрикс24**: импорт проектов/задач, «Открыть в Б24», создание задачи с привязкой к компании, автозавершение на портале, **передача затраченного времени** из истории сессий.
- **WebDAV**: синхронизация `data.json` между **компьютерами и Android**; отдельные кнопки «Скачать и объединить» / «Загрузить сейчас»; периодическая проверка сервера с запросом «Скачать и объединить?» / «Позже»; настройки в UI.
- **Android** (Kotlin / Compose): те же задачи и WebDAV, фильтры Сегодня / В работе / Все, возобновление завершённых задач.
- Настройки СПА «Реестр проектов» — в UI (**Определить с портала**) или в `ui.bitrix.portal` в `data.json`.

Спецификация модели «план на день»: [`docs/superpowers/specs/2026-06-11-task-views-and-plan-design.md`](docs/superpowers/specs/2026-06-11-task-views-and-plan-design.md).

Документация: [архитектура](docs/architecture-cross-platform.md) · [схема данных](docs/data-schema.md) · [WebDAV (техн.)](docs/webdav-sync.md) · [системные требования](docs/system-requirements.md) · [релиз 0.11.5](docs/release-notes-v0.11.5.md)

## Быстрый старт

```bash
git clone https://github.com/alexandrgert/timerapp_exp.git
cd timerapp_exp
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -e . -r requirements-dev.txt
cp .env.example .env        # подставьте BITRIX24_HOOK_URL
./run.sh
```

Или после установки:

```bash
timerapp
```

## Тесты

```bash
pip install -r requirements-dev.txt
pytest
```

## Сборка дистрибутивов

Минимальные требования для каждой платформы — [`docs/system-requirements.md`](docs/system-requirements.md).

Версия — в **`pyproject.toml`**. При сборке версия **всегда поднимается минимум на patch** (`BUMP=patch` по умолчанию; для фич — `BUMP=minor`).

### Windows (`win64.exe`)

```powershell
.\build_exe.ps1
```

Результат: `dist\tasktimer-link-b24-<версия>-win64.exe`. Сборка только на **Windows 10/11 x64**.

### Linux (amd64)

**Локально** — только **`.deb` amd64** (`./build_deb.sh`). Полная матрица Linux собирается только в **CI**: `.deb`, `.rpm`, `.tar.xz`, `.tgz`, `.AppImage`, Flatpak, Snap, Gentoo ebuild + overlay, PiSi, PET, PUP и Slax LZM (см. [системные требования](docs/system-requirements.md)).

Flatpak использует ID `com.timerapp.exp`; Snap — имя `timerapp-exp` и strict confinement. Форматы ebuild/PiSi/PET/PUP/LZM помечены **experimental**.

```bash
./build_deb.sh
```

Требования: `dpkg-deb`, venv, PyInstaller из `requirements-build.txt`, хост **x86_64**.

| Команда | Когда |
|---------|--------|
| `./build_deb.sh` | мелкие правки → **patch** (в т.ч. локальная сборка) |
| `BUMP=minor ./build_deb.sh` | новые фичи → **minor** |

Результат (локально): `dist/timerapp-exp-<версия>-amd64.deb`. Команда в меню: `timerapp-exp`. Остальные Linux-форматы публикует CI.

### macOS (`.app` в `.zip`)

```bash
./build_macos.sh
```

Результат: `dist/tasktimer-link-b24-<версия>-macos-<arch>.zip` (arm64 или x86_64). Сборка только на **macOS**.

### Android (`.apk`)

```bash
./build_apk.sh
```

Перед сборкой APK сверьте `versionName` / `versionCode` в `android/app/build.gradle.kts` с `pyproject.toml`:

```bash
python scripts/check_version_sync.py
```

Результат: `dist/tasktimer-link-b24-<версия>-android.apk`. См. [системные требования](docs/system-requirements.md).

### CI

При push в `main` GitHub Actions собирает полную матрицу **Linux** (`.deb`, `.rpm`, `.tar.xz`, `.tgz`, `.AppImage`, Flatpak, Snap, ebuild + overlay, PiSi, PET, PUP, LZM), **`.exe`**, **macOS `.zip`** и **`.apk`** (артефакты в workflow run).

Ручной bump без сборки: `python scripts/bump_version.py minor`

### Releases (Experiment)

Готовые сборки Experiment — [GitHub Releases timerapp_exp](https://github.com/alexandrgert/timerapp_exp/releases).  
**Системные требования:** [`docs/system-requirements.md`](docs/system-requirements.md).

**Текущая версия в ветке:** **0.11.5** — [release notes](docs/release-notes-v0.11.5.md)

| Платформа | Файл (Experiment) |
|-----------|-------------------|
| Linux amd64 (.deb) | `timerapp-exp-0.11.5-amd64.deb` |
| Linux amd64 (.rpm) | `timerapp-exp-0.11.5-amd64.rpm` |
| Linux amd64 (tar.xz) | `timerapp-exp-0.11.5-linux-amd64.tar.xz` |
| Linux amd64 (.tgz) | `timerapp-exp-0.11.5-linux-amd64.tgz` |
| Linux amd64 (AppImage) | `timerapp-exp-0.11.5-x86_64.AppImage` |
| Linux amd64 (Flatpak, ID `com.timerapp.exp`) | `timerapp-exp-0.11.5-x86_64.flatpak` |
| Linux amd64 (Snap `timerapp-exp`, strict) | `timerapp-exp-0.11.5-amd64.snap` |
| Linux amd64 (Gentoo ebuild + overlay, **experimental**) | `timerapp-exp-0.11.5.ebuild`, `timerapp-exp-0.11.5-gentoo-overlay.tar.xz` |
| Linux amd64 (PiSi, **experimental**) | `timerapp-exp-0.11.5-x86_64.pisi` |
| Linux amd64 (PET, **experimental**) | `timerapp-exp-0.11.5-amd64.pet` |
| Linux amd64 (PUP, **experimental**) | `timerapp-exp-0.11.5-amd64.pup` |
| Linux amd64 (Slax LZM, **experimental**) | `timerapp-exp-0.11.5-amd64.lzm` |
| Windows x64 | `timerapp-exp-0.11.5-win64.exe` |
| macOS arm64 | `timerapp-exp-0.11.5-macos-arm64.zip` |
| Android 10+ | `timerapp-exp-0.11.5-android.apk` |

Linux — установка `.deb` (локальная сборка или релиз):

```bash
sudo dpkg -i dist/timerapp-exp-0.11.5-amd64.deb
sudo apt-get install -f
timerapp-exp
```

AppImage: `chmod +x timerapp-exp-0.11.5-x86_64.AppImage && ./timerapp-exp-0.11.5-x86_64.AppImage`

> Релизы Experiment: [timerapp_exp/releases](https://github.com/alexandrgert/timerapp_exp/releases). Стабильный продукт — [timer-app](https://github.com/alexandrgert/timer-app/releases).

## Зависимости

| Пакет | Назначение |
|-------|------------|
| `PySide6` | UI (Qt) |
| `fast-bitrix24` | пакетные вызовы REST при импорте |
| `python-dotenv` | загрузка `.env` |

## Структура

```
app.py                 # обёртка для запуска
run.sh                 # запуск из venv проекта
build_deb.sh           # сборка .deb (Linux amd64)
build_exe.ps1          # сборка .exe (Windows x64)
build_macos.sh         # сборка .app zip (macOS)
build_apk.sh           # сборка .apk (Android)
android/               # Kotlin / Compose, WebDAV, общая схема data.json
src/timerapp_ag/
  main.py              # точка входа
  controller.py        # бизнес-логика
  domain/              # merge, план, приоритеты, напоминания (без Qt)
  main_window.py       # UI, трей, главное окно
  ui/                  # TaskRow, плавающий виджет, text layout
  storage.py           # data.json
  legacy_merge*.py     # опциональное слияние баз старых версий
  platform_paths.py    # пути данных и конфигурации
  webdav_*.py          # синхронизация с облаком
  bitrix*.py           # Битрикс24
scripts/               # bump_version, check_version_sync
tests/
docs/                  # архитектура, WebDAV, release notes
```

## Битрикс24

- **Вебхук** — в **Настройках** приложения или в `~/.config/tasktimer/bitrix.json` (не попадает в облако при WebDAV-sync). Можно также задать `BITRIX24_HOOK_URL` в `.env`.
- **Права вебхука**: `task`, `crm`, `user`.
- **Реестр проектов** — смарт-процесс на портале (по умолчанию entityTypeId 150, «Реестр проектов»); поля исполнителя определяются автоматически или через **Настройки → Определить с портала**.
- **Передача времени** — окно **«История» → отметить интервалы → «Передать в Битрикс»**: выбранные непереданные интервалы суммируются в одну запись на портале (проект → журнал работ СПА 1092, задача → `task.elapseditem.add`). Спецификация: [`docs/superpowers/specs/2026-06-11-time-push-to-bitrix-design.md`](docs/superpowers/specs/2026-06-11-time-push-to-bitrix-design.md).

### Логика передачи времени (слияние интервалов)

Учёт времени ведётся по **интервалам** («сессиям»). При передаче в Битрикс24 они **не отправляются по одному**, а **сливаются в единую запись**:

1. Берутся только интервалы, **отмеченные галочками** и **ещё не переданные** (колонка «Передано» пуста).
2. Длительности **суммируются**: `итог = Σ длительностей выбранных непереданных интервалов`.
3. Запрашивается **название** записи (по умолчанию — название задачи).
4. **Одна запись** на портал: задача Битрикс24 → секунды в `task.elapseditem.add`; проект → часы в журнале работ (СПА 1092).
5. Все слитые интервалы помечаются **id записи** — повторная отправка не создаёт дублей.

Пошаговая инструкция — [`ИНСТРУКЦИЯ.md`](ИНСТРУКЦИЯ.md).

## Данные

- **Задачи и UI** — `data.json` в каталоге данных приложения (см. `platform_paths.py` / [data-schema](docs/data-schema.md)).
- **Секреты** (вебхук, пароль WebDAV) — `~/.config/tasktimer/` (`bitrix.json`, `webdav.json`).
- **WebDAV** — опциональная синхронизация `data.json`; см. [ИНСТРУКЦИЯ.md](ИНСТРУКЦИЯ.md) и [webdav-sync.md](docs/webdav-sync.md).
- **Обновление** — при установке новой версии можно объединить `data.json` из старых каталогов (см. [ИНСТРУКЦИЯ.md](ИНСТРУКЦИЯ.md), раздел «Обновление и базы старых версий»).

## Отличия от upstream

| | [useraitester-creator/win-timer-app-v1](https://github.com/useraitester-creator/win-timer-app-v1) | этот fork |
|--|--|--|
| Пакет | `win_timer_app` | `timerapp_ag` |
| Bitrix24 | базовая интеграция | WebDAV-sync секретов, настройки СПА в UI, расширенный single-instance |
| Linux / Android | нет | `.deb` amd64, **APK** (Compose, WebDAV) |
| WebDAV | нет | синхронизация `data.json` |
| Legacy merge | нет | объединение баз старых версий |
| Название продукта | TaskTimer | TaskTimer Experiment / link B24 |

Синхронизация с upstream: `git fetch upstream` (remote `upstream` → useraitester-creator). Перенос изменений — по фичам, не слепым merge (разная структура пакета).
