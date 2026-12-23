#!/usr/bin/env bash
# Antigravity Localizer Helper (macOS Intel/Apple Silicon & Linux x64/arm64)
# Supports: normal launch, --wait-update, --watch, --from-watch, and --check-only.

set -u

WAIT_UPDATE=0
CHECK_ONLY=0
WATCH_MODE=0
FROM_WATCH=0
while [ $# -gt 0 ]; do
    case "$1" in
        --wait-update) WAIT_UPDATE=1; shift ;;
        --check-only) CHECK_ONLY=1; shift ;;
        --watch) WATCH_MODE=1; shift ;;
        --from-watch) FROM_WATCH=1; shift ;;
        *) break ;;
    esac
done

APP_PATH="${1:-}"
TARGET_LANG="${2:-ru}"
if [ $# -ge 2 ]; then
    shift 2
else
    shift $#
fi
OS_NAME="$(uname -s)"
RAW_BASE="https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main"

find_linux_bin() {
    local dir="$1"
    [ -n "$dir" ] && [ -d "$dir" ] || return 1
    if [ -f "$dir/antigravity" ]; then
        printf '%s/antigravity' "$dir"
        return 0
    fi
    if [ -f "$dir/antigravity-app" ]; then
        printf '%s/antigravity-app' "$dir"
        return 0
    fi
    return 1
}

find_app() {
    [ -n "$APP_PATH" ] && [ -e "$APP_PATH" ] && { printf '%s' "$APP_PATH"; return 0; }
    if [ "$OS_NAME" = "Darwin" ]; then
        [ -d "/Applications/Antigravity.app" ] && { printf '/Applications/Antigravity.app'; return 0; }
        [ -d "$HOME/Applications/Antigravity.app" ] && { printf '%s/Applications/Antigravity.app' "$HOME"; return 0; }
    else
        local d=""
        for d in \
            "/opt/antigravity" "/opt/Antigravity" "/opt/Antigravity-x64" "/opt/Antigravity-arm64" \
            "$HOME/Antigravity-x64" "$HOME/Antigravity" \
            "$HOME/Applications/Antigravity/Antigravity-x64" "$HOME/Applications/Antigravity/Antigravity-arm64" \
            "$HOME/Applications/Antigravity-x64" "$HOME/Applications/Antigravity-arm64"; do
            find_linux_bin "$d" >/dev/null && [ -f "$d/resources/app.asar" ] && { printf '%s' "$d"; return 0; }
        done
    fi
    return 1
}

launch_app() {
    local target="$1"
    shift || true
    local has_prism=0
    local has_port=0
    local arg=""
    if [ -f "$HOME/.gemini/config/plugins/obsidian-prism/plugin.json" ] || [ -f "$HOME/.gemini/config/plugins/obsidian-prism/config.json" ]; then
        has_prism=1
    fi
    for arg in "$@"; do
        case "$arg" in
            --remote-debugging-port=*) has_port=1 ;;
        esac
    done
    if [ "$has_prism" -eq 1 ] && [ "$has_port" -eq 0 ]; then
        set -- "$@" "--remote-debugging-port=0"
    fi
    if [ "$OS_NAME" = "Darwin" ]; then
        if [ $# -gt 0 ]; then
            open -a "$target" --args "$@" >/dev/null 2>&1 || true
        else
            open "$target" >/dev/null 2>&1 || true
        fi
    else
        local main_bin=""
        main_bin="$(find_linux_bin "$target" || true)"
        [ -z "$main_bin" ] && return 1
        if command -v setsid >/dev/null 2>&1; then
            setsid "$main_bin" "$@" >/dev/null 2>&1 </dev/null &
        else
            nohup "$main_bin" "$@" >/dev/null 2>&1 </dev/null &
        fi
    fi
}

has_bundle() {
    [ -f "$1" ] && LC_ALL=C grep -F -q "web_bundle_ru" "$1" 2>/dev/null
}

is_app_running() {
    if [ "$OS_NAME" = "Darwin" ]; then
        pgrep -f "$APP_TARGET/Contents/MacOS/" >/dev/null 2>&1
    else
        pgrep -f "$APP_TARGET/antigravity" >/dev/null 2>&1
    fi
}

file_size_bytes() {
    if [ "$OS_NAME" = "Darwin" ]; then
        stat -f %z "$1" 2>/dev/null || printf '0'
    else
        stat -c %s "$1" 2>/dev/null || printf '0'
    fi
}

get_app_version_key() {
    if [ "$OS_NAME" = "Darwin" ]; then
        local v=""
        v="$(defaults read "$APP_TARGET/Contents/Info" CFBundleShortVersionString 2>/dev/null || true)"
        [ -n "$v" ] && { printf '%s' "$v"; return 0; }
    fi
    if [ -f "$ASAR_FILE" ]; then
        if [ "$OS_NAME" = "Darwin" ]; then
            stat -f '%z:%m' "$ASAR_FILE" 2>/dev/null || printf 'unknown'
        else
            stat -c '%s:%Y' "$ASAR_FILE" 2>/dev/null || printf 'unknown'
        fi
    else
        printf 'unknown'
    fi
}

APP_TARGET="$(find_app || true)"
[ -z "$APP_TARGET" ] && exit 1

if [ "$OS_NAME" = "Darwin" ]; then
    ASAR_FILE="$APP_TARGET/Contents/Resources/app.asar"
    INSTALLER_URL="$RAW_BASE/install.sh"
    HELPER_DIR="$HOME/Library/Application Support/antigravity-ru"
    APP_FLAG="--app-dir"
else
    ASAR_FILE="$APP_TARGET/resources/app.asar"
    INSTALLER_URL="$RAW_BASE/install-linux.sh"
    HELPER_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/antigravity-ru"
    APP_FLAG="--app-dir"
fi
DISMISS_FILE="$HELPER_DIR/dismissed.txt"
SELF_SCRIPT="$0"

is_dismissed() {
    local key="$1"
    [ -n "$key" ] && [ -f "$DISMISS_FILE" ] && [ "$(tr -d ' \r\n' < "$DISMISS_FILE" 2>/dev/null)" = "$key" ]
}

set_dismissed() {
    local key="$1"
    [ -z "$key" ] && return 0
    mkdir -p "$HELPER_DIR" 2>/dev/null || true
    printf '%s' "$key" > "$DISMISS_FILE" 2>/dev/null || true
}

if [ "$WATCH_MODE" -eq 1 ]; then
    mkdir -p "$HELPER_DIR" 2>/dev/null || true
    LOCK_DIR="$HELPER_DIR/.watch.lock"
    PID_FILE="$LOCK_DIR/pid"
    if ! mkdir "$LOCK_DIR" 2>/dev/null; then
        OLD_PID="$(cat "$PID_FILE" 2>/dev/null || true)"
        if [ -n "$OLD_PID" ] && kill -0 "$OLD_PID" 2>/dev/null; then
            exit 0
        fi
        rm -rf "$LOCK_DIR" 2>/dev/null || true
        mkdir "$LOCK_DIR" 2>/dev/null || exit 0
    fi
    printf '%s' "$$" > "$PID_FILE" 2>/dev/null || true
    trap 'rm -rf "$LOCK_DIR" 2>/dev/null || true' EXIT INT TERM

    WAS_RUNNING=0
    while true; do
        if is_app_running; then
            IS_RUNNING=1
        else
            IS_RUNNING=0
        fi
        if [ "$IS_RUNNING" -eq 1 ] && [ "$WAS_RUNNING" -eq 0 ]; then
            (
                sleep 5
                if ! has_bundle "$ASAR_FILE"; then
                    VER_KEY="$(get_app_version_key)"
                    if ! is_dismissed "$VER_KEY"; then
                        /bin/bash "$SELF_SCRIPT" --from-watch "$APP_TARGET" "$TARGET_LANG" >/dev/null 2>&1 || true
                    fi
                fi
            ) &
        fi
        WAS_RUNNING="$IS_RUNNING"
        sleep 4
    done
    exit 0
fi

MODE_PASSIVE=0
if [ "$WAIT_UPDATE" -eq 1 ]; then
    MODE_PASSIVE=1
    UPDATED=0
    i=0
    # Wait up to 10 minutes (300 * 2s) for app.asar to lose localization
    while [ "$i" -lt 300 ]; do
        sleep 2
        if [ -f "$ASAR_FILE" ] && ! has_bundle "$ASAR_FILE"; then
            UPDATED=1
            break
        fi
        i=$((i + 1))
    done
    [ "$UPDATED" -eq 0 ] && exit 0

    # Wait up to 120s for the updated app process to launch
    j=0
    while [ "$j" -lt 60 ]; do
        if is_app_running; then
            break
        fi
        sleep 2
        j=$((j + 1))
    done

    # Wait until app.asar size is stable over 3s
    k=0
    while [ "$k" -lt 20 ]; do
        s1="$(file_size_bytes "$ASAR_FILE")"
        sleep 3
        s2="$(file_size_bytes "$ASAR_FILE")"
        if [ "$s1" = "$s2" ] && [ "$s1" -gt 0 ]; then
            break
        fi
        k=$((k + 1))
    done
    has_bundle "$ASAR_FILE" && exit 0
elif [ "$FROM_WATCH" -eq 1 ] || [ "$CHECK_ONLY" -eq 1 ]; then
    MODE_PASSIVE=1
    has_bundle "$ASAR_FILE" && exit 0
    VER_KEY="$(get_app_version_key)"
    is_dismissed "$VER_KEY" && exit 0
elif has_bundle "$ASAR_FILE"; then
    launch_app "$APP_TARGET" "$@"
    exit 0
else
    VER_KEY="$(get_app_version_key)"
    if is_dismissed "$VER_KEY"; then
        launch_app "$APP_TARGET" "$@"
        exit 0
    fi
fi

# Localization was overwritten by an IDE update. Detect UI language.
RAW_LOC="${LC_ALL:-${LANG:-}}"
case "$RAW_LOC" in
    ru*) UI="ru" ;;
    zh*) UI="zh" ;;
    *) UI="en" ;;
