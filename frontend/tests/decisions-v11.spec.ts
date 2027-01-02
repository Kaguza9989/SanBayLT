import {test,expect,type Page} from "@playwright/test";
test.use({serviceWorkers:"block"});
const action=(page:Page,name:string)=>page.getByRole("button",{name,exact:true});
async function recommendation(page:Page){
 await page.goto("/");
 await action(page,"Xem gợi ý nghề").click();
 const result=page.locator("#quick-result");
 await expect(result.getByRole("heading").first()).toContainText("Nhân viên kho vận");
 return result;
}
test("Năm chặng dùng kết quả hồ sơ đang chọn, vào thẳng Passport bằng bàn phím",async({page})=>{
 await page.goto("/");
 const steps=page.locator('#story [role=tab]');
 await expect(steps).toHaveCount(5);
 await steps.first().press("ArrowRight");
 await expect(steps.nth(1)).toBeFocused();
 await expect(page.locator("#story-detail")).toContainText("Quản lý tồn kho");
 await steps.nth(1).press("ArrowRight");
 await expect(page.locator("#story-detail")).toContainText("2.500.000");
 await steps.nth(2).press("ArrowRight");
 await expect(page.locator("#story-detail")).toContainText("Lỡ lượt về");
 await steps.nth(3).press("End");
 await page.locator("#story-detail").getByRole("link",{name:/Passport/}).press("Enter");
 await expect(page.getByRole("button",{name:"Passport",exact:true})).toHaveAttribute("aria-pressed","true");
 await expect(page.getByText(/TerraWing Passport · Hồ sơ chuyển nghề cá nhân/)).toBeVisible();
 await expect(page.locator("#shiftway")).toContainText("Nhân viên kho vận");
 expect(new URL(page.url()).search).toBe("");
});

test("Gợi ý dời xe là thao tác thật, so chi phí và điều kiện, giữ kịch bản rồi hoàn tác",async({page})=>{
 const result=await recommendation(page);
 await expect(result).toContainText(/\/100/);
 await expect(result).toContainText("Thu nhập giả định");
 await expect(result).toContainText("10 phút");
 const response=page.waitForResponse(r=>r.url().endsWith('/api/shiftway')&&r.request().postDataJSON().shuttle===10);
 await result.getByRole("button",{name:"Thử phương án này"}).click();
 const rows=await (await response).json();
 expect(rows[0].work.back).toBeNull();
 expect(rows[2].work.back[1]).toBe(1325);
 await expect(result).toContainText("22:05");
 await expect(result).toContainText("Chi phí chuyển nghề không đổi");
 await expect(result).toContainText("Nghiệp vụ kho");
 await result.getByRole("link",{name:"Xem lộ trình đầy đủ"}).click();
 await expect(page.locator("#career-trial")).toContainText("22:05");
 await action(page,"Trước và sau").click();
 await expect(page.getByLabel(/Dời giờ xe về/)).toHaveValue("10");
 await page.getByLabel("Ngân sách sẵn có (₫)").fill("500000");
 await page.getByRole("link",{name:"Lộ trình chuyển nghề",exact:true}).first().click();
 await action(page,"Áp dụng hồ sơ của bạn").click();
 await action(page,"Trước và sau").click();
 await expect(page.getByLabel(/Dời giờ xe về/)).toHaveValue("10");
 await expect(page.getByLabel("Ngân sách sẵn có (₫)")).toHaveValue("500000");
 await page.getByRole("link",{name:"Khám phá nghề",exact:true}).first().click();
 await expect(page.locator("#career-trial")).toContainText("22:05");
 await page.locator("#career-trial").getByRole("button",{name:"Khôi phục phương án gốc"}).click();
 await expect(page.locator("#career-trial")).toContainText("Lỡ lượt về");
 await expect(page.locator("#career-trial")).not.toContainText("Đang thử");
 await expect(page.locator("#career-trial").getByRole("button",{name:"Khôi phục phương án gốc"})).toHaveCount(0);
 await expect(page.locator("#career-trial").getByRole("button",{name:"Hoàn tác"})).toHaveCount(0);
 await action(page,"Trước và sau").click();
 await expect(page.getByLabel(/Dời giờ xe về/)).toHaveValue("0");
 expect(await page.evaluate(()=>[sessionStorage.length, Object.keys(localStorage).filter(k=>k!=="aero-display")])).toEqual([0,[]]);
});

