#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

SKIP_INSTALL="false"
SKIP_DOCTOR="false"
CLEAN_CACHE="false"
CI_MODE="false"

if [[ -t 1 && -z "${NO_COLOR:-}" ]]; then
  C_RESET=$'\033[0m'
  C_BOLD=$'\033[1m'
  C_DIM=$'\033[2m'
  C_RED=$'\033[31m'
  C_GREEN=$'\033[32m'
  C_YELLOW=$'\033[33m'
  C_BLUE=$'\033[34m'
else
  C_RESET=""
  C_BOLD=""
  C_DIM=""
  C_RED=""
  C_GREEN=""
  C_YELLOW=""
  C_BLUE=""
fi

print_divider() {
  printf "%b\n" "${C_BLUE}============================================================${C_RESET}"
}

print_section() {
  local title="$1"
  echo
  print_divider
  printf "%b\n" "${C_BOLD}${C_BLUE}${title}${C_RESET}"
  print_divider
}

print_label() {
  local color="$1"
  local label="$2"
  local message="$3"
  printf "%b %s\n" "${color}${label}${C_RESET}" "${message}"
}

print_command() {
  printf "  %b\n" "${C_DIM}$1${C_RESET}"
}

usage() {
  cat << 'USAGE'
Usage:
  ./scripts/setup-expo.sh [options]

Options:
  --skip-install    Skip npm install
  --skip-doctor     Skip expo-doctor checks
  --clean-cache     Print cache-clean commands at the end
  --ci              Non-interactive output for CI logs
  -h, --help        Show help
USAGE
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --skip-install)
      SKIP_INSTALL="true"
      shift
      ;;
    --skip-doctor)
      SKIP_DOCTOR="true"
      shift
      ;;
    --clean-cache)
      CLEAN_CACHE="true"
      shift
      ;;
    --ci)
      CI_MODE="true"
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1"
      usage
      exit 1
      ;;
  esac
done

if [[ "$CI_MODE" == "true" ]]; then
  C_RESET=""
  C_BOLD=""
  C_DIM=""
  C_RED=""
  C_GREEN=""
  C_YELLOW=""
  C_BLUE=""
fi

require_cmd() {
  local cmd="$1"
  if ! command -v "$cmd" >/dev/null 2>&1; then
    print_label "$C_RED" "ERROR:" "Missing required command: $cmd"
    exit 1
  fi
}

check_optional_cmd() {
  local cmd="$1"
  if command -v "$cmd" >/dev/null 2>&1; then
    print_label "$C_GREEN" "OK:" "$cmd found"
  else
    print_label "$C_YELLOW" "WARN:" "$cmd not found (optional)"
  fi
}

print_section "EXPO CHALLENGE SETUP"
print_label "$C_BOLD" "ROOT:" "$ROOT_DIR"

print_section "CHECKING REQUIRED TOOLS"
require_cmd node
require_cmd npm
require_cmd npx
require_cmd git

print_label "$C_GREEN" "OK:" "node $(node --version)"
print_label "$C_GREEN" "OK:" "npm $(npm --version)"
print_label "$C_GREEN" "OK:" "npx available"
print_label "$C_GREEN" "OK:" "git $(git --version | sed 's/git version //')"

print_section "CHECKING OPTIONAL TOOLS"
check_optional_cmd watchman

if [[ "$SKIP_INSTALL" != "true" ]]; then
  print_section "INSTALLING DEPENDENCIES"
  print_command "npm install"
  npm install
else
  print_section "SKIPPING DEPENDENCY INSTALL"
  print_label "$C_YELLOW" "SKIP:" "npm install"
fi

print_section "VERIFYING EXPO CLI"
EXPO_VERSION="$(npx expo --version)"
print_label "$C_GREEN" "OK:" "expo $EXPO_VERSION"

if [[ "$SKIP_DOCTOR" != "true" ]]; then
  print_section "RUNNING EXPO DOCTOR"
  print_command "npx expo-doctor"
  npx expo-doctor
else
  print_section "SKIPPING EXPO DOCTOR"
  print_label "$C_YELLOW" "SKIP:" "npx expo-doctor"
fi

print_section "SETUP COMPLETED"
print_label "$C_BOLD" "NEXT:" "Run one platform command"
print_command "npm run start"
print_command "npm run ios"
print_command "npm run android"
print_command "npm run web"

if [[ "$CLEAN_CACHE" == "true" ]]; then
  echo
  print_label "$C_BOLD" "CACHE CLEAN (manual):" ""
  print_command "npx expo start -c"
  print_command "rm -rf .expo"
  print_command "watchman watch-del-all   # if watchman is installed"
fi
