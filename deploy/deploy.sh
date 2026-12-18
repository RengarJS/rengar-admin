#!/usr/bin/env bash
set -Eeuo pipefail

if [[ $# -ne 3 || ! "$1" =~ ^[a-zA-Z0-9_.-]+@[a-zA-Z0-9_.-]+$ || ! "$2" =~ ^[0-9]+$ || ! "$3" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "用法: $0 用户名@服务器地址 SSH端口 版本" >&2
  exit 2
fi
TARGET=$1
PORT=$2
ROOT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
IMAGE="rengar-admin-web:$3"
SSH_OPTS=(-p "$PORT" -o StrictHostKeyChecking=accept-new)

echo '检查服务器 Docker 环境...'
ssh "${SSH_OPTS[@]}" "$TARGET" 'docker info >/dev/null'

echo '在本机构建前端...'
cd "$ROOT_DIR"
pnpm run build

echo "在本机构建 amd64 镜像: $IMAGE"
docker buildx build --platform linux/amd64 --load -f "$ROOT_DIR/deploy/Dockerfile" -t "$IMAGE" "$ROOT_DIR"

echo '传输镜像到服务器...'
docker save "$IMAGE" | gzip -1 | ssh "${SSH_OPTS[@]}" "$TARGET" 'gunzip | docker load'

echo '更新前端容器...'
ssh "${SSH_OPTS[@]}" "$TARGET" "bash -s -- '$IMAGE'" <<'REMOTE'
set -Eeuo pipefail
image=$1
name=rengar-admin-web
backup=rengar-admin-web-deploy-backup
had_previous=false
if docker container inspect "$backup" >/dev/null 2>&1; then
  echo "容器 $backup 已存在，请先检查处理。" >&2
  exit 1
fi
if docker container inspect "$name" >/dev/null 2>&1; then
  docker stop "$name" >/dev/null
  docker rename "$name" "$backup"
  had_previous=true
fi
rollback() {
  echo '部署失败，尝试恢复原前端容器。' >&2
  docker rm -f "$name" >/dev/null 2>&1 || true
  if [[ $had_previous == true ]]; then
    docker rename "$backup" "$name" && docker start "$name" >/dev/null || echo '恢复失败，请检查保留的容器。' >&2
  fi
}
trap rollback ERR
docker run -d --name "$name" --restart unless-stopped -p 8080:80 "$image" >/dev/null
healthy=false
for attempt in {1..30}; do
  if ! [[ $(docker inspect -f '{{.State.Running}}' "$name") == true ]]; then break; fi
  if docker exec "$name" wget -q -O /dev/null http://127.0.0.1/ && docker exec "$name" wget -q -O /dev/null http://127.0.0.1/login; then
    healthy=true
    break
  fi
  sleep 1
done
[[ $healthy == true ]] || { docker logs --tail 40 "$name" >&2; false; }
trap - ERR
if [[ $had_previous == true ]]; then docker rm "$backup" >/dev/null; fi
echo '前端已启动，首页和前端路由检查通过。'
REMOTE
