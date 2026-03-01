#!/usr/bin/env bash
# Поднять или остановить бэкенд и/или фронтенд.
# Использование: ./dev.sh { start | stop | restart | status } [ --back | --front ]
# По умолчанию — оба. --back только бэкенд, --front только фронтенд.

set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
PIDFILE_BACK="$ROOT/.dev-pids-back"
PIDFILE_FRONT="$ROOT/.dev-pids-front"

CMD="${1:-}"
TARGET="${2:-}"

case "$TARGET" in
	--back|--backend)  TARGET=back ;;
	--front)           TARGET=front ;;
	"")                TARGET=all ;;
	*)
		echo "Unknown option: $TARGET"
		echo "Usage: $0 { start | stop | restart | status } [ --back | --front ]"
		exit 1
		;;
esac

start_back() {
	if [ -f "$PIDFILE_BACK" ]; then
		echo "Backend may already be running (.dev-pids-back). Run: $0 stop --back"
		return 1
	fi
	echo "Starting backend (http://localhost:3000)..."
	(cd "$ROOT/server" && exec npx ts-node src/index.ts) &
	echo $! > "$PIDFILE_BACK"
}

start_front() {
	if [ -f "$PIDFILE_FRONT" ]; then
		echo "Frontend may already be running (.dev-pids-front). Run: $0 stop --front"
		return 1
	fi
	echo "Starting frontend (http://localhost:5173)..."
	(cd "$ROOT/front" && exec npx vite) &
	echo $! > "$PIDFILE_FRONT"
}

start() {
	case "$TARGET" in
		all)
			rm -f "$PIDFILE_BACK" "$PIDFILE_FRONT"
			start_back
			sleep 1
			start_front
			echo ""
			echo "Backend:  http://localhost:3000"
			echo "Frontend: http://localhost:5173"
			echo "Stop: $0 stop (or $0 stop --back / $0 stop --front)"
			;;
		back)
			start_back
			echo "Backend: http://localhost:3000"
			;;
		front)
			start_front
			echo "Frontend: http://localhost:5173"
			;;
	esac
}

stop_back() {
	if [ -f "$PIDFILE_BACK" ]; then
		while read -r pid; do
			[ -n "$pid" ] && kill "$pid" 2>/dev/null || true
		done < "$PIDFILE_BACK"
		rm -f "$PIDFILE_BACK"
	fi
	pkill -f "ts-node src/index.ts" 2>/dev/null || true
	echo "Backend stopped."
}

stop_front() {
	if [ -f "$PIDFILE_FRONT" ]; then
		while read -r pid; do
			[ -n "$pid" ] && kill "$pid" 2>/dev/null || true
		done < "$PIDFILE_FRONT"
		rm -f "$PIDFILE_FRONT"
	fi
	pkill -f "vite" 2>/dev/null || true
	echo "Frontend stopped."
}

stop() {
	case "$TARGET" in
		all)  stop_back; stop_front ;;
		back) stop_back ;;
		front) stop_front ;;
	esac
}

status() {
	backend=$(pgrep -f "ts-node src/index.ts" 2>/dev/null || true)
	frontend=$(pgrep -f "vite" 2>/dev/null || true)
	case "$TARGET" in
		all)
			echo "Backend:  $([ -n "$backend" ] && echo "running (PID $backend)" || echo "stopped")"
			echo "Frontend: $([ -n "$frontend" ] && echo "running (PID $frontend)" || echo "stopped")"
			;;
		back)
			echo "Backend: $([ -n "$backend" ] && echo "running (PID $backend)" || echo "stopped")"
			;;
		front)
			echo "Frontend: $([ -n "$frontend" ] && echo "running (PID $frontend)" || echo "stopped")"
			;;
	esac
}

case "$CMD" in
	start)   start ;;
	stop)    stop ;;
	restart) stop; sleep 2; start ;;
	status)  status ;;
	*)
		echo "Usage: $0 { start | stop | restart | status } [ --back | --front ]"
		echo "  By default both backend and frontend. Use --back or --front for one."
		exit 1
		;;
esac
