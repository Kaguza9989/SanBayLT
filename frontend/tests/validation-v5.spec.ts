import { expect, test } from "@playwright/test";
import { defaults, income, params } from "../lib/shiftway";
import type { Recommendation } from "../lib/types";

test.use({ serviceWorkers: "block" });

test("Income Planner separates unknown, zero, tuition, grant and travel", () => {
  const job = { plan: { cost: 2500000, weeks: 13 }, salary: 9500000 } as Recommendation;
  const c = defaults(job, 3000000), s = params(job);
  expect(income(s,c,100)).toMatchObject({
    loss: 4500000, training: 936000, gross: 7936000, gap: 436000,
    monthly: 2972000, afterLiving: 4972000, payback: 3,
  });
  expect(income(s,{...c,expected:null},100)).toMatchObject({salary:null, monthly:null, payback:null});
  expect(income(s,{...c,expected:0},100)).toMatchObject({monthly:-6528000, payback:null});
  expect(income(s,{...c,expected:6528000},100)).toMatchObject({monthly:0, payback:null});
  expect(income(s,{...c,grant:9000000},100)).toMatchObject({grant:7936000, cost:0, payback:0});
  expect(income({...s,tuition:0},c,100).gross).toBe(5436000);
  expect(income({...s,weeks:0},c,100)).toMatchObject({gross:0, tuition:0, training:0, loss:0});
  expect(income({...s,fare:100000},{...c,lost:999999999,expected:4000000},100))
    .toMatchObject({loss:18000000, travel:4400000, afterLiving:-4400000, payback:null});
});

test("Show non-service days and transfer requirements, distinguish blank from zero", async ({page}) => {
  await page.goto("/shiftway");
  const heading = (name:string) => page.getByRole("heading",{name,exact:true});
  await expect(heading("Có cả lượt đi và về")).toBeVisible();
  await page.getByLabel(/Ngày nghỉ không có xe/).check();
  await expect(heading("Ngày nghỉ không có xe")).toBeVisible();
  await page.getByLabel(/Ngày nghỉ không có xe/).uncheck();
  await page.getByText("Giờ gốc, đi bộ và dự phòng", {exact:true}).click();
  await page.getByLabel("Thời gian tối thiểu để đổi xe").press("ArrowRight");
  await expect(heading("Không đủ thời gian đổi xe")).toBeVisible();
  await page.getByRole("button",{name:"Thu nhập",exact:true}).click();
  const salary = page.getByLabel("Thu nhập mới / tháng");
  await salary.clear();
  await expect(page.getByText(/Chưa rõ thu nhập mới. Nhập/)).toBeVisible();
  await expect(page.getByText("Không hoàn vốn",{exact:true})).toHaveCount(0);
  await salary.fill("0");
  await expect(page.getByText("Không hoàn vốn",{exact:true})).toHaveCount(3);
  await page.getByLabel("Số tuần học").fill("0");
  await expect(page.getByLabel("Học phí",{exact:true})).toBeDisabled();
});

test("Career handoff stays in memory, disappears after discard or reload", async ({page}) => {
  await page.goto("/career");
  const click=(name:string)=>page.getByRole("button",{name,exact:true}).first().click();
  await click("Lao động nông nghiệp");
  await click("Phân tích kỹ năng");
  for (const name of [/Quản lý vật tư/,/Vận hành thiết bị/])
    await page.getByRole("checkbox",{name}).check();
  await click("Xem nghề và lộ trình");
  await expect(page.getByRole("button",{name:"Trước và sau",exact:true})).toBeVisible();
  expect(await page.evaluate(() => [sessionStorage.length, localStorage.getItem("terrawing-active-plan")])).toEqual([0,null]);
  await page.getByRole("link",{name:"Lộ trình chuyển nghề",exact:true}).first().click();
  await click("Áp dụng hồ sơ của bạn");
  await expect(page.getByText(/Đang dùng hồ sơ từ Tư vấn AI/)).toBeVisible();
  await click("Bỏ hồ sơ tạm");
  await expect(page.getByText(/hồ sơ từ Tư vấn AI|Có sẵn hồ sơ/)).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading",{name:"Có cả lượt đi và về"})).toBeVisible();
  await expect(page.getByText(/hồ sơ từ Tư vấn AI|Có sẵn hồ sơ/)).toHaveCount(0);
});
