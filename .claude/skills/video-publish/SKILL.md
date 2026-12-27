---
name: video-publish
description: Write the post for a finished Pop-a-loon video, covering the voice-over instructions, captions, hashtags, music mood, cover and date for Instagram, TikTok and Meta Muse, and update the content plan. Use when asked for a caption, a Muse prompt or file, or to plan or schedule videos.
---

# Prepare a post

Read `video/docs/publishing.md` first.

1. Run `node render.mjs film-<code> --check out/film-<code>.mp4` in `video/`, and use those times in the job. No mp4? Render it first (`video-make`).
2. Copy the job of a similar post from `video/posts/` and change every part: file name, date, voice-over, pop times, length, cover, captions.
3. Check facts that can change (season, version, law) again for the day of the post.
4. Go through "Before you hand over" in the manual.
5. Update the row in `video/posts/contentplan.md`.
6. Give the user the mp4 and the job text together.

**Stop:** never publish, schedule or send anything yourself. The user does that, or says "POST" for one specific job.
