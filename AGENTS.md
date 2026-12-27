# Pop-a-loon: guide for agents

Pop-a-loon is a browser extension for Chrome and Firefox: balloons float up over web pages and you pop them. This repository holds the extension and the tools for its social videos.

| Task                   | Start here                                                                     |
| ---------------------- | ------------------------------------------------------------------------------ |
| Work on the extension  | [docs/README.md](docs/README.md), [docs/Architecture.md](docs/Architecture.md) |
| Add a balloon          | [docs/adding-balloon.md](docs/adding-balloon.md)                               |
| Make a video           | [video/README.md](video/README.md)                                             |
| Think of a video story | [video/docs/story.md](video/docs/story.md)                                     |
| Write or plan a post   | [video/docs/publishing.md](video/docs/publishing.md)                           |

Step-by-step instructions for the video work are in `.claude/skills/video-story`, `video-make` and `video-publish`. They are plain Markdown: read the `SKILL.md` yourself if your tool does not load skills.

## Rules

- Branch from `dev` as `feature/<name>` or `fix/<name>` and open a pull request to `dev`. Releases go from `dev` to `main`.
- Run `npm test` and `npm run build:chrome` before a pull request that touches the extension.
- Never publish a post, a release or a message without a clear yes from a maintainer.
- This repository is public. No passwords, personal data or generated videos in git.
- Never present Pop-a-loon as something that interrupts or distracts people.
