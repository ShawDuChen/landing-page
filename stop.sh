#!/usr/bin/env bash
# stop.sh — 关闭由 start.sh 启动的后端和前端服务

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PID_DIR="$ROOT_DIR/.pids"

# ─── 停止单个服务 ─────────────────────────────────────────
stop_service() {
  local name="$1"
  local pidfile="$PID_DIR/$name.pid"

  if [[ ! -f "$pidfile" ]]; then
    echo "ℹ  $name 未找到 PID 文件，可能未运行"
    return
  fi

  local pid
  pid=$(cat "$pidfile")

  if kill -0 "$pid" 2>/dev/null; then
    echo "■  停止 $name (PID $pid)..."
    # 先尝试优雅关闭 SIGTERM，3 秒后强杀
    kill -TERM "$pid" 2>/dev/null
    local waited=0
    while kill -0 "$pid" 2>/dev/null && (( waited < 3 )); do
      sleep 1
      (( waited++ ))
    done
    if kill -0 "$pid" 2>/dev/null; then
      kill -KILL "$pid" 2>/dev/null
      echo "  ↳ 已强制终止 (SIGKILL)"
    else
      echo "  ↳ 已正常退出"
    fi
  else
    echo "ℹ  $name (PID $pid) 已不在运行"
  fi

  rm -f "$pidfile"
}

# ─── 停止两个服务 ─────────────────────────────────────────
stop_service "frontend"
stop_service "backend"

echo ""
echo "✓  所有服务已停止"
