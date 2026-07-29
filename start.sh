#!/usr/bin/env bash
# start.sh — 启动后端服务和前端开发服务

set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PID_DIR="$ROOT_DIR/.pids"
LOG_DIR="$ROOT_DIR/.logs"

mkdir -p "$PID_DIR" "$LOG_DIR"

# ─── 检查是否已在运行 ────────────────────────────────────
check_running() {
  local name="$1"
  local pidfile="$PID_DIR/$name.pid"
  if [[ -f "$pidfile" ]]; then
    local pid
    pid=$(cat "$pidfile")
    if kill -0 "$pid" 2>/dev/null; then
      echo "⚠  $name 已在运行 (PID $pid)，跳过启动"
      return 0
    else
      rm -f "$pidfile"
    fi
  fi
  return 1
}

# ─── 启动后端 (tsx watch src/index.ts) ───────────────────
if ! check_running "backend"; then
  echo "▶  启动后端服务..."
  cd "$ROOT_DIR"
  nohup pnpm dev > "$LOG_DIR/backend.log" 2>&1 &
  BACKEND_PID=$!
  echo $BACKEND_PID > "$PID_DIR/backend.pid"
  echo "✓  后端已启动 (PID $BACKEND_PID) → 日志: .logs/backend.log"
fi

# ─── 启动前端 (vite dev) ─────────────────────────────────
if ! check_running "frontend"; then
  echo "▶  启动前端服务..."
  cd "$ROOT_DIR/frontend"
  nohup pnpm dev > "$LOG_DIR/frontend.log" 2>&1 &
  FRONTEND_PID=$!
  echo $FRONTEND_PID > "$PID_DIR/frontend.pid"
  echo "✓  前端已启动 (PID $FRONTEND_PID) → 日志: .logs/frontend.log"
fi

echo ""
echo "────────────────────────────────────────"
echo "  后端: http://localhost:7815"
echo "  前端: http://localhost:5179"
echo "  运行 ./stop.sh 关闭所有服务"
echo "────────────────────────────────────────"
