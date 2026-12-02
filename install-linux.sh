#!/usr/bin/env bash
# Antigravity 2.0 — Установщик русской локализации для Linux (Open Source)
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
  ./install-linux.sh [параметры]

Параметры:
  --install, -Install       Установить русификацию
  --uninstall, -Uninstall   Удалить русификацию и вернуть оригинал
  --no-kill, -NoKill        Не закрывать запущенный Antigravity автоматически
  --force, -Force           Установить самый новый набор, даже если версия приложения не совпадает
  --app-dir, -AppDir <путь> Путь к папке с Antigravity (где лежит antigravity и resources/)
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
printf "${C_GREEN}    Antigravity 2.0 (Linux) - Русская локализация (RU)    ${C_RESET}\n"
printf "${C_GRAY}     Репозиторий: https://github.com/SPIDIKSY/antigravity-ru${C_RESET}\n"
printf "${C_CYAN}==========================================================${C_RESET}\n\n"

OS_NAME="$(uname -s)"
if [ "$OS_NAME" != "Linux" ]; then
    printf "${C_RED}[-] Ошибка: этот скрипт предназначен только для Linux (обнаружено: %s).${C_RESET}\n" "$OS_NAME"
    printf "    Для macOS используйте install.sh, для Windows — install.ps1.\n"
    exit 1
fi

LOG_DIR="${XDG_STATE_HOME:-${HOME:-/tmp}/.local/state}/antigravity-ru"
LOG_FILE="$LOG_DIR/antigravity-ru-install-$(date +%Y%m%d-%H%M%S).log"
if ! mkdir -p "$LOG_DIR" 2>/dev/null || ! (umask 077; : > "$LOG_FILE"); then
    LOG_FILE="/tmp/antigravity-ru-install-$(date +%Y%m%d-%H%M%S).log"
    if ! (umask 077; : > "$LOG_FILE") 2>/dev/null; then
        LOG_FILE=""
        printf "${C_YELLOW}[!] Не удалось создать файл журнала; вывод останется только в терминале.${C_RESET}\n"
    fi
fi
if [ -n "$LOG_FILE" ]; then
    exec > >(tee -a "$LOG_FILE") 2>&1
    printf "${C_CYAN}[*] Журнал установки: %s${C_RESET}\n" "$LOG_FILE"
fi
printf "${C_CYAN}[*] Архитектура Linux: %s${C_RESET}\n" "$(uname -m)"

calc_sha256() {
    local file="$1"
    if command -v sha256sum >/dev/null 2>&1; then
        sha256sum "$file" | awk '{print $1}'
    elif command -v shasum >/dev/null 2>&1; then
        shasum -a 256 "$file" | awk '{print $1}'
    elif command -v openssl >/dev/null 2>&1; then
        openssl dgst -sha256 "$file" | awk '{print $NF}'
    else
        return 1
    fi
}

download_file() {
    local url="$1"
    local out="$2"
    if command -v curl >/dev/null 2>&1; then
        curl -fsSL "$url" -o "$out" 2>/dev/null
    elif command -v wget >/dev/null 2>&1; then
        wget -qO "$out" "$url" 2>/dev/null
    else
        printf "${C_RED}[-] Ошибка: не найден curl или wget для скачивания файлов.${C_RESET}\n"
        return 1
    fi
}

extract_zip() {
    local zip_file="$1"
    local dest_dir="$2"
    if command -v unzip >/dev/null 2>&1; then
        unzip -q "$zip_file" -d "$dest_dir"
    elif command -v python3 >/dev/null 2>&1; then
        python3 -m zipfile -e "$zip_file" "$dest_dir"
    else
        printf "${C_RED}[-] Ошибка: не найден unzip (и python3) для распаковки архива.${C_RESET}\n"
        return 1
    fi
}

resolve_path() {
    local target="$1"
    if command -v readlink >/dev/null 2>&1; then
        readlink -f "$target" 2>/dev/null && return 0
    fi
    if command -v realpath >/dev/null 2>&1; then
        realpath "$target" 2>/dev/null && return 0
    fi
    printf '%s' "$target"
}

is_valid_app_dir() {
    local dir="$1"
    [ -n "$dir" ] && [ -d "$dir" ] && \
        [ -f "$dir/antigravity" ] && \
        [ -f "$dir/resources/app.asar" ]
}

