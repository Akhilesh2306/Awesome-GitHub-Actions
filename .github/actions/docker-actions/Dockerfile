# Base image for the Docker action
# Alpine is small, so the runner builds this image quickly on every job
FROM alpine:3.22

# Copy the script that runs when the action is used
COPY entrypoint.sh /entrypoint.sh

# Make the script executable inside the image
# (doesn't rely on the file's executable bit in the repo)
RUN chmod +x /entrypoint.sh

# Run the script when the container starts
# Values from `args:` in action.yml are passed to it as $1, $2, ...
ENTRYPOINT ["/entrypoint.sh"]
