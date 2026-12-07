#!/usr/bin/env bash
# Antigravity Localizer Helper (macOS & Linux)
# Runs on launch: exits immediately if localization is intact, or shows recovery dialog if IDE updated.

set -u

APP_PATH="${1:-}"
TARGET_LANG="${2:-ru}"
if [ $# -ge 2 ]; then
    shift 2
else
    shift $#
fi
OS_NAME="$(uname -s)"
RAW_BASE="https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main"

find_app() {
    [ -n "$APP_PATH" ] && [ -e "$APP_PATH" ] && { printf '%s' "$APP_PATH"; return 0; }
    if [ "$OS_NAME" = "Darwin" ]; then
        [ -d "/Applications/Antigravity.app" ] && { printf '/Applications/Antigravity.app'; return 0; }
        [ -d "$HOME/Applications/Antigravity.app" ] && { printf '%s/Applications/Antigravity.app' "$HOME"; return 0; }
    else
        local d=""
        for d in "/opt/antigravity" "/opt/Antigravity" "/opt/Antigravity-x64" "/opt/Antigravity-arm64" "$HOME/Antigravity-x64" "$HOME/Antigravity"; do
            [ -f "$d/antigravity" ] && [ -f "$d/resources/app.asar" ] && { printf '%s' "$d"; return 0; }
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
        if command -v setsid >/dev/null 2>&1; then
            setsid "$target/antigravity" "$@" >/dev/null 2>&1 </dev/null &
        else
            nohup "$target/antigravity" "$@" >/dev/null 2>&1 </dev/null &
        fi
    fi
}

APP_TARGET="$(find_app || true)"
[ -z "$APP_TARGET" ] && exit 1

if [ "$OS_NAME" = "Darwin" ]; then
    ASAR_FILE="$APP_TARGET/Contents/Resources/app.asar"
    INSTALLER_URL="$RAW_BASE/install.sh"
    APP_FLAG="--app-dir"
else
    ASAR_FILE="$APP_TARGET/resources/app.asar"
    INSTALLER_URL="$RAW_BASE/install-linux.sh"
    APP_FLAG="--app-dir"
fi

# If localization is present inside app.asar, launch app and exit immediately.
if [ -f "$ASAR_FILE" ] && LC_ALL=C grep -F -q "web_bundle_ru" "$ASAR_FILE" 2>/dev/null; then
    launch_app "$APP_TARGET" "$@"
    exit 0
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
    TEXT="Antigravity обновился, и локализация была сброшена.\nЧто сделать перед запуском?"
    B_UPD="Обновить / Перенести перевод"
    B_ENG="Запустить на английском"
elif [ "$UI" = "zh" ]; then
    TITLE="Antigravity Localizer"
    TEXT="Antigravity 已更新，语言包已被重置。\n启动前请选择操作："
    B_UPD="更新 / 迁移语言包"
    B_ENG="以英文原版启动"
else
    TITLE="Antigravity Localizer"
    TEXT="Antigravity was updated and localization was reset.\nChoose how to launch:"
    B_UPD="Update / Apply Localization"
    B_ENG="Launch in English"
fi

ACTION="english"
if [ "$OS_NAME" = "Darwin" ] && command -v osascript >/dev/null 2>&1; then
    RES="$(osascript -e "display dialog \"$TEXT\" with title \"$TITLE\" buttons {\"$B_ENG\", \"$B_UPD\"} default button \"$B_UPD\"" 2>/dev/null || true)"
    case "$RES" in
        *"$B_UPD"*) ACTION="update" ;;
    esac
elif command -v zenity >/dev/null 2>&1; then
    if zenity --question --title="$TITLE" --text="$TEXT" --ok-label="$B_UPD" --cancel-label="$B_ENG" 2>/dev/null; then
        ACTION="update"
    fi
elif command -v kdialog >/dev/null 2>&1; then
    if kdialog --title "$TITLE" --yesno "$TEXT" --yes-label "$B_UPD" --no-label "$B_ENG" 2>/dev/null; then
        ACTION="update"
    fi
fi

if [ "$ACTION" = "update" ]; then
    TMP_SH="$(mktemp /tmp/agy_upd_XXXXXX.sh)"
    if curl -fsSL "$INSTALLER_URL" -o "$TMP_SH" 2>/dev/null; then
        bash "$TMP_SH" --install --force --lang "$TARGET_LANG" "$APP_FLAG" "$APP_TARGET" || true
        rm -f "$TMP_SH"
        exit 0
    fi
    rm -f "$TMP_SH"
fi

launch_app "$APP_TARGET" "$@"
exit 0
