# Content scripts

## spawn-balloon

This script is sent to a tab and will spawn a balloon.

It will add a [balloon container](#balloon-container) to the page if its not already in the page. After this it will gather all balloon types and their spawn chances and pick a random balloon to spawn. The balloon is added to the page once its images, styles and sound are loaded.

### Balloon container

This is a div element (`#pop-a-loon-container`) added directly to the body of the page a balloon is sent to, or to the full-screen element when there is one. It is the only thing Pop-a-loon adds to a page. Balloons, pop effects and `<style>` elements all go inside it, through `getBalloonContainer()`.

A `<style>` element applies to the whole page, wherever it is placed. So in the stylesheets in `resources/balloons`:

- every selector starts with `#pop-a-loon-container`
- every `@keyframes` name starts with `pop-a-loon-`

[`tests/page-isolation.test.ts`](/tests/page-isolation.test.ts) checks this.
