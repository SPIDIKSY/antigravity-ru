#!/usr/bin/env bash
# Antigravity 2.0 — Установщик русской локализации для macOS (Open Source)
# Репозиторий: https://github.com/SPIDIKSY/antigravity-ru

set -u

SUPPORTED_VERSIONS=("2.25.0" "2.26.0" "2.28.0" "2.29.0" "2.29.1" "2.31.0" "2.31.2" "2.32.1" "2.33.0" "2.34.0" "2.35.0" "2.36.0" "2.37.0")

INSTALL_MODE=false
UNINSTALL_MODE=false
NO_KILL=false
FORCE=false
REQUESTED_DIR=""

TEMP_DIR=""
TEMP_ZIP=""
LOG_FILE=""
INSTALL_STAGE=""
ROLLBACK_ACTIVE=false
OLD_BUNDLE_SAVED=false
OLD_ASAR_SAVED=false
NEW_BUNDLE_INSTALLED=false
NEW_ASAR_INSTALLED=false
SUDO_CMD=""

# Цвета для терминала (отключаются при перенаправлении вывода)
if [ -t 1 ]; then
    C_CYAN='\033[0;36m'
    C_GREEN='\033[0;32m'
    C_YELLOW='\033[0;33m'
    C_RED='\033[0;31m'
    C_GRAY='\033[0;90m'
    C_WHITE='\033[1;37m'
    C_RESET='\033[0m'
else
    C_CYAN='' C_GREEN='' C_YELLOW='' C_RED='' C_GRAY='' C_WHITE='' C_RESET=''
fi

cleanup() {
    if [ -n "$INSTALL_STAGE" ] && [ -d "$INSTALL_STAGE" ]; then
        if [ "$ROLLBACK_ACTIVE" = true ]; then
            if [ "$NEW_ASAR_INSTALLED" = true ]; then
                run_priv rm -f "$TARGET_ASAR" 2>/dev/null || true
            fi
            if [ "$OLD_ASAR_SAVED" = true ] && [ -f "$INSTALL_STAGE/app.asar.previous" ]; then
                run_priv mv "$INSTALL_STAGE/app.asar.previous" "$TARGET_ASAR" 2>/dev/null || true
            fi
            if [ "$NEW_BUNDLE_INSTALLED" = true ]; then
                run_priv rm -rf "$TARGET_BUNDLE" 2>/dev/null || true
            fi
            if [ "$OLD_BUNDLE_SAVED" = true ] && [ -d "$INSTALL_STAGE/web_bundle_ru.previous" ]; then
                run_priv mv "$INSTALL_STAGE/web_bundle_ru.previous" "$TARGET_BUNDLE" 2>/dev/null || true
            fi
            if [ -f "$INSTALL_STAGE/Info.plist.previous" ]; then
                run_priv cp -pf "$INSTALL_STAGE/Info.plist.previous" "$INFO_PLIST" 2>/dev/null || true
            fi
            if [ -f "$INSTALL_STAGE/CodeResources.previous" ]; then
                run_priv cp -pf "$INSTALL_STAGE/CodeResources.previous" "$CODE_RESOURCES" 2>/dev/null || true
            fi
        fi
        run_priv rm -rf "$INSTALL_STAGE" 2>/dev/null || true
    fi
    if [ -n "$TEMP_DIR" ] && [ -d "$TEMP_DIR" ]; then
        rm -rf "$TEMP_DIR" 2>/dev/null || true
    fi
    if [ -n "$TEMP_ZIP" ] && [ -f "$TEMP_ZIP" ]; then
        rm -f "$TEMP_ZIP" 2>/dev/null || true
    fi
}

finish() {
    local exit_code=$?
    cleanup
    if [ "$exit_code" -ne 0 ] && [ -n "$LOG_FILE" ]; then
        printf "${C_RED}[-] Установщик завершился с кодом %s. Журнал: %s${C_RESET}\n" "$exit_code" "$LOG_FILE" >&2
    fi
}
trap finish EXIT

print_usage() {
    cat <<EOF
Использование:
  ./install.sh [параметры]

Параметры:
  --install, -Install       Установить русификацию
  --uninstall, -Uninstall   Удалить русификацию и вернуть оригинал
  --no-kill, -NoKill        Не закрывать запущенный Antigravity автоматически
  --force, -Force           Установить самый новый набор, даже если версия приложения не совпадает
  --app-dir, -AppDir <путь> Путь к Antigravity.app или папке с ним
  -h, --help                Показать справку
EOF
}

while [ $# -gt 0 ]; do
    case "$1" in
        --install|-Install)
            INSTALL_MODE=true
            ;;
        --uninstall|-Uninstall)
            UNINSTALL_MODE=true
            ;;
        --no-kill|-NoKill)
            NO_KILL=true
            ;;
        --force|-Force)
            FORCE=true
            ;;
        --app-dir|-AppDir)
            if [ $# -lt 2 ]; then
                printf "${C_RED}[-] Ошибка: параметр %s требует указания пути.${C_RESET}\n" "$1"
                exit 1
            fi
            REQUESTED_DIR="$2"
            shift
            ;;
        --app-dir=*)
            REQUESTED_DIR="${1#--app-dir=}"
            ;;
        -h|--help)
            print_usage
            exit 0
            ;;
        *)
            printf "${C_YELLOW}[!] Неизвестный параметр: %s${C_RESET}\n" "$1"
            print_usage
            exit 1
            ;;
    esac
    shift
