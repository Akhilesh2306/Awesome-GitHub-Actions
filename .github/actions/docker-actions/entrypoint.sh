#!/bin/sh
# Entrypoint script for the Docker action
# Alpine has no bash, so this uses POSIX sh

# Stop on the first failing command, and treat unset variables as errors
set -eu

# First argument comes from `args:` in action.yml (inputs.name)
NAME="$1"

echo "========================================"
echo "GitHub Docker Action"
echo "========================================"

echo
echo "Welcome ${NAME} to Humpy Labs!!!"
echo

echo "========================================"
echo "Container Information"
echo "----------------------------------------"

# OS details of the container image (Alpine), not of the runner
echo "OS Information"
cat /etc/os-release
echo

# Docker actions run as root by default
echo "Current User     : $(whoami)"

# The runner mounts the repo workspace at /github/workspace and makes it the working directory
echo "Working Directory: $(pwd)"
