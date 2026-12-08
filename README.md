# famops (demo)

A clickable demo of the new-look task and project tracker. All names, projects and tasks are made up, and nothing leaves the browser: a small in-page fake backend (`public/demo-api.js`) answers the app's `/api` calls and saves changes in localStorage. "Reset demo data" in the sidebar restores the starting data.

- `public/index.html`: the app
- `public/demo-api.js`: sample data and fake backend
- `wrangler.jsonc`: static assets only, no build step

Deploy: connect the repo in Cloudflare Workers Builds with build command empty and deploy command `npx wrangler deploy`.