done

printf "${C_CYAN}==========================================================${C_RESET}\n"
printf "${C_GREEN}    Antigravity 2.0 (macOS) - Русская локализация (RU)    ${C_RESET}\n"
printf "${C_GRAY}     Репозиторий: https://github.com/SPIDIKSY/antigravity-ru${C_RESET}\n"
printf "${C_CYAN}==========================================================${C_RESET}\n\n"

if [ "$(uname -s)" != "Darwin" ]; then
    printf "${C_RED}[-] Ошибка: этот скрипт предназначен только для macOS.${C_RESET}\n"
    printf "    Для Linux используйте install-linux.sh, для Windows — install.ps1.\n"
    exit 1
fi

LOG_DIR="${HOME:-/tmp}/Library/Logs"
LOG_FILE="$LOG_DIR/antigravity-ru-install-$(date +%Y%m%d-%H%M%S).log"
if ! mkdir -p "$LOG_DIR" 2>/dev/null || ! (umask 077; : > "$LOG_FILE"); then
    LOG_FILE=""
    printf "${C_YELLOW}[!] Не удалось создать файл журнала; вывод останется только в Терминале.${C_RESET}\n"
else
    exec > >(tee -a "$LOG_FILE") 2>&1
    printf "${C_CYAN}[*] Журнал установки: %s${C_RESET}\n" "$LOG_FILE"
fi
printf "${C_CYAN}[*] Архитектура Mac: %s${C_RESET}\n" "$(uname -m)"

normalize_app_bundle() {
    local p="$1"
    # Убираем пробелы, кавычки и завершающие слеши
    p="${p#"${p%%[![:space:]]*}"}"
    p="${p%"${p##*[![:space:]]}"}"
    p="${p#\"}" ; p="${p%\"}"
    p="${p#\'}" ; p="${p%\'}"
    while [ "${#p}" -gt 1 ] && [ "${p%/}" != "$p" ]; do
        p="${p%/}"
    done

    case "$p" in
        */Contents/MacOS/Antigravity) p="${p%/Contents/MacOS/Antigravity}" ;;
        */Contents/Resources) p="${p%/Contents/Resources}" ;;
        */Contents) p="${p%/Contents}" ;;
    esac

    if [ -d "$p/Antigravity.app" ]; then
        p="$p/Antigravity.app"
    fi
    printf '%s' "$p"
}

is_valid_app_bundle() {
    local bundle="$1"
    [ -n "$bundle" ] && [ -d "$bundle" ] && \
        [ -f "$bundle/Contents/Info.plist" ] && \
        [ -f "$bundle/Contents/Resources/app.asar" ]
}

find_app_bundle() {
    local candidate=""

    # 1. Пользовательский путь --app-dir
    if [ -n "$REQUESTED_DIR" ]; then
        candidate="$(normalize_app_bundle "$REQUESTED_DIR")"
        if is_valid_app_bundle "$candidate"; then
            printf '%s' "$candidate"
            return 0
        fi
    fi

    # 2. Стандартные папки приложений macOS
    for candidate in "/Applications/Antigravity.app" "$HOME/Applications/Antigravity.app"; do
        if is_valid_app_bundle "$candidate"; then
            printf '%s' "$candidate"
            return 0
        fi
    done

    # 3. Запущенный процесс Antigravity
    local proc_path=""
    proc_path="$(ps -axo comm= 2>/dev/null | grep -m1 'Antigravity\.app/Contents/MacOS/Antigravity$' || true)"
    if [ -n "$proc_path" ]; then
        candidate="$(normalize_app_bundle "$proc_path")"
        if is_valid_app_bundle "$candidate"; then
            printf '%s' "$candidate"
            return 0
        fi
    fi

    # 4. Поиск через Spotlight
    if command -v mdfind >/dev/null 2>&1; then
        local spotlight_path=""
        spotlight_path="$(mdfind "kMDItemCFBundleIdentifier == 'com.google.antigravity'" 2>/dev/null | head -n 1 || true)"
        if [ -n "$spotlight_path" ]; then
            candidate="$(normalize_app_bundle "$spotlight_path")"
            if is_valid_app_bundle "$candidate"; then
                printf '%s' "$candidate"
                return 0
            fi
        fi
    fi

    return 1
}

APP_BUNDLE="$(find_app_bundle || true)"

if [ -n "$REQUESTED_DIR" ] && [ "$APP_BUNDLE" != "$(normalize_app_bundle "$REQUESTED_DIR")" ]; then
    printf "${C_YELLOW}[!] Antigravity.app не найден по пути: %s${C_RESET}\n" "$REQUESTED_DIR"
fi