normalize_app_dir() {
    local p="$1"
    p="${p#"${p%%[![:space:]]*}"}"
    p="${p%"${p##*[![:space:]]}"}"
    p="${p#\"}" ; p="${p%\"}"
    p="${p#\'}" ; p="${p%\'}"
    while [ "${#p}" -gt 1 ] && [ "${p%/}" != "$p" ]; do
        p="${p%/}"
    done

    case "$p" in
        */resources/bin/language_server) p="${p%/resources/bin/language_server}" ;;
        */resources/app.asar) p="${p%/resources/app.asar}" ;;
        */resources) p="${p%/resources}" ;;
        */antigravity) p="${p%/antigravity}" ;;
    esac

    if ! is_valid_app_dir "$p"; then
        local sub=""
        for sub in Antigravity-x64 Antigravity-arm64 Antigravity antigravity; do
            if is_valid_app_dir "$p/$sub"; then
                p="$p/$sub"
                break
            fi
        done
    fi
    printf '%s' "$p"
}

is_readonly_package() {
    case "$1" in
        /snap/*|/var/lib/snapd/*|/app/*) return 0 ;;
        *) return 1 ;;
    esac
}

find_app_dir() {
    local candidate=""

    # 1. Пользовательский путь --app-dir
    if [ -n "$REQUESTED_DIR" ]; then
        candidate="$(normalize_app_dir "$REQUESTED_DIR")"
        if is_valid_app_dir "$candidate"; then
            printf '%s' "$candidate"
            return 0
        fi
    fi

    # 2. Запущенный процесс Antigravity (через /proc/<pid>/exe)
    local exe_link="" exe_real=""
    for exe_link in /proc/[0-9]*/exe; do
        [ -e "$exe_link" ] || continue
        exe_real="$(readlink "$exe_link" 2>/dev/null || true)"
        case "$exe_real" in
            */antigravity)
                candidate="$(normalize_app_dir "$exe_real")"
                if is_valid_app_dir "$candidate"; then
                    printf '%s' "$candidate"
                    return 0
                fi
                ;;
        esac
    done

    # 3. Команда antigravity в PATH (симлинк или скрипт-обёртка)
    if command -v antigravity >/dev/null 2>&1; then
        local bin_path="" resolved=""
        bin_path="$(command -v antigravity)"
        resolved="$(resolve_path "$bin_path")"
        candidate="$(normalize_app_dir "$resolved")"
        if is_valid_app_dir "$candidate"; then
            printf '%s' "$candidate"
            return 0
        fi
        if [ -r "$resolved" ] && head -c 2 "$resolved" 2>/dev/null | grep -q '#!'; then
            local wrapped=""
            wrapped="$(grep -oE '/[^"'\''[:space:]]+/antigravity' "$resolved" 2>/dev/null | head -n 1 || true)"
            if [ -n "$wrapped" ]; then
                candidate="$(normalize_app_dir "$wrapped")"
                if is_valid_app_dir "$candidate"; then
                    printf '%s' "$candidate"
                    return 0
                fi
            fi
        fi
    fi

    # 4. Ярлыки .desktop в стандартных каталогах
    local desktop_dir="" desktop_file="" exec_line="" exec_bin=""
    for desktop_dir in "${XDG_DATA_HOME:-$HOME/.local/share}/applications" "/usr/local/share/applications" "/usr/share/applications"; do
        [ -d "$desktop_dir" ] || continue
        for desktop_file in "$desktop_dir"/*antigravity*.desktop "$desktop_dir"/*Antigravity*.desktop; do
            [ -f "$desktop_file" ] || continue
            exec_line="$(grep -m1 '^Exec=' "$desktop_file" 2>/dev/null || true)"
            exec_bin="${exec_line#Exec=}"
            exec_bin="${exec_bin#\"}"
            exec_bin="${exec_bin%%\"*}"
            exec_bin="${exec_bin%% *}"
            if [ -n "$exec_bin" ]; then
                candidate="$(normalize_app_dir "$(resolve_path "$exec_bin")")"
                if is_valid_app_dir "$candidate"; then
                    printf '%s' "$candidate"
                    return 0
                fi
            fi
        done
    done

    # 5. Стандартные папки установки и распаковки .tar.gz
    local dir=""
    for dir in \
        "/opt/antigravity" "/opt/Antigravity" "/opt/Antigravity-x64" "/opt/Antigravity-arm64" \
        "/usr/lib/antigravity" "/usr/local/antigravity" "/usr/share/antigravity" \
        "$HOME/Antigravity" "$HOME/antigravity" "$HOME/Antigravity-x64" "$HOME/Antigravity-arm64" \
        "$HOME/.local/opt/antigravity" "$HOME/.local/opt/Antigravity" \
        "$HOME/.local/share/antigravity" "$HOME/.local/share/Antigravity" \
        "$HOME/Applications/Antigravity" "$HOME/Applications/Antigravity-x64" "$HOME/Applications/Antigravity-arm64" \
        /opt/Antigravity* "$HOME"/Antigravity* "$HOME"/Downloads/Antigravity*; do
        [ -d "$dir" ] || continue
        candidate="$(normalize_app_dir "$dir")"
        if is_valid_app_dir "$candidate"; then
            printf '%s' "$candidate"
            return 0
        fi
    done

    return 1
}

APP_DIR="$(find_app_dir || true)"

if [ -n "$REQUESTED_DIR" ] && [ "$APP_DIR" != "$(normalize_app_dir "$REQUESTED_DIR")" ]; then
    printf "${C_YELLOW}[!] Antigravity не найден по пути: %s${C_RESET}\n" "$REQUESTED_DIR"
fi

if [ -z "$APP_DIR" ]; then
    printf "${C_YELLOW}[!] Не удалось найти Antigravity автоматически.${C_RESET}\n"
    printf "${C_GRAY}    Обычно это распакованная папка Antigravity-x64 / Antigravity-arm64 или /opt/antigravity${C_RESET}\n"
    if [ -t 0 ]; then
        printf "Введите путь к папке с Antigravity: "
        read -r user_path
        APP_DIR="$(normalize_app_dir "$user_path")"
    fi
    if ! is_valid_app_dir "$APP_DIR"; then
        printf "${C_RED}[-] Ошибка: папка Antigravity не найдена (%s). Прерывание.${C_RESET}\n" "${APP_DIR:-пусто}"
        printf "${C_GRAY}    Укажите путь вручную: --app-dir /путь/к/Antigravity-x64${C_RESET}\n"
        exit 1
    fi
fi

if is_readonly_package "$APP_DIR"; then
    printf "${C_RED}[-] Обнаружен пакет только для чтения (%s).${C_RESET}\n" "$APP_DIR"
    printf "    Snap/Flatpak не позволяют изменять файлы внутри контейнера.\n"
    printf "    Скачайте официальный архив .tar.gz с https://antigravity.google/download, распакуйте его и запустите установщик снова.\n"
    exit 1
fi

printf "${C_GREEN}[+] Найден Antigravity: %s${C_RESET}\n" "$APP_DIR"

# Выбор режима работы
if [ "$INSTALL_MODE" = false ] && [ "$UNINSTALL_MODE" = false ]; then
    if [ ! -t 0 ]; then
        INSTALL_MODE=true
    else
        echo ""
        printf "${C_YELLOW}Выберите действие:${C_RESET}\n"
        printf "${C_WHITE} [1] Установить русификацию (Рекомендуется)${C_RESET}\n"
        echo "     • Полный перевод интерфейса, системного меню, трея и настроек."
        echo "     • Проекты, чаты, профиль и ключи API остаются нетронутыми."
        echo "     • Создаётся резервная копия оригинального app.asar."
        echo ""
        printf "${C_WHITE} [2] Удалить русификацию (Восстановить официальный оригинал)${C_RESET}\n"
        echo "     • Возвращает оригинальный app.asar от Google."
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

MAIN_BIN="$APP_DIR/antigravity"
RESOURCES_DIR="$APP_DIR/resources"
TARGET_ASAR="$RESOURCES_DIR/app.asar"
BACKUP_DIR="$RESOURCES_DIR/.antigravity_ru_backup"
LEGACY_BACKUP_ASAR="$RESOURCES_DIR/app.asar.original_backup"
TARGET_BUNDLE="$RESOURCES_DIR/web_bundle_ru"

ensure_write_access() {
    if [ -w "$RESOURCES_DIR" ] && [ -w "$TARGET_ASAR" ]; then
        SUDO_CMD=""
        return 0
    fi
    if [ "$(id -u)" -eq 0 ]; then
        SUDO_CMD=""
        return 0
    fi
    printf "${C_YELLOW}[*] Для изменения %s требуются права администратора (sudo)...${C_RESET}\n" "$APP_DIR"
    if [ -t 0 ]; then
        sudo -v || { printf "${C_RED}[-] Не удалось получить права администратора.${C_RESET}\n"; exit 1; }
    elif [ -e /dev/tty ]; then
        sudo -v </dev/tty || { printf "${C_RED}[-] Не удалось получить права администратора.${C_RESET}\n"; exit 1; }
    else
        printf "${C_RED}[-] Ошибка: нет прав записи в %s и недоступен интерактивный ввод пароля sudo.${C_RESET}\n" "$APP_DIR"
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

find_running_pids() {
    local pid_list="" proc_dir="" pid="" exe_real=""
    for proc_dir in /proc/[0-9]*; do
        [ -d "$proc_dir" ] || continue
        pid="${proc_dir##*/}"
        [ "$pid" != "$$" ] || continue
        exe_real="$(readlink "$proc_dir/exe" 2>/dev/null || true)"
        if [ "$exe_real" = "$MAIN_BIN" ]; then
            pid_list="$pid_list $pid"
        fi
    done
    if [ -z "$pid_list" ] && command -v pgrep >/dev/null 2>&1; then
        pid_list="$(pgrep -x "antigravity" 2>/dev/null || true)"
    fi
    printf '%s' "$pid_list"
}