test("Ba nghề khác nhau so cùng tiêu chí, đổi nghề không chọn trùng",async({page})=>{
 const result=await recommendation(page);
 await result.getByRole("link",{name:"Xem lộ trình đầy đủ"}).click();
 await page.getByText("So sánh với nghề khác",{exact:true}).click();
 const compare=page.locator("#career-compare");
 await compare.getByRole("button",{name:"Thêm nghề thứ ba"}).click();
 await expect(compare.locator('tbody tr')).toHaveCount(3);
 const names=await compare.locator("tbody th").allTextContents();
 expect(new Set(names).size).toBe(3);
 const second=compare.getByLabel("Nghề đối chiếu", {exact:true}), third=compare.getByLabel("Nghề thứ ba",{exact:true});
 expect(await third.locator("option").evaluateAll(opts=>opts.map(o=>(o as HTMLOptionElement).value))).not.toContain(await second.inputValue());
 await expect(compare).toContainText(/Thu nhập/);
 await expect(compare).toContainText(/Di chuyển/);
 await page.setViewportSize({width:390,height:844});
 const minCellWidth=await compare.locator("tbody tr:first-child td").evaluateAll(cells=>Math.min(...cells.map(c=>c.getBoundingClientRect().width)));
 expect(minCellWidth).toBeGreaterThan(200);
 await page.setViewportSize({width:1280,height:720});
 await compare.getByRole("button",{name:"Bỏ nghề thứ ba"}).click();
 await expect(compare.locator('tbody tr')).toHaveCount(2);
});

test("Kết quả lịch cũ không vượt qua lần chọn hồ sơ khác",async({page})=>{
 const result=await recommendation(page);
 let unblock!:()=>void;
 const hold=new Promise<void>(resolve=>{unblock=resolve});
 await page.route("**/api/shiftway",async route=>{
   if(route.request().postDataJSON()?.shuttle===10)await hold;
   await route.continue().catch(()=>{});
 });
 const issued=page.waitForRequest(r=>r.url().endsWith("/api/shiftway")&&r.postDataJSON().shuttle===10);
 await result.getByRole("button",{name:"Thử phương án này"}).click();
 await issued;
 await action(page,"Công nhân sản xuất").click();
 await action(page,"Xem gợi ý nghề").click();
 await expect(result.getByRole("heading").first()).toBeVisible();
 const current=await result.innerText();
 unblock();
 await page.waitForTimeout(350);
 expect(await result.innerText()).toBe(current);
 await expect(result).not.toContainText("22:05");
});


test("Có lãi so với việc cũ vẫn chưa đủ sống, không biến thành đáp ứng tài chính",async({page})=>{
 await page.goto("/shiftway");
 await action(page,"Thu nhập").click();
 await page.getByLabel(/Sinh hoạt/).first().fill("15000000");
 await action(page,"Rào cản").click();
 const finance=page.getByRole("row").filter({hasText:"Khả năng tài chính & hoàn vốn"});
 await expect(finance).toContainText("Chưa đáp ứng");
 await expect(finance).toContainText("sinh hoạt");
});
test("Đổi cách đến điểm đón phải tính đồng thời thời gian, vé và hoàn tác",async({page})=>{
 await page.goto("/shiftway");
 await action(page,"Trước và sau").click();
 const response=page.waitForResponse(r=>r.url().endsWith("/api/shiftway")&&r.request().postDataJSON().walk===0);
 await page.getByLabel("Đến điểm đón", {exact:true}).selectOption("pickup");
 const rows=await(await response).json();
 expect(rows[3].work.out[0]).toEqual(rows[3].work.out[1]);
 const fare=page.getByLabel("Tổng tiền đi lại mỗi lượt (₫)");
 await fare.fill("20000");
 await expect(page.getByText(/Chi phí chuyển nghề tăng 576.000/)).toBeVisible();
 await action(page,"Hoàn tác").click();
 await expect(fare).toHaveValue("12000");
 await action(page,"Đặt lại gốc").click();
 await expect(page.getByLabel("Đến điểm đón", {exact:true})).toHaveValue("walk");
 await expect(page.getByLabel(/Dời giờ xe về/)).toHaveValue("0");
 await action(page,"Đặt lại gốc").click();
 await action(page,"Hoàn tác").click();
 await expect(page.getByLabel("Đến điểm đón", {exact:true})).toHaveValue("pickup");
});

test("Năm bước chuyển nghề không cắt chữ ở chế độ chữ lớn trên màn hình 320 px",async({page})=>{
 await page.addInitScript(()=>localStorage.setItem("aero-display",JSON.stringify([true,true,false])));
 await page.setViewportSize({width:320,height:740});
 await page.goto("/");
 await page.locator("#story").scrollIntoViewIfNeeded();
 const metrics=await page.evaluate(()=>{
  const tabs=[...document.querySelectorAll<HTMLElement>("#story [role=tab]")];
  return {
   overflow:document.documentElement.scrollWidth-innerWidth,
   clipped:tabs.filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>({text:b.textContent?.trim(),sw:b.scrollWidth,cw:b.clientWidth})),
  };
 });
 expect(metrics.overflow).toBeLessThanOrEqual(0);
 expect(metrics.clipped).toEqual([]);
});