if [ -z "$APP_BUNDLE" ]; then
    printf "${C_YELLOW}[!] Не удалось найти Antigravity.app автоматически.${C_RESET}\n"
    printf "${C_GRAY}    Обычно приложение находится в /Applications/Antigravity.app${C_RESET}\n"
    if [ -t 0 ]; then
        printf "Введите путь к Antigravity.app: "
        read -r user_path
        APP_BUNDLE="$(normalize_app_bundle "$user_path")"
    fi
    if ! is_valid_app_bundle "$APP_BUNDLE"; then
        printf "${C_RED}[-] Ошибка: Antigravity.app не найден (%s). Прерывание.${C_RESET}\n" "${APP_BUNDLE:-пусто}"
        exit 1
    fi
fi

printf "${C_GREEN}[+] Найден Antigravity: %s${C_RESET}\n" "$APP_BUNDLE"
if [ -f "$APP_BUNDLE/Contents/MacOS/Antigravity" ]; then
    printf "${C_CYAN}[*] Исполняемый файл приложения: %s${C_RESET}\n" "$(/usr/bin/file "$APP_BUNDLE/Contents/MacOS/Antigravity" 2>&1)"
fi

# 2. Определение режима работы
if [ "$INSTALL_MODE" = false ] && [ "$UNINSTALL_MODE" = false ]; then
    if [ ! -t 0 ]; then
        # Запуск через конвейер (curl ... | bash) — автоматическая установка
        INSTALL_MODE=true
    else
        echo ""
        printf "${C_YELLOW}Выберите действие:${C_RESET}\n"
        printf "${C_WHITE} [1] Установить русификацию (Рекомендуется)${C_RESET}\n"
        echo "     • Полный перевод интерфейса, системного меню, Dock и настроек."
        echo "     • Проекты, чаты, профиль и ключи API остаются нетронутыми."
        echo "     • Создаётся резервная копия оригинальных файлов и подписи."
        echo ""
        printf "${C_WHITE} [2] Удалить русификацию (Восстановить официальный оригинал)${C_RESET}\n"
        echo "     • Возвращает оригинальный app.asar и подпись Google."
        echo ""
        printf "${C_GRAY} [0] Отмена${C_RESET}\n"
        echo ""
        printf "Введите номер действия [1]: "
        read -r choice
        case "$choice" in
            2) UNINSTALL_MODE=true ;;
            0)
                printf "${C_YELLOW}[*] Отменено пользователем.${C_RESET}\n"
                exit 0
                ;;
            *) INSTALL_MODE=true ;;
        esac
    fi
fi

CONTENTS_DIR="$APP_BUNDLE/Contents"
RESOURCES_DIR="$CONTENTS_DIR/Resources"
INFO_PLIST="$CONTENTS_DIR/Info.plist"
MAIN_BIN="$CONTENTS_DIR/MacOS/Antigravity"
CODE_RESOURCES="$CONTENTS_DIR/_CodeSignature/CodeResources"

TARGET_ASAR="$RESOURCES_DIR/app.asar"
BACKUP_DIR="$RESOURCES_DIR/.antigravity_ru_backup"
LEGACY_BACKUP_ASAR="$RESOURCES_DIR/app.asar.original_backup"
TARGET_BUNDLE="$RESOURCES_DIR/web_bundle_ru"

# Проверка прав записи в бандл приложения
ensure_write_access() {
    if [ -w "$CONTENTS_DIR" ] && [ -w "$RESOURCES_DIR" ] && [ -w "$INFO_PLIST" ]; then
        SUDO_CMD=""
        return 0
    fi
    if [ "$(id -u)" -eq 0 ]; then
        SUDO_CMD=""
        return 0
    fi
    printf "${C_YELLOW}[*] Для изменения %s требуются права администратора (sudo)...${C_RESET}\n" "$APP_BUNDLE"
    if [ -t 0 ]; then
        sudo -v || { printf "${C_RED}[-] Не удалось получить права администратора.${C_RESET}\n"; exit 1; }
    elif [ -e /dev/tty ]; then
        sudo -v </dev/tty || { printf "${C_RED}[-] Не удалось получить права администратора.${C_RESET}\n"; exit 1; }
    else
        printf "${C_RED}[-] Ошибка: нет прав записи в %s и недоступен интерактивный ввод пароля sudo.${C_RESET}\n" "$APP_BUNDLE"
        exit 1
    fi
    SUDO_CMD="sudo"
}

run_priv() {
    if [ -n "$SUDO_CMD" ]; then
        sudo "$@"
    else
        "$@"
    fi
}

stop_antigravity() {
    if [ "$NO_KILL" = true ]; then
        printf "${C_GRAY}[*] Параметр --no-kill: пропуск закрытия процессов Antigravity.${C_RESET}\n"
        return 0
    fi
    if pgrep -x "Antigravity" >/dev/null 2>&1; then
        printf "${C_YELLOW}[*] Закрытие запущенных процессов Antigravity...${C_RESET}\n"
        osascript -e 'tell application "Antigravity" to quit' >/dev/null 2>&1 || true
        local timeout=10
        while pgrep -x "Antigravity" >/dev/null 2>&1 && [ "$timeout" -gt 0 ]; do
            sleep 0.5
            timeout=$((timeout - 1))
        done
        if pgrep -x "Antigravity" >/dev/null 2>&1; then
            pkill -9 -x "Antigravity" >/dev/null 2>&1 || true
            sleep 1
        fi
    fi
    if pgrep -x "Antigravity" >/dev/null 2>&1; then
        printf "${C_RED}[-] Antigravity не закрылся. Установка отменена, закройте приложение вручную и повторите запуск.${C_RESET}\n"
        return 1
    fi
}