stop_antigravity() {
    if [ "$NO_KILL" = true ]; then
        printf "${C_GRAY}[*] Параметр --no-kill: пропуск закрытия процессов Antigravity.${C_RESET}\n"
        return 0
    fi
    local pids=""
    pids="$(find_running_pids)"
    if [ -n "$pids" ]; then
        printf "${C_YELLOW}[*] Закрытие запущенных процессов Antigravity...${C_RESET}\n"
        run_priv kill -TERM $pids >/dev/null 2>&1 || true
        local timeout=10
        while [ -n "$(find_running_pids)" ] && [ "$timeout" -gt 0 ]; do
            sleep 0.5
            timeout=$((timeout - 1))
        done
        pids="$(find_running_pids)"
        if [ -n "$pids" ]; then
            run_priv kill -KILL $pids >/dev/null 2>&1 || true
            sleep 1
        fi
    fi
    if [ -n "$(find_running_pids)" ]; then
        printf "${C_RED}[-] Antigravity не закрылся. Установка отменена, закройте приложение вручную и повторите запуск.${C_RESET}\n"
        return 1
    fi
}

# На Linux файл version рядом с бинарником содержит версию Electron (44.x),
# а реальная версия Antigravity хранится в package.json внутри app.asar.
read_asar_version() {
    local asar_file="$1"
    [ -r "$asar_file" ] || return 1

    if command -v python3 >/dev/null 2>&1; then
        python3 - "$asar_file" <<'PY' 2>/dev/null && return 0
import json, struct, sys
with open(sys.argv[1], 'rb') as f:
    _, header_size, _, json_len = struct.unpack('<4I', f.read(16))
    tree = json.loads(f.read(json_len).decode('utf-8'))
    pkg = tree['files']['package.json']
    f.seek(8 + header_size + int(pkg['offset']))
    data = json.loads(f.read(int(pkg['size'])).decode('utf-8'))
    print(data.get('version', ''))
PY
    fi

    if command -v node >/dev/null 2>&1; then
        node -e '
const fs = require("fs");
const fd = fs.openSync(process.argv[1], "r");
const hdr = Buffer.alloc(16);
fs.readSync(fd, hdr, 0, 16, 0);
const headerSize = hdr.readUInt32LE(4);
const jsonLen = hdr.readUInt32LE(12);
const jbuf = Buffer.alloc(jsonLen);
fs.readSync(fd, jbuf, 0, jsonLen, 16);
const pkg = JSON.parse(jbuf.toString("utf8")).files["package.json"];
const pbuf = Buffer.alloc(Number(pkg.size));
fs.readSync(fd, pbuf, 0, pbuf.length, 8 + headerSize + Number(pkg.offset));
fs.closeSync(fd);
process.stdout.write(JSON.parse(pbuf.toString("utf8")).version || "");
' "$asar_file" 2>/dev/null && return 0
    fi

    if command -v perl >/dev/null 2>&1; then
        perl -e '
open(my $fh, "<:raw", $ARGV[0]) or exit 1;
read($fh, my $hdr, 16) == 16 or exit 1;
my ($u1, $hsize, $u2, $jlen) = unpack("V4", $hdr);
read($fh, my $json, $jlen) == $jlen or exit 1;
if ($json =~ /"package\.json"\s*:\s*\{\s*"size"\s*:\s*(\d+)\s*,\s*"offset"\s*:\s*"(\d+)"/) {
    seek($fh, 8 + $hsize + $2, 0);
    read($fh, my $pkg, $1) == $1 or exit 1;
    if ($pkg =~ /"version"\s*:\s*"([^"]+)"/) { print $1; exit 0; }
}
exit 1;
' "$asar_file" 2>/dev/null && return 0
    fi

    LC_ALL=C tr -d '\n\r\t ' < "$asar_file" 2>/dev/null | \
        grep -a -oE '"productName":"Antigravity","version":"[0-9.]+"' | \
        head -n 1 | sed -E 's/.*"version":"([0-9.]+)".*/\1/'
}

