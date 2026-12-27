# Renders the videos on a machine without a screen or graphics card. See docs/rendering.md.
# Not tested yet: read "First run in Docker" in docs/rendering.md.
FROM node:22-bookworm-slim

WORKDIR /repo/video
COPY video/package.json video/package-lock.json ./
RUN npm ci \
  && npx playwright install --with-deps --no-shell chromium

COPY resources /repo/resources
COPY video /repo/video

ENTRYPOINT ["node", "render.mjs"]
CMD ["--doctor", "--software"]