# --- РЕЖИМ УДАЛЕНИЯ (ВОССТАНОВЛЕНИЕ ОРИГИНАЛА) ---
if [ "$UNINSTALL_MODE" = true ]; then
    echo ""
    printf "${C_CYAN}[*] Восстановление оригинальной версии от Google...${C_RESET}\n"
    ensure_write_access
    if ! stop_antigravity; then
        exit 1
    fi

    restored=false
    if [ -f "$BACKUP_DIR/app.asar" ]; then
        if ! run_priv cp -pf "$BACKUP_DIR/app.asar" "$TARGET_ASAR" || ! run_priv cmp -s "$BACKUP_DIR/app.asar" "$TARGET_ASAR"; then
            printf "${C_RED}[-] Не удалось восстановить и проверить app.asar. Резервная копия сохранена.${C_RESET}\n"
            exit 1
        fi
        if [ -f "$BACKUP_DIR/Info.plist" ] && ! run_priv cp -pf "$BACKUP_DIR/Info.plist" "$INFO_PLIST"; then
            printf "${C_RED}[-] Не удалось восстановить Info.plist. Резервная копия сохранена.${C_RESET}\n"
            exit 1
        fi
        if [ -f "$BACKUP_DIR/Antigravity" ] && ! run_priv cp -pf "$BACKUP_DIR/Antigravity" "$MAIN_BIN"; then
            printf "${C_RED}[-] Не удалось восстановить исполняемый файл приложения. Резервная копия сохранена.${C_RESET}\n"
            exit 1
        fi
        if [ -f "$BACKUP_DIR/CodeResources" ]; then
            if ! run_priv mkdir -p "$CONTENTS_DIR/_CodeSignature" || ! run_priv cp -pf "$BACKUP_DIR/CodeResources" "$CODE_RESOURCES"; then
                printf "${C_RED}[-] Не удалось восстановить CodeResources. Резервная копия сохранена.${C_RESET}\n"
                exit 1
            fi
        fi
        restored=true
        printf "${C_GREEN}[+] Оригинальный app.asar и подпись Apple/Google полностью восстановлены.${C_RESET}\n"
    elif [ -f "$LEGACY_BACKUP_ASAR" ]; then
        if ! run_priv cp -pf "$LEGACY_BACKUP_ASAR" "$TARGET_ASAR" || ! run_priv cmp -s "$LEGACY_BACKUP_ASAR" "$TARGET_ASAR"; then
            printf "${C_RED}[-] Не удалось восстановить и проверить app.asar из старой резервной копии.${C_RESET}\n"
            exit 1
        fi
        restored=true
        printf "${C_GREEN}[+] Оригинальный app.asar восстановлен из резервной копии.${C_RESET}\n"
    else
        printf "${C_RED}[-] Резервная копия app.asar не найдена. Ничего не удалено; откат не выполнен.${C_RESET}\n"
        exit 1
    fi

    if [ -d "$TARGET_BUNDLE" ]; then
        if ! run_priv rm -rf "$TARGET_BUNDLE" || [ -e "$TARGET_BUNDLE" ]; then
            printf "${C_RED}[-] Не удалось удалить web_bundle_ru.${C_RESET}\n"
            exit 1
        fi
        printf "${C_GREEN}[+] Каталог web_bundle_ru удалён.${C_RESET}\n"
    fi

    if [ "$restored" = true ] && command -v codesign >/dev/null 2>&1; then
        if ! run_priv codesign --verify --deep --strict "$APP_BUNDLE"; then
            printf "${C_RED}[-] Файлы восстановлены, но проверка подписи не прошла. Откат не подтверждён.${C_RESET}\n"
            exit 1
        fi
        printf "${C_GREEN}[+] Проверка цифровой подписи пройдена.${C_RESET}\n"
    fi

    if [ -d "$BACKUP_DIR" ] && ! run_priv rm -rf "$BACKUP_DIR"; then
        printf "${C_YELLOW}[!] Оригинал восстановлен, но не удалось удалить резервную копию.${C_RESET}\n"
    fi
    echo ""
    printf "${C_GREEN}==========================================================${C_RESET}\n"
    printf "${C_GREEN}  Оригинальные файлы Antigravity восстановлены и проверены. ${C_RESET}\n"
    printf "${C_GREEN}==========================================================${C_RESET}\n"
    exit 0
fi

# --- РЕЖИМ УСТАНОВКИ ---
echo ""
printf "${C_CYAN}[*] Подготовка к установке русификатора...${C_RESET}\n"