# --- РЕЖИМ УДАЛЕНИЯ (ВОССТАНОВЛЕНИЕ ОРИГИНАЛА) ---
if [ "$UNINSTALL_MODE" = true ]; then
    echo ""
    printf "${C_CYAN}[*] Восстановление оригинальной версии от Google...${C_RESET}\n"
    ensure_write_access
    if ! stop_antigravity; then
        exit 1
    fi

    if [ -f "$BACKUP_DIR/app.asar" ]; then
        if ! run_priv cp -pf "$BACKUP_DIR/app.asar" "$TARGET_ASAR" || ! run_priv cmp -s "$BACKUP_DIR/app.asar" "$TARGET_ASAR"; then
            printf "${C_RED}[-] Не удалось восстановить и проверить app.asar. Резервная копия сохранена.${C_RESET}\n"
            exit 1
        fi
        run_priv chmod 644 "$TARGET_ASAR" 2>/dev/null || true
        printf "${C_GREEN}[+] Оригинальный app.asar полностью восстановлен.${C_RESET}\n"
    elif [ -f "$LEGACY_BACKUP_ASAR" ]; then
        if ! run_priv cp -pf "$LEGACY_BACKUP_ASAR" "$TARGET_ASAR" || ! run_priv cmp -s "$LEGACY_BACKUP_ASAR" "$TARGET_ASAR"; then
            printf "${C_RED}[-] Не удалось восстановить и проверить app.asar из старой резервной копии.${C_RESET}\n"
            exit 1
        fi
        run_priv chmod 644 "$TARGET_ASAR" 2>/dev/null || true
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

