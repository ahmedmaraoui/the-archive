#!/usr/bin/env node
/* Bakes content.js into index.html (English) so the page is fully readable
   without JavaScript and by any crawler. No dependencies.
   Usage:  node scripts/prerender.js
   Run it after editing content.js, before you deploy. Safe to run repeatedly. */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const sandbox = { window: {} };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
for (const file of ["content.js", "js/render.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), sandbox, { filename: file });
}

const html = sandbox.window.ArchiveRender.renderPage(sandbox.window.ARCHIVE_CONTENT, "en");
const indexPath = path.join(root, "index.html");
const index = fs.readFileSync(indexPath, "utf8");
const start = "<!--RENDER:START-->";
const end = "<!--RENDER:END-->";
const a = index.indexOf(start);
const b = index.indexOf(end);
if (a === -1 || b === -1) {
  console.error("Could not find the RENDER:START / RENDER:END markers in index.html.");
  process.exit(1);
}
let out = index.slice(0, a + start.length) + "\n" + html + "\n" + index.slice(b);

// SEO tags that need the public address. Left out until meta.siteUrl is set.
const meta = sandbox.window.ARCHIVE_CONTENT.meta;
const ms = "<!--META:START-->", me = "<!--META:END-->";
const i = out.indexOf(ms), j = out.indexOf(me);
if (i !== -1 && j !== -1) {
  const url = String(meta.siteUrl || "");
  let tags = "  <!-- Set meta.siteUrl in content.js and re-run this script to add canonical / og:url / og:image. -->";
  if (url && !/^\[.*\]$/.test(url)) {
    const base = url.endsWith("/") ? url : url + "/";
    tags = '  <link rel="canonical" href="' + base + '">\n  <meta property="og:url" content="' + base + '">';
    if (fs.existsSync(path.join(root, "assets/og-image.jpg"))) {
      tags += '\n  <meta property="og:image" content="' + base + 'assets/og-image.jpg">';
    }
  }
  out = out.slice(0, i + ms.length) + "\n" + tags + "\n" + out.slice(j);
}
fs.writeFileSync(indexPath, out);
console.log("index.html updated (" + Math.round(html.length / 1024) + " KB of content).");
