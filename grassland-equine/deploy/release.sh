#!/usr/bin/env bash
set -euo pipefail
umask 077

release_dir=${EQUINE_RELEASE_DIR:-/opt/grassland-equine}
mkdir -p -- "$release_dir/releases"
release_dir=$(cd -- "$release_dir" && pwd -P)
state_file="$release_dir/state"
stop_before_deploy=${EQUINE_STOP_BEFORE_DEPLOY:-0}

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

smoke() {
    local snapshot=$1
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

activate() {
    local snapshot=$1
    run_compose "$snapshot" up -d --no-build --pull never --remove-orphans --wait --wait-timeout 120 || return 1
    smoke "$snapshot"
}

save_state() {
    local next_state
    next_state=$(mktemp "$release_dir/state.XXXXXXXX")
    printf '%s\n%s\n' "$1" "$2" > "$next_state"
    mv -f -- "$next_state" "$state_file"
}

adopt_running_release() {
    local rows service container status web_container='' api_container=''
    rows=$(docker ps --all --filter label=com.docker.compose.project=grassland-equine \
        --format '{{.Label "com.docker.compose.service"}} {{.ID}} {{.State}}')
    [[ -n "$rows" ]] || return 0

    while read -r service container status; do
        if [[ "$service" == web && "$status" == running && -z "$web_container" ]]; then
            web_container=$container
        elif [[ "$service" == api && "$status" == running && -z "$api_container" ]]; then
            api_container=$container
        else
            echo '已有 Compose 项目与 web、api 两服务结构不符，无法记录回退版本。' >&2
            return 1
        fi
    done <<< "$rows"
    if [[ -z "$web_container" || -z "$api_container" ]]; then
        echo '已有 Compose 项目缺少正在运行的 web 或 api，无法记录回退版本。' >&2
        return 1
    fi

    local binding bind port
    binding=$(docker inspect --format '{{range index .HostConfig.PortBindings "80/tcp"}}{{println .HostIp .HostPort}}{{end}}' "$web_container")
    if [[ ! "$binding" =~ ^([0-9A-Fa-f:.]+)[[:blank:]]([0-9]+)$ ]]; then
        echo '已有 web 容器需有一条可识别的 80/tcp 端口映射，才能记录回退版本。' >&2
        return 1
    fi
    bind=${BASH_REMATCH[1]}
    port=${BASH_REMATCH[2]}
    if [[ "$bind" == *:* ]]; then bind="[$bind]"; fi

    local adopted_snapshot adopted_tag web_image api_image
    adopted_snapshot=$(mktemp -d "$release_dir/releases/release.XXXXXXXX")
    adopted_tag=${adopted_snapshot##*.}
    web_image="grassland-equine/web:adopted-$adopted_tag"
    api_image="grassland-equine/api:adopted-$adopted_tag"
    cp -- "$(dirname -- "${BASH_SOURCE[0]}")/compose.yaml" "$adopted_snapshot/compose.yaml"
    docker image tag "$(docker inspect --format '{{.Image}}' "$web_container")" "$web_image"
    docker image tag "$(docker inspect --format '{{.Image}}' "$api_container")" "$api_image"
    printf '%s\n%s\n' "$web_image" "$api_image" > "$adopted_snapshot/images"
    printf 'EQUINE_HTTP_BIND=%s\nEQUINE_HTTP_PORT=%s\n' "$bind" "$port" > "$adopted_snapshot/runtime.env"
    run_compose "$adopted_snapshot" config --quiet
    smoke "$adopted_snapshot"
    current_release=${adopted_snapshot##*/}
    save_state "$current_release" ''
    echo "已记录当前运行版本 $current_release"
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
        if [[ "$stop_before_deploy" == 1 && -z "$current_release" ]]; then
            adopt_running_release
        fi
        snapshot=$(mktemp -d "$release_dir/releases/release.XXXXXXXX")
        cp -- "$2" "$snapshot/compose.yaml"
        printf '%s\n%s\n' "$3" "$4" > "$snapshot/images"
        if [[ -f "$release_dir/runtime.env" ]]; then
            cp -- "$release_dir/runtime.env" "$snapshot/runtime.env"
        elif [[ "$stop_before_deploy" == 1 && -n "$current_release" ]]; then
            cp -- "$release_dir/releases/$current_release/runtime.env" "$snapshot/runtime.env"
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

if [[ ${1:-} == deploy && "$stop_before_deploy" == 1 && -n "$current_release" ]]; then
    run_compose "$release_dir/releases/$current_release" stop
fi
activate "$snapshot"
save_state "$pending_release" "$current_release"
echo "已启用 $pending_release"