# Чтение версии установленного приложения до загрузки файлов
APP_VERSION="$(/usr/libexec/PlistBuddy -c "Print :CFBundleShortVersionString" "$INFO_PLIST" 2>/dev/null || true)"
if [ -z "$APP_VERSION" ]; then
    printf "${C_RED}[-] Не удалось определить версию Antigravity из Info.plist.${C_RESET}\n"
    exit 1
fi
printf "${C_CYAN}[*] Версия установленного приложения: %s${C_RESET}\n" "$APP_VERSION"

CHOSEN_VERSION=""
for v in "${SUPPORTED_VERSIONS[@]}"; do
    if [ "$v" = "$APP_VERSION" ]; then
        CHOSEN_VERSION="$v"
        break
    fi
done

if [ -z "$CHOSEN_VERSION" ]; then
    printf "${C_YELLOW}[!] У вас Antigravity %s, а русификатор поддерживает версии: %s.${C_RESET}\n" "$APP_VERSION" "${SUPPORTED_VERSIONS[*]}"
    if [ "$FORCE" = false ]; then
        printf "${C_RED}[-] Установка отменена: файлы от другой версии могут сломать приложение.${C_RESET}\n"
        printf "${C_WHITE}    Скопируйте команду целиком, вставьте её в Терминал и нажмите Enter:${C_RESET}\n"
        printf "${C_GRAY}    curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash -s -- --force${C_RESET}\n"
        printf "${C_YELLOW}    Будет установлен самый новый набор; при несовпадении версий приложение может работать неправильно.${C_RESET}\n"
        exit 1
    fi
    CHOSEN_VERSION="${SUPPORTED_VERSIONS[${#SUPPORTED_VERSIONS[@]}-1]}"
    printf "${C_YELLOW}[*] Параметр --force: устанавливается набор для %s (самый новый доступный).${C_RESET}\n" "$CHOSEN_VERSION"
fi
printf "${C_CYAN}[*] Выбран набор локализации: %s${C_RESET}\n" "$CHOSEN_VERSION"

# Поиск локальных ресурсов или загрузка с GitHub
SOURCE_DIR=""
SCRIPT_PATH="${BASH_SOURCE[0]:-}"
if [ -n "$SCRIPT_PATH" ] && [ -f "$SCRIPT_PATH" ]; then
    SCRIPT_DIR="$(cd "$(dirname "$SCRIPT_PATH")" && pwd)"
    if [ -f "$SCRIPT_DIR/resources/$CHOSEN_VERSION/app.asar" ]; then
        SOURCE_DIR="$SCRIPT_DIR"
    fi
fi
if [ -z "$SOURCE_DIR" ] && [ -f "$PWD/resources/$CHOSEN_VERSION/app.asar" ]; then
    SOURCE_DIR="$PWD"
fi

