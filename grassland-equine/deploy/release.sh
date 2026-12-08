#!/usr/bin/env bash
set -euo pipefail
umask 077

release_dir=${EQUINE_RELEASE_DIR:-/opt/grassland-equine}
mkdir -p -- "$release_dir/releases"
release_dir=$(cd -- "$release_dir" && pwd -P)
state_file="$release_dir/state"

# Jenkins serializes its job. This lock also protects manual runs on the same host.
exec 9>"$release_dir/release.lock"
flock 9
current_release=''
previous_release=''
if [[ -f "$state_file" ]]; then
    {
        read -r current_release
        read -r previous_release
    } < "$state_file"
fi

run_compose() {
    local snapshot=$1 web_image api_image
    shift
    {
        read -r web_image && read -r api_image
    } < "$snapshot/images" || return 1

    env -u EQUINE_HTTP_BIND -u EQUINE_HTTP_PORT \
        EQUINE_WEB_IMAGE="$web_image" EQUINE_API_IMAGE="$api_image" docker compose \
        --project-name grassland-equine --env-file "$snapshot/runtime.env" \
        --file "$snapshot/compose.yaml" "$@"
}

activate() {
    local snapshot=$1
    run_compose "$snapshot" up -d --no-build --pull never --remove-orphans --wait --wait-timeout 120 || return 1
    run_compose "$snapshot" exec -T web sh -e <<'SMOKE'
        for path in / /stories/sunflower '/ims/system/?hall=opc' '/ims/system/?hall=training' /ims/command/; do
            wget -q -T 10 -O /dev/null "http://127.0.0.1$path" || {
                printf 'HTTP 检查失败 %s\n' "$path" >&2
                exit 1
            }
        done
        if ! response=$(wget -q -T 10 -O - http://127.0.0.1/api/v1/portal/topics) ||
            ! printf '%s\n' "$response" | grep -Eq '"code"[[:space:]]*:[[:space:]]*"0"' ||
            ! printf '%s\n' "$response" | grep -Eq '"data"[[:space:]]*:[[:space:]]*\['; then
            printf '专题目录烟测失败 /api/v1/portal/topics\n' >&2
            exit 1
        fi
SMOKE
}

pending_release=''
recover() {
    local status=$? active_release=''
    trap - EXIT
    trap '' HUP INT TERM

    if [[ -n "$pending_release" ]]; then
        if [[ -f "$state_file" ]]; then
            read -r active_release < "$state_file" || true
        fi
        if [[ "$active_release" != "$pending_release" ]]; then
            run_compose "$release_dir/releases/$pending_release" ps --all || true
            if [[ -n "$current_release" ]]; then
                echo "发布检查失败，正在恢复 $current_release" >&2
                activate "$release_dir/releases/$current_release" ||
                    echo '自动恢复失败，请检查 Docker 与服务日志。' >&2
            else
                echo '首次发布检查失败，正在停止本次启动的服务。' >&2
                run_compose "$release_dir/releases/$pending_release" down --remove-orphans ||
                    echo '服务停止失败，请检查 Docker 与服务日志。' >&2
            fi
        fi
    fi
    exit "$status"
}

case ${1:-} in
    deploy)
        if [[ $# -ne 4 ]]; then
            echo '用法: bash release.sh deploy <compose.yaml> <web-image> <api-image>' >&2
            exit 2
        fi
        docker image inspect "$3" "$4" >/dev/null
        snapshot=$(mktemp -d "$release_dir/releases/release.XXXXXXXX")
        cp -- "$2" "$snapshot/compose.yaml"
        printf '%s\n%s\n' "$3" "$4" > "$snapshot/images"
        if [[ -f "$release_dir/runtime.env" ]]; then
            cp -- "$release_dir/runtime.env" "$snapshot/runtime.env"
        else
            : > "$snapshot/runtime.env"
        fi
        ;;
    rollback)
        if [[ $# -ne 1 || -z "$previous_release" ]]; then
            echo '回退需要至少两个成功发布的版本。' >&2
            exit 2
        fi
        snapshot="$release_dir/releases/$previous_release"
        ;;
    *)
        echo '用法: bash release.sh deploy <compose.yaml> <web-image> <api-image> | rollback' >&2
        exit 2
        ;;
esac

run_compose "$snapshot" config --quiet
pending_release=${snapshot##*/}
trap recover EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM

activate "$snapshot"
next_state=$(mktemp "$release_dir/state.XXXXXXXX")
printf '%s\n%s\n' "$pending_release" "$current_release" > "$next_state"
mv -f -- "$next_state" "$state_file"
echo "已启用 $pending_release"