VERSION_SOURCE="$TARGET_ASAR"
if LC_ALL=C grep -F -q "web_bundle_ru" "$TARGET_ASAR" 2>/dev/null && [ -f "$BACKUP_DIR/app.asar" ]; then
    VERSION_SOURCE="$BACKUP_DIR/app.asar"
fi

APP_VERSION="$(read_asar_version "$VERSION_SOURCE" || true)"
if [ -z "$APP_VERSION" ]; then
    printf "${C_RED}[-] Не удалось определить версию Antigravity из resources/app.asar.${C_RESET}\n"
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
        printf "${C_WHITE}    Скопируйте команду целиком, вставьте её в терминал и нажмите Enter:${C_RESET}\n"
        printf "${C_GRAY}    curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install-linux.sh | bash -s -- --force${C_RESET}\n"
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
    if ! download_file "$RELEASE_URL" "$TEMP_ZIP"; then
        printf "${C_YELLOW}[!] Пакет релиза v%s не найден, загрузка полного репозитория...${C_RESET}\n" "$CHOSEN_VERSION"
        if ! download_file "$FALLBACK_ZIP_URL" "$TEMP_ZIP"; then
            printf "${C_RED}[-] Ошибка загрузки архива с GitHub.${C_RESET}\n"
            exit 1
        fi
    fi

    if ! extract_zip "$TEMP_ZIP" "$TEMP_DIR"; then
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
SOURCE_ASAR_SHA256="$(calc_sha256 "$SOURCE_ASAR" || true)"
if [ "${#SOURCE_ASAR_SHA256}" -ne 64 ]; then
    printf "${C_RED}[-] Не удалось получить SHA-256 app.asar из пакета.${C_RESET}\n"
    exit 1
