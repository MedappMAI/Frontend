FROM node:24-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates fonts-dejavu-core libasound2 libgbm1 libgtk-3-0 libnss3 \
    libxss1 novnc websockify x11vnc xauth xvfb tini \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY --chown=node:node package.json package-lock.json ./
RUN install -d -o node -g node /data && chown node:node /app
USER node
# The editor uses Electron’s built-in node:sqlite at runtime.
RUN npm ci --ignore-scripts && ./node_modules/.bin/install-electron

COPY --chown=node:node . .
EXPOSE 6080
ENTRYPOINT ["tini", "-g", "--", "xvfb-run", "-a", "-s", "-screen 0 1024x768x24", "bash", "/app/docker-start.sh"]