esac

if [ "$UI" = "ru" ]; then
    TITLE="Antigravity Localizer"
    TEXT="Antigravity обновился, и локализация была сброшена.\nВыберите действие:"
    B_GH="Установить с GitHub"
    B_COMPAT="Перенести со старой версии"
    B_ENG="На английском"
elif [ "$UI" = "zh" ]; then
    TITLE="Antigravity Localizer"
    TEXT="Antigravity 已更新，语言包已被重置。\n请选择操作："
    B_GH="从 GitHub 更新"
    B_COMPAT="兼容迁移旧版翻译"
    B_ENG="以英文启动"
else
    TITLE="Antigravity Localizer"
    TEXT="Antigravity was updated and localization was reset.\nChoose an action:"
    B_GH="Check & Install from GitHub"
    B_COMPAT="Carry over previous pack"
    B_ENG="Launch in English"
fi

ACTION="english"
if [ "$OS_NAME" = "Darwin" ] && command -v osascript >/dev/null 2>&1; then
    RES="$(osascript -e "display dialog \"$TEXT\" with title \"$TITLE\" buttons {\"$B_ENG\", \"$B_COMPAT\", \"$B_GH\"} default button \"$B_GH\"" 2>/dev/null || true)"
    case "$RES" in
        *"$B_GH"*) ACTION="github" ;;
        *"$B_COMPAT"*) ACTION="compat" ;;
    esac