fi
printf "${C_GREEN}[+] Пакет содержит подключение --web_bundle_path и файлы интерфейса.${C_RESET}\n"
printf "${C_CYAN}[*] Источник файлов: %s${C_RESET}\n" "$SOURCE_DIR"
printf "${C_CYAN}[*] SHA-256 app.asar из пакета: %s${C_RESET}\n" "$SOURCE_ASAR_SHA256"

# Подготовка копий рядом с приложением до замены рабочих файлов
INSTALL_STAGE="$RESOURCES_DIR/.antigravity_ru_stage_$$"
if ! run_priv mkdir -p "$INSTALL_STAGE"; then
    printf "${C_RED}[-] Не удалось создать временную папку установки.${C_RESET}\n"
    exit 1
fi
if ! run_priv cp -R "$SOURCE_BUNDLE" "$INSTALL_STAGE/web_bundle_ru" || ! run_priv cp -f "$SOURCE_ASAR" "$INSTALL_STAGE/app.asar"; then
    printf "${C_RED}[-] Не удалось подготовить файлы установки в папке приложения. Проверьте свободное место и права доступа.${C_RESET}\n"
    exit 1
fi
run_priv chmod 644 "$INSTALL_STAGE/app.asar" 2>/dev/null || true
run_priv chmod -R a+rX "$INSTALL_STAGE/web_bundle_ru" 2>/dev/null || true

if ! run_priv cmp -s "$SOURCE_ASAR" "$INSTALL_STAGE/app.asar" || ! run_priv diff -qr "$SOURCE_BUNDLE" "$INSTALL_STAGE/web_bundle_ru"; then
    printf "${C_RED}[-] Проверка временных копий не прошла: они отличаются от файлов пакета.${C_RESET}\n"
    exit 1
fi
printf "${C_GREEN}[+] Проверка временных копий пройдена.${C_RESET}\n"

ROLLBACK_ACTIVE=true

# 1. Резервная копия оригинального ядра Google
IS_CLEAN=false
if [ -f "$TARGET_ASAR" ] && ! LC_ALL=C grep -F -q "web_bundle_ru" "$TARGET_ASAR"; then
    IS_CLEAN=true
fi

if [ "$IS_CLEAN" = true ]; then
    printf "${C_CYAN}[*] Обнаружен чистый оригинальный app.asar, сохранение резервной копии...${C_RESET}\n"
    if ! run_priv mkdir -p "$BACKUP_DIR" || ! run_priv cp -pf "$TARGET_ASAR" "$BACKUP_DIR/app.asar"; then
        printf "${C_RED}[-] Не удалось создать резервную копию app.asar. Установка остановлена.${C_RESET}\n"
        exit 1
    fi
    if ! run_priv cmp -s "$TARGET_ASAR" "$BACKUP_DIR/app.asar"; then
        printf "${C_RED}[-] Резервная копия app.asar не совпадает с оригиналом. Установка остановлена.${C_RESET}\n"
        exit 1
    fi
    printf "${C_GREEN}[+] Резервная копия сохранена в resources/.antigravity_ru_backup${C_RESET}\n"
elif [ -f "$BACKUP_DIR/app.asar" ] || [ -f "$LEGACY_BACKUP_ASAR" ]; then
    printf "${C_GRAY}[*] Резервная копия уже существует.${C_RESET}\n"
else
    printf "${C_YELLOW}[!] Внимание: текущий app.asar уже модифицирован, а резервная копия отсутствует. Откат будет невозможен.${C_RESET}\n"
fi

