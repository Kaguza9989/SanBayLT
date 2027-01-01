import {test,expect} from "@playwright/test";
import {parseVoiceTranscript as parse} from "../lib/voice-parser";

test("spoken budgets, negation and aspirations cannot manufacture experience or availability", () => {
  expect(parse("Tôi có khoảng ba triệu nhưng không có kinh nghiệm.")).toMatchObject({budget:3000000, interests:""});
  expect(parse("Chưa làm nông, bán hàng hay phụ kho. Không thể học buổi tối.")).toMatchObject({occupation:"",interests:"",availability:""});
  expect(parse("Chưa từng phụ kho nhưng từng bán hàng. Muốn làm kho vận.")).toMatchObject({occupation:"Bán hàng",interests:"Kho vận"});
  expect(parse("Tôi muốn làm nông. Không ở Long Thành.")).toMatchObject({occupation:"",area:""});
  expect(parse("Tôi ở Lộc An, đã làm vườn. Không muốn làm ở kho.")).toMatchObject({occupation:"Làm vườn / Nông nghiệp",interests:"",area:"Lộc An – Bình Sơn"});
  expect(parse("Chỉ có 3 trăm nghìn đồng.").budget).toBe(300000);
  expect(parse("Tôi học 3 trường.").budget).toBeNull();
});

test("the public entry explains simulation and sends no information to Forms",async ({page})=>{
  const formRequests:string[]=[];
  page.on("request",r=>{if(/forms\.gle|google\.com\/forms/.test(r.url())) formRequests.push(r.url())});
  await page.goto("/");
  await expect(page.locator("main > section")).toHaveCount(5);
  await expect(page.locator(".hero")).toContainText("Bản trải nghiệm sử dụng dữ liệu mô phỏng.");
  await expect(page.locator("main")).not.toContainText(/CP-SAT|21:55|bỏ việc|Kết quả thật từ API/);
  const survey=page.locator("main").getByRole("link",{name:"Góp ý cho TerraWing"});
  await expect(survey).toHaveAttribute("href","https://forms.gle/Kmvwy9Giiq8DvqGb9");
  await expect(survey).toHaveAttribute("target","_blank");
  await expect(survey).toHaveAttribute("rel",/noreferrer/);
  expect(formRequests).toEqual([]);
});

test("all five sample backgrounds use live matching and transfer the result without storing the profile", async({page})=>{
  await page.goto("/");
  const area = page.locator("#journey");
  const profiles=area.getByRole("group",{name:"Chọn hồ sơ mẫu"}).getByRole("button");
  await expect(profiles).toHaveCount(5);
  for(let i=0;i<5;i++){
    await profiles.nth(i).click();
    await expect(area.getByRole("checkbox").first()).toBeChecked();
    const response=page.waitForResponse(r=>r.url().endsWith("/api/demo/match")&&!r.request().postDataJSON().target);
    await area.getByRole("button",{name:"Xem gợi ý nghề"}).click();
    const result=await (await response).json();
    const job=result.matches.find((v:{id:string})=>v.id===result.target);
    const output=area.locator("#quick-result");
    await expect(output).toContainText(job.title);
    await expect(output).toContainText("Chi phí");
    await expect(output).toContainText("Đi lại");
    await expect(output).toContainText("Cần bổ sung");
    if(i===4){
      await area.getByRole("link",{name:"Xem lộ trình đầy đủ"}).click();
      await expect(page).toHaveURL(/\/career$/);
      await expect(page.locator("#career-results")).toContainText(job.title);
      const store=await page.evaluate(()=>JSON.stringify([sessionStorage,localStorage]));
      expect(store).not.toContain(job.title);
      expect(store).not.toContain("skills");
      await page.reload();
      await expect(page.locator("#career-results")).toHaveCount(0);
    }
  }
});

test("the quick flow accepts uncertainty and recovers from failed matching",async({page})=>{
  await page.goto("/");
  const area=page.locator("#journey");
  for(const el of await area.getByRole("checkbox").all()) await el.uncheck();
  const show=area.getByRole("button",{name:"Xem gợi ý nghề"});
  await expect(show).toBeDisabled();
  await area.getByRole("checkbox").first().check();
  let reject=true;
  await page.route("**/api/demo/match",r=>{
    if(reject && !r.request().postDataJSON().target) {
      reject=false;
      return r.abort();
    }
    return r.continue();
  });
  await show.click();
  await expect(area.getByRole("alert")).toBeVisible();
  await show.click();
  await expect(page.locator("#quick-result")).toBeVisible();
  await area.getByRole("checkbox").first().uncheck();
  await expect(page.locator("#quick-result")).toHaveCount(0);
});