elif command -v zenity >/dev/null 2>&1; then
    if zenity --question --title="$TITLE" --text="$TEXT" --ok-label="$B_GH" --cancel-label="$B_ENG" --extra-button="$B_COMPAT" 2>/dev/null; then
        ACTION="github"
    else
        ACTION="english"
    fi
elif command -v kdialog >/dev/null 2>&1; then
    if kdialog --title "$TITLE" --yesnocancel "$TEXT" --yes-label "$B_GH" --no-label "$B_COMPAT" --cancel-label "$B_ENG" 2>/dev/null; then
        ACTION="github"
    else
        rc=$?
        [ "$rc" -eq 1 ] && ACTION="compat"
    fi
fi

if [ "$ACTION" = "github" ] || [ "$ACTION" = "compat" ]; then
    TMP_SH="$(mktemp /tmp/agy_upd_XXXXXX.sh)"
    if curl -fsSL "$INSTALLER_URL" -o "$TMP_SH" 2>/dev/null; then
        if [ "$ACTION" = "compat" ]; then
            bash "$TMP_SH" --install --force --lang "$TARGET_LANG" "$APP_FLAG" "$APP_TARGET" || true
        else
            bash "$TMP_SH" --install --lang "$TARGET_LANG" "$APP_FLAG" "$APP_TARGET" || true
        fi
        rm -f "$TMP_SH"
        exit 0
    fi
    rm -f "$TMP_SH"
fi

VER_KEY="$(get_app_version_key)"
set_dismissed "$VER_KEY"

if [ "$MODE_PASSIVE" -eq 0 ] || ! is_app_running; then
    launch_app "$APP_TARGET" "$@"
fi
exit 0