test("1 nghề hoặc trường số rỗng trên /career không vỡ trang, ẩn nút so sánh và hiện dấu —", async ({page}) => {
 const errors: string[] = [];
 page.on("pageerror", (e) => errors.push(e.message));
 page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

 for (const count of [1, 2]) {
  await page.unroute("**/api/match");
  await page.route("**/api/match", async (route) => {
   const res = await route.fetch();
   const json = await res.json();
   json.matches = json.matches.slice(0, count).map((m: Record<string, unknown>, idx: number) =>
    idx === count - 1
     ? { ...m, salary: null, distance: null, commute_cost: null, plan: { ...(m.plan as Record<string, unknown>), cost: null } }
     : m
   );
   json.target = json.matches[0].id;
   await route.fulfill({ response: res, json });
  });
  await page.goto("/career");
  await action(page, "Lao động nông nghiệp").click();
  await action(page, "Phân tích kỹ năng").click();
  await action(page, "Xem nghề và lộ trình").click();
  await expect(page.locator("#career-results")).toBeVisible();
  if (count === 1) {
   await expect(page.getByRole("button", { name: /So sánh tối đa 3 nghề/ })).toHaveCount(0);
   await expect(page.locator("#career-compare")).toHaveCount(0);
   await expect(page.locator("#career-results + .split")).toContainText("—");
  } else {
   await expect(page.getByRole("button", { name: /So sánh tối đa 3 nghề/ })).toHaveCount(1);
   await page.locator("#career-compare summary").click();
   await expect(page.locator("#career-compare tbody tr")).toHaveCount(2);
   await expect(page.locator("#career-compare")).toContainText("—");
   await expect(page.locator("#career-compare").getByRole("button", { name: /Thêm nghề thứ ba/ })).toHaveCount(0);
  }
  await expect(page.locator("main")).not.toContainText(/\bNaN\b|\bundefined\b/);
 }
 expect(errors).toEqual([]);
});

test("Đổi hồ sơ không để sót nhãn Hồ sơ mẫu, bước 3 cập nhật đúng và TrialPreview nêu chính xác điều kiện còn lại", async ({page}) => {
 await page.goto("/");
 await page.locator("#story-03").click();
 await expect(page.locator("#story-detail")).toContainText("2.500.000");
 await action(page, "Công nhân sản xuất").click();
 await expect(page.locator("#story-detail")).toContainText("Công nhân sản xuất");
 await page.locator("#story-detail").getByRole("button", { name: /Tính nhanh cho hồ sơ này/ }).click();
 await expect(page.locator("#story-detail")).toContainText(/tuần/);
 await expect(page.locator("#quick-result")).toBeVisible();
 await page.locator("#quick-result").getByRole("button", { name: "Thử phương án này" }).click();
 await expect(page.locator("#quick-result")).toContainText("Kỹ năng vẫn cần xác minh.");
 await expect(page.locator("#quick-result")).not.toContainText("Kỹ năng và chứng chỉ vẫn cần xác minh.");
 await page.locator("#quick-result").getByRole("link", { name: "Xem lộ trình đầy đủ" }).click();
 await expect(page.locator("#career-results")).toContainText("Hồ sơ mẫu");
 await action(page, "Sửa hồ sơ").click();
 await action(page, "Sinh viên công nghệ thông tin").click();
 await action(page, "Phân tích kỹ năng").click();
 await action(page, "Xem nghề và lộ trình").click();
 await expect(page.locator("#career-results")).toBeVisible();
 await expect(page.locator("#career-results")).not.toContainText("Hồ sơ mẫu");

 // Education-only unmet on /career still explains the remaining condition
 await page.route("**/api/match", async (route) => {
  const res = await route.fetch();
  const json = await res.json();
  const target = json.matches.find((m: { id: string }) => m.id === json.target) ?? json.matches[0];
  target.missing = [];
  target.missing_certificates = [];
  target.education_met = false;
  target.education = "Cao đẳng";
  target.plan = { ...target.plan, weeks: 0, cost: 0, courses: [], feasible: true };
  target.schedule_conflicts = [];
  await route.fulfill({ response: res, json });
 });
 await page.goto("/career");
 await action(page, "Lao động nông nghiệp").click();
 await action(page, "Phân tích kỹ năng").click();
 await action(page, "Xem nghề và lộ trình").click();
 await expect(page.locator("#career-trial")).toContainText("Học vấn vẫn cần xác minh.");
});
