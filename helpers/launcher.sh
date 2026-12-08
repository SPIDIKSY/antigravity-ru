#!/usr/bin/env bash
# Antigravity Localizer Helper (macOS Intel/Apple Silicon & Linux x64/arm64)
# Supports: normal launch, --wait-update (post-updater hook), and --check-only (login check).

set -u

WAIT_UPDATE=0
CHECK_ONLY=0
while [ $# -gt 0 ]; do
    case "$1" in
        --wait-update) WAIT_UPDATE=1; shift ;;
        --check-only) CHECK_ONLY=1; shift ;;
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

has_bundle() {
    [ -f "$1" ] && LC_ALL=C grep -F -q "web_bundle_ru" "$1" 2>/dev/null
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

if [ "$WAIT_UPDATE" -eq 1 ]; then
    UPDATED=0
    i=0
    while [ "$i" -lt 45 ]; do
        sleep 2
        if [ -f "$ASAR_FILE" ] && ! has_bundle "$ASAR_FILE"; then
            UPDATED=1
            break
        fi
        i=$((i + 1))
    done
    [ "$UPDATED" -eq 0 ] && exit 0
    sleep 2
elif has_bundle "$ASAR_FILE"; then
    [ "$CHECK_ONLY" -eq 0 ] && launch_app "$APP_TARGET" "$@"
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
elif [ "$CHECK_ONLY" -eq 1 ]; then
    exit 0
fi

launch_app "$APP_TARGET" "$@"
exit 0
