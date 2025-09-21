#!/usr/bin/env bash

set -o pipefail
set -u

INFO() { printf "[INFO] %s\n" "$*"; }
WARN() { printf "[WARN] %s\n" "$*" >&2; }
ERR()  { printf "[ERROR] %s\n" "$*" >&2; }

# Detect docker compose command (v1: docker-compose, v2: docker compose)
detect_compose_cmd() {
  if command -v docker-compose >/dev/null 2>&1; then
    echo "docker-compose"
    return 0
  fi
  if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
    echo "docker compose"
    return 0
  fi
  return 1
}

# 1) Check Docker and Docker Compose installed
if ! command -v docker >/dev/null 2>&1; then
  ERR "Docker 未安装或不在 PATH 中。请先安装 Docker Desktop 或 Docker Engine。"
  exit 1
fi

COMPOSE_CMD=""
if COMPOSE_CMD=$(detect_compose_cmd); then
  INFO "检测到 Docker Compose 命令: ${COMPOSE_CMD}"
else
  ERR "未找到 docker-compose（或 docker compose）。请安装 Docker Compose。"
  exit 1
fi

# 2) Run start-all.sh (or advise Windows users)
UNAME_S="$(uname -s 2>/dev/null || echo unknown)"
case "${UNAME_S}" in
  MINGW*|MSYS*|CYGWIN*)
    WARN "检测到 Windows Bash 环境。请在 Windows 终端运行 start-all.bat 后再执行本脚本进行检查。"
    ;;
  *)
    if [ -x ./start-all.sh ]; then
      INFO "运行 ./start-all.sh"
      ./start-all.sh || WARN "start-all.sh 执行返回非零状态，请继续检查服务状态。"
    elif [ -f ./start-all.sh ]; then
      INFO "运行 bash ./start-all.sh"
      bash ./start-all.sh || WARN "start-all.sh 执行返回非零状态，请继续检查服务状态。"
    else
      WARN "未找到 ./start-all.sh，跳过启动步骤。"
    fi
    ;;
esac

# 3) Wait 5-10 seconds then probe http://localhost:3000
WAIT_SECS="${WAIT_SECS:-8}"
INFO "等待 ${WAIT_SECS} 秒以便服务启动..."
sleep "${WAIT_SECS}"

HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 || echo "000")
INFO "http://localhost:3000 返回状态码: ${HTTP_STATUS}"

# 4) If non-200, print and save docker compose logs
if [ "${HTTP_STATUS}" != "200" ]; then
  WARN "前端未返回 200，收集 docker-compose 日志到 logs.txt..."
  if [ -n "${COMPOSE_CMD}" ]; then
    # Use tee to both print and save
    ${COMPOSE_CMD} logs --no-color 2>&1 | tee logs.txt
  else
    ERR "未能确定 Docker Compose 命令，无法收集日志。"
  fi
  exit 1
fi

INFO "检查通过：前端已返回 200。"
exit 0