if [ -z "$SOURCE_DIR" ]; then
    printf "${C_CYAN}[*] Загрузка актуальных файлов локализации с GitHub...${C_RESET}\n"
    RELEASE_URL="https://github.com/SPIDIKSY/antigravity-ru/releases/download/v${CHOSEN_VERSION}/antigravity-ru-${CHOSEN_VERSION}.zip"
    FALLBACK_ZIP_URL="https://github.com/SPIDIKSY/antigravity-ru/archive/refs/heads/main.zip"
    TEMP_DIR="$(mktemp -d /tmp/antigravity_ru_XXXXXX)"
    TEMP_ZIP="${TEMP_DIR}.zip"

    printf "${C_GRAY}[*] Загрузка пакета v%s из GitHub Releases...${C_RESET}\n" "$CHOSEN_VERSION"
    printf "${C_GRAY}    URL: %s${C_RESET}\n" "$RELEASE_URL"
    if ! curl -fsSL "$RELEASE_URL" -o "$TEMP_ZIP" 2>/dev/null; then
        printf "${C_YELLOW}[!] Пакет релиза v%s не найден, загрузка полного репозитория...${C_RESET}\n" "$CHOSEN_VERSION"
        if ! curl -fsSL "$FALLBACK_ZIP_URL" -o "$TEMP_ZIP"; then
            printf "${C_RED}[-] Ошибка загрузки архива с GitHub.${C_RESET}\n"
            exit 1
        fi
    fi

    if ! unzip -q "$TEMP_ZIP" -d "$TEMP_DIR"; then
        printf "${C_RED}[-] Ошибка распаковки загруженного архива.${C_RESET}\n"
        exit 1
    fi

    if [ -f "$TEMP_DIR/resources/$CHOSEN_VERSION/app.asar" ]; then
        SOURCE_DIR="$TEMP_DIR"
    else
        for d in "$TEMP_DIR"/*; do
            if [ -d "$d" ] && [ -f "$d/resources/$CHOSEN_VERSION/app.asar" ]; then
                SOURCE_DIR="$d"
                break
            fi
        done
    fi

    if [ -z "$SOURCE_DIR" ] || [ ! -f "$SOURCE_DIR/resources/$CHOSEN_VERSION/app.asar" ]; then
        printf "${C_RED}[-] Не удалось обнаружить ресурсы для версии %s в загруженном архиве.${C_RESET}\n" "$CHOSEN_VERSION"
        exit 1
    fi
    printf "${C_GREEN}[+] Файлы успешно загружены.${C_RESET}\n"
fi

printf "${C_YELLOW}[*] macOS может запросить разрешение для Terminal управлять другими приложениями.${C_RESET}\n"
printf "${C_GRAY}    Разрешите доступ в системном запросе. Если установка заблокирована: Настройки системы > Конфиденциальность и безопасность > Управление приложениями > Terminal.${C_RESET}\n"
printf "${C_GRAY}    Может понадобиться пароль администратора Mac для sudo; вводимые символы не отображаются.${C_RESET}\n"

ensure_write_access
if ! stop_antigravity; then
    exit 1
fi

SOURCE_ASAR="$SOURCE_DIR/resources/$CHOSEN_VERSION/app.asar"
SOURCE_BUNDLE="$SOURCE_DIR/resources/$CHOSEN_VERSION/web_bundle_ru"
if [ ! -s "$SOURCE_ASAR" ] || [ ! -r "$SOURCE_ASAR" ] || [ ! -d "$SOURCE_BUNDLE" ] || [ ! -r "$SOURCE_BUNDLE/index.html" ] || [ ! -r "$SOURCE_BUNDLE/main.js" ] || [ ! -r "$SOURCE_BUNDLE/i18n-ru.js" ]; then
    printf "${C_RED}[-] В архиве отсутствуют читаемые файлы русификации для версии %s. Установка отменена.\n" "$CHOSEN_VERSION"
    exit 1
fi
if ! LC_ALL=C grep -F -q -- "--web_bundle_path=" "$SOURCE_ASAR" || ! LC_ALL=C grep -F -q "web_bundle_ru" "$SOURCE_ASAR"; then
    printf "${C_RED}[-] app.asar в пакете не содержит подключения web_bundle_ru. Этот пакет не подготовлен для русификации.${C_RESET}\n"
    exit 1
fi
SOURCE_ASAR_SHA256="$(/usr/bin/shasum -a 256 "$SOURCE_ASAR" | awk '{print $1}')"
if [ "${#SOURCE_ASAR_SHA256}" -ne 64 ]; then
    printf "${C_RED}[-] Не удалось получить SHA-256 app.asar из пакета.${C_RESET}\n"
    exit 1
fi
printf "${C_GREEN}[+] Пакет содержит подключение --web_bundle_path и файлы интерфейса.${C_RESET}\n"
printf "${C_CYAN}[*] Источник файлов: %s${C_RESET}\n" "$SOURCE_DIR"
printf "${C_CYAN}[*] SHA-256 app.asar из пакета: %s${C_RESET}\n" "$SOURCE_ASAR_SHA256"

# Подготовить оба ресурса рядом с приложением до замены установленных файлов.
INSTALL_STAGE="$RESOURCES_DIR/.antigravity_ru_stage_$$"
if ! run_priv mkdir -p "$INSTALL_STAGE"; then
    printf "${C_RED}[-] Не удалось создать временную папку установки.\n"
    exit 1
fi
if ! run_priv cp -pf "$INFO_PLIST" "$INSTALL_STAGE/Info.plist.previous" || { [ -f "$CODE_RESOURCES" ] && ! run_priv cp -pf "$CODE_RESOURCES" "$INSTALL_STAGE/CodeResources.previous"; }; then
    printf "${C_RED}[-] Не удалось сохранить файлы подписи для безопасного отката. Установка остановлена.\n"
    exit 1
fi
if ! run_priv cp -R "$SOURCE_BUNDLE" "$INSTALL_STAGE/web_bundle_ru" || ! run_priv cp -f "$SOURCE_ASAR" "$INSTALL_STAGE/app.asar"; then
    printf "${C_RED}[-] Не удалось подготовить файлы установки в папке приложения. Проверьте свободное место и права доступа.\n"
    exit 1
fi
if ! run_priv test -s "$INSTALL_STAGE/app.asar" || ! run_priv test -r "$INSTALL_STAGE/web_bundle_ru/index.html" || ! run_priv test -r "$INSTALL_STAGE/web_bundle_ru/main.js" || ! run_priv test -r "$INSTALL_STAGE/web_bundle_ru/i18n-ru.js"; then
    printf "${C_RED}[-] Подготовленные файлы неполные или недоступны для чтения. Установка отменена.\n"
    exit 1
fi
if ! run_priv cmp -s "$SOURCE_ASAR" "$INSTALL_STAGE/app.asar" || ! run_priv diff -qr "$SOURCE_BUNDLE" "$INSTALL_STAGE/web_bundle_ru"; then
    printf "${C_RED}[-] Проверка временных копий не прошла: они отличаются от файлов пакета.${C_RESET}\n"
    exit 1
fi
printf "${C_GREEN}[+] Проверка временных копий пройдена.${C_RESET}\n"

ROLLBACK_ACTIVE=true

# 1. Резервная копия оригинального ядра и подписи Google
IS_CLEAN=false
if [ -f "$TARGET_ASAR" ] && ! LC_ALL=C grep -F -q "web_bundle_ru" "$TARGET_ASAR"; then
    IS_CLEAN=true
fi

if [ "$IS_CLEAN" = true ]; then
    printf "${C_CYAN}[*] Обнаружен чистый оригинальный app.asar, сохранение резервной копии...${C_RESET}\n"
    if ! run_priv mkdir -p "$BACKUP_DIR" || ! run_priv cp -pf "$TARGET_ASAR" "$BACKUP_DIR/app.asar" || ! run_priv cp -pf "$INFO_PLIST" "$BACKUP_DIR/Info.plist"; then
        printf "${C_RED}[-] Не удалось создать резервную копию ядра и Info.plist. Установка остановлена.${C_RESET}\n"
        exit 1
    fi
    if ! run_priv cmp -s "$TARGET_ASAR" "$BACKUP_DIR/app.asar"; then
        printf "${C_RED}[-] Резервная копия app.asar не совпадает с оригиналом. Установка остановлена.${C_RESET}\n"
        exit 1
    fi
    if [ -f "$MAIN_BIN" ] && ! run_priv cp -pf "$MAIN_BIN" "$BACKUP_DIR/Antigravity"; then
        printf "${C_RED}[-] Не удалось сохранить исполняемый файл в резервную копию. Установка остановлена.${C_RESET}\n"
        exit 1
    fi
    if [ -f "$CODE_RESOURCES" ] && ! run_priv cp -pf "$CODE_RESOURCES" "$BACKUP_DIR/CodeResources"; then
        printf "${C_RED}[-] Не удалось сохранить CodeResources в резервную копию. Установка остановлена.${C_RESET}\n"
        exit 1
    fi
    printf "${C_GREEN}[+] Резервная копия сохранена в .antigravity_ru_backup${C_RESET}\n"
elif [ -f "$BACKUP_DIR/app.asar" ] || [ -f "$LEGACY_BACKUP_ASAR" ]; then
    printf "${C_GRAY}[*] Резервная копия уже существует.${C_RESET}\n"
else
    printf "${C_YELLOW}[!] Внимание: текущий app.asar уже модифицирован, а резервная копия отсутствует. Откат будет невозможен.${C_RESET}\n"
fi

# 2. Поменять языковой бандл и ядро только после проверки обеих копий.
printf "${C_CYAN}[*] Установка файлов русификации (версия %s)...${C_RESET}\n" "$CHOSEN_VERSION"
if [ -e "$TARGET_BUNDLE" ]; then
    if ! run_priv mv "$TARGET_BUNDLE" "$INSTALL_STAGE/web_bundle_ru.previous"; then
        printf "${C_RED}[-] Не удалось сохранить текущий языковой бандл. Установка отменена.\n"
        exit 1
    fi
    OLD_BUNDLE_SAVED=true
fi
if [ -e "$TARGET_ASAR" ]; then
    if ! run_priv mv "$TARGET_ASAR" "$INSTALL_STAGE/app.asar.previous"; then
        printf "${C_RED}[-] Не удалось сохранить текущий app.asar. Установка отменена.\n"
        exit 1
    fi
    OLD_ASAR_SAVED=true
fi
if ! run_priv mv "$INSTALL_STAGE/web_bundle_ru" "$TARGET_BUNDLE"; then
    printf "${C_RED}[-] Не удалось установить web_bundle_ru. Предыдущие файлы будут восстановлены.\n"
    exit 1
fi
NEW_BUNDLE_INSTALLED=true
if ! run_priv mv "$INSTALL_STAGE/app.asar" "$TARGET_ASAR"; then
    printf "${C_RED}[-] Не удалось установить app.asar. Предыдущие файлы будут восстановлены.\n"
    exit 1
fi
NEW_ASAR_INSTALLED=true

if ! run_priv test -s "$TARGET_ASAR" || ! run_priv test -r "$TARGET_BUNDLE/index.html" || ! run_priv test -r "$TARGET_BUNDLE/main.js" || ! run_priv test -r "$TARGET_BUNDLE/i18n-ru.js"; then
    printf "${C_RED}[-] После установки файлы не прошли проверку чтения. Предыдущие файлы будут восстановлены.\n"
    exit 1
fi
if ! run_priv cmp -s "$SOURCE_ASAR" "$TARGET_ASAR" || ! run_priv diff -qr "$SOURCE_BUNDLE" "$TARGET_BUNDLE" || ! LC_ALL=C grep -F -q -- "--web_bundle_path=" "$TARGET_ASAR" || ! LC_ALL=C grep -F -q "web_bundle_ru" "$TARGET_ASAR"; then
    printf "${C_RED}[-] Проверка установленных файлов не прошла: файлы не совпадают с пакетом или подключение web_bundle_ru отсутствует.${C_RESET}\n"
    exit 1
fi
printf "${C_GREEN}[+] Проверка установленных файлов пройдена: содержимое совпадает с пакетом.${C_RESET}\n"
printf "${C_CYAN}[*] SHA-256 установленного app.asar: %s${C_RESET}\n" "$(/usr/bin/shasum -a 256 "$TARGET_ASAR" | awk '{print $1}')"

# 4. Обновление ElectronAsarIntegrity в Info.plist (SHA-256 JSON-заголовка app.asar)
if /usr/libexec/PlistBuddy -c "Print :ElectronAsarIntegrity:Resources/app.asar:hash" "$INFO_PLIST" >/dev/null 2>&1; then
    ASAR_HEADER_HASH="$(/usr/bin/perl -e '
        open(my $fh, "<:raw", $ARGV[0]) or die $!;
        read($fh, my $hdr, 16) == 16 or die;
        my ($u1, $s1, $u2, $jlen) = unpack("V4", $hdr);
        read($fh, my $json, $jlen) == $jlen or die;
        print $json;
    ' "$TARGET_ASAR" | /usr/bin/shasum -a 256 | awk '{print $1}')"
    case "$ASAR_HEADER_HASH" in
        ""|*[!0-9a-fA-F]*)
            printf "${C_RED}[-] Не удалось вычислить SHA-256 заголовка app.asar. Установка не подтверждена.${C_RESET}\n"
            exit 1
            ;;
    esac
    if [ "${#ASAR_HEADER_HASH}" -ne 64 ]; then
        printf "${C_RED}[-] Получен некорректный SHA-256 заголовка app.asar. Установка не подтверждена.${C_RESET}\n"
        exit 1
    fi
    if ! run_priv /usr/libexec/PlistBuddy -c "Set :ElectronAsarIntegrity:Resources/app.asar:hash $ASAR_HEADER_HASH" "$INFO_PLIST"; then
        printf "${C_RED}[-] Не удалось обновить ElectronAsarIntegrity в Info.plist. Установка не подтверждена.${C_RESET}\n"
        exit 1
    fi
    if ! /usr/libexec/PlistBuddy -c "Print :ElectronAsarIntegrity:Resources/app.asar:hash" "$INFO_PLIST" | LC_ALL=C grep -F -q "$ASAR_HEADER_HASH"; then
        printf "${C_RED}[-] Проверка ElectronAsarIntegrity в Info.plist не прошла. Установка не подтверждена.${C_RESET}\n"
        exit 1
    fi
    printf "${C_GREEN}[+] ElectronAsarIntegrity обновлена и проверена.${C_RESET}\n"
else
    printf "${C_GRAY}[*] ElectronAsarIntegrity в Info.plist отсутствует; отдельное обновление хеша не требуется.${C_RESET}\n"
fi

# 5. Снятие карантина (если был) и переподпись бандла ad-hoc с сохранением entitlements
printf "${C_CYAN}[*] Обновление цифровой подписи macOS (с сохранением прав доступа)...${C_RESET}\n"
run_priv xattr -dr com.apple.quarantine "$APP_BUNDLE" >/dev/null 2>&1 || true
if ! run_priv codesign --force --sign - --preserve-metadata=entitlements "$APP_BUNDLE"; then
    printf "${C_RED}[-] Не удалось переподписать приложение. Установка не подтверждена.${C_RESET}\n"
    exit 1
fi

if ! run_priv codesign --verify --deep --strict "$APP_BUNDLE"; then
    printf "${C_RED}[-] Проверка подписи не прошла. Файлы скопированы, но установку нельзя считать подтверждённой.${C_RESET}\n"
    exit 1
fi
printf "${C_GREEN}[+] Проверка подписи приложения пройдена.${C_RESET}\n"

ROLLBACK_ACTIVE=false
if ! run_priv rm -rf "$INSTALL_STAGE"; then
    printf "${C_RED}[-] Не удалось удалить временные файлы установки.\n"
    exit 1
fi
INSTALL_STAGE=""

if [ "$NO_KILL" = true ]; then
    printf "${C_YELLOW}[!] Antigravity не перезапущен из-за параметра --no-kill. Откройте его вручную после закрытия старого окна.${C_RESET}\n"
else
    printf "${C_CYAN}[*] Запуск установленной копии Antigravity: %s${C_RESET}\n" "$APP_BUNDLE"
    if ! open "$APP_BUNDLE"; then
        printf "${C_RED}[-] Файлы установлены, но macOS не смогла открыть Antigravity из указанной папки.${C_RESET}\n"
        exit 1
    fi
    printf "${C_GREEN}[+] Запрос на запуск установленной копии отправлен macOS.${C_RESET}\n"
fi

echo ""
printf "${C_GREEN}==========================================================${C_RESET}\n"
printf "${C_GREEN}  Файлы перевода (набор v%s) скопированы и проверены.  ${C_RESET}\n" "$CHOSEN_VERSION"
printf "${C_GREEN}==========================================================${C_RESET}\n"
printf "${C_WHITE}• Все ваши проекты, чаты, сессии и ключи полностью сохранены.${C_RESET}\n"
printf "${C_WHITE}• Проверьте язык в открывшемся окне Antigravity.${C_RESET}\n"
printf "${C_GRAY}• Для отката запустите скрипт с параметром --uninstall${C_RESET}\n"
if [ -n "$LOG_FILE" ]; then
    printf "${C_GRAY}• Если перевод не появился, отправьте журнал: %s${C_RESET}\n" "$LOG_FILE"
fi
echo ""