# 2. Замена языкового бандла и ядра
printf "${C_CYAN}[*] Установка файлов русификации (версия %s)...${C_RESET}\n" "$CHOSEN_VERSION"
if [ -e "$TARGET_BUNDLE" ]; then
    if ! run_priv mv "$TARGET_BUNDLE" "$INSTALL_STAGE/web_bundle_ru.previous"; then
        printf "${C_RED}[-] Не удалось сохранить текущий языковой бандл. Установка отменена.${C_RESET}\n"
        exit 1
    fi
    OLD_BUNDLE_SAVED=true
fi
if [ -e "$TARGET_ASAR" ]; then
    if ! run_priv mv "$TARGET_ASAR" "$INSTALL_STAGE/app.asar.previous"; then
        printf "${C_RED}[-] Не удалось сохранить текущий app.asar. Установка отменена.${C_RESET}\n"
        exit 1
    fi
    OLD_ASAR_SAVED=true
fi
if ! run_priv mv "$INSTALL_STAGE/web_bundle_ru" "$TARGET_BUNDLE"; then
    printf "${C_RED}[-] Не удалось установить web_bundle_ru. Предыдущие файлы будут восстановлены.${C_RESET}\n"
    exit 1
fi
NEW_BUNDLE_INSTALLED=true
if ! run_priv mv "$INSTALL_STAGE/app.asar" "$TARGET_ASAR"; then
    printf "${C_RED}[-] Не удалось установить app.asar. Предыдущие файлы будут восстановлены.${C_RESET}\n"
    exit 1
fi
NEW_ASAR_INSTALLED=true

if ! run_priv cmp -s "$SOURCE_ASAR" "$TARGET_ASAR" || ! run_priv diff -qr "$SOURCE_BUNDLE" "$TARGET_BUNDLE"; then
    printf "${C_RED}[-] Проверка установленных файлов не прошла: файлы не совпадают с пакетом.${C_RESET}\n"
    exit 1
fi
printf "${C_GREEN}[+] Проверка установленных файлов пройдена: содержимое совпадает с пакетом.${C_RESET}\n"
printf "${C_CYAN}[*] SHA-256 установленного app.asar: %s${C_RESET}\n" "$(calc_sha256 "$TARGET_ASAR" || echo "не вычислен")"

ROLLBACK_ACTIVE=false
if ! run_priv rm -rf "$INSTALL_STAGE"; then
    printf "${C_RED}[-] Не удалось удалить временные файлы установки.${C_RESET}\n"
    exit 1
fi
INSTALL_STAGE=""

if [ "$NO_KILL" = true ]; then
    printf "${C_YELLOW}[!] Antigravity не перезапущен из-за параметра --no-kill. Запустите его вручную после закрытия старого окна.${C_RESET}\n"
elif [ -z "${DISPLAY:-}" ] && [ -z "${WAYLAND_DISPLAY:-}" ]; then
    printf "${C_YELLOW}[!] Графическая сессия (DISPLAY/WAYLAND_DISPLAY) не обнаружена — запустите Antigravity вручную: %s${C_RESET}\n" "$MAIN_BIN"
elif [ "$(id -u)" -eq 0 ] && [ -z "${SUDO_USER:-}" ]; then
    printf "${C_YELLOW}[!] Скрипт запущен от root — запустите Antigravity от обычного пользователя: %s${C_RESET}\n" "$MAIN_BIN"
else
    printf "${C_CYAN}[*] Запуск Antigravity: %s${C_RESET}\n" "$MAIN_BIN"
    if [ "$(id -u)" -eq 0 ] && [ -n "${SUDO_USER:-}" ]; then
        if command -v setsid >/dev/null 2>&1; then
            sudo -u "$SUDO_USER" setsid "$MAIN_BIN" >/dev/null 2>&1 </dev/null &
        else
            sudo -u "$SUDO_USER" nohup "$MAIN_BIN" >/dev/null 2>&1 </dev/null &
        fi
    elif command -v setsid >/dev/null 2>&1; then
        setsid "$MAIN_BIN" >/dev/null 2>&1 </dev/null &
    else
        nohup "$MAIN_BIN" >/dev/null 2>&1 </dev/null &
    fi
    printf "${C_GREEN}[+] Команда запуска Antigravity отправлена.${C_RESET}\n"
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
