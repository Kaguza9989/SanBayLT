// Run with the isolated QA instance already listening. Block all external requests.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const require = createRequire(new URL("../../frontend/package.json", import.meta.url));
const { chromium } = require("playwright");
const sharp = require("sharp");
const out = resolve(process.argv[2] ?? ".runtime/v5/visual");
mkdirSync(out, { recursive:true });
const browser = await chromium.launch();
const results=[];
try {
  for (const width of [390,1366]) for (const theme of ["light","dark"]) {
    const page = await browser.newPage({ viewport:{width,height:900}, reducedMotion:"reduce", serviceWorkers:"block" });
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("console",m=>{ if (m.type()==="error") errors.push(m.text().slice(0,100)) });
    await page.route("**/*",r=>new URL(r.request().url()).origin==="http://localhost:3000" ? r.continue() : r.abort());
    await page.goto("http://localhost:3000/shiftway");
    const button = name=>page.getByRole("button",{name,exact:true}).first().click();
    const heading = name=>page.getByRole("heading",{name,exact:true}).waitFor();
    await heading("Có cả lượt đi và về");
    if(theme==="dark"){
      if(width<500) {
        await button("Menu");
        await button("Tối");
        await page.keyboard.press("Escape");
      } else await button("Đổi giao diện");
    }
    await page.locator('html[data-theme="'+theme+'"]').waitFor();
    async function capture(state) {
      await page.evaluate(async()=>{ await document.fonts.ready; });
      const panel = page.locator("#shiftway");
      const file = [state,width,theme].join("-")+".webp";
      await sharp(await panel.screenshot({ animations:"disabled", timeout:10000 })).resize({width:width<500?width:1100,withoutEnlargement:true}).webp({quality:78}).toFile(resolve(out,file));
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
      const invalid=/NaN|undefined|Infinity/.test(await panel.innerText());
      results.push({file,overflow,invalid,errors:[...errors]});
    }
    await capture("shift");
    await page.getByLabel(/Ngày nghỉ không có xe/).check();
    await heading("Ngày nghỉ không có xe");
    await capture("holiday");
    await page.getByLabel(/Ngày nghỉ không có xe/).uncheck();
    await heading("Có cả lượt đi và về");
    await button("Thu nhập");
    await capture("income");
    await page.getByLabel("Thu nhập mới / tháng").clear();
    await capture("unknown");
    await button("Policy Lab");
    await capture("policy");
    await page.close();
  }
  writeFileSync(resolve(out,"review.json"),JSON.stringify(results,null,2)+"\n");
  assert.deepEqual(results.filter(r=>r.overflow>1 || r.invalid || r.errors.length),[]);
  console.log(results.length,"screens, no horizontal overflow, invalid values or JS/console errors");
} finally { await browser.close(); }
