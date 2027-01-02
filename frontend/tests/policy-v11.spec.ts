import {test,expect,type Page} from "@playwright/test";
import {money} from "../lib/types";
import type { Schedule } from "../lib/shiftway";
test.use({serviceWorkers:"block"});
const action=(p:Page,name:string)=>p.getByRole("button",{name,exact:true});
const table=(p:Page)=>p.getByRole("table",{name:/Chi phí và khả năng tiếp cận/});
const criteria=(p:Page)=>p.getByRole("region",{name:"Kết quả bố trí nguồn lực"});
test("Policy Lab minh bạch cùng số suất và đổi được lịch, quỹ, sức chứa ngay trong bảng",async({page})=>{
 const fetched=page.waitForResponse(r=>r.url().endsWith("/api/shiftway"));
 await page.goto("/shiftway#policy");
 const data:Schedule[]=await (await fetched).json();
 expect(data.map(row=>row.methods[2].both)).toEqual([3,4,5,5]);
 await expect(criteria(page)).toContainText("10 đủ điều kiện");
 await expect(criteria(page)).toContainText("7 chưa được bố trí");
 await expect(criteria(page)).toContainText("8 đủ điều kiện");
 await expect(criteria(page)).toContainText("2.523.000");
 await expect(criteria(page)).toContainText(/75%.*2.*0/);
 const change=async(title:string, key:string)=>{
   const changed=page.waitForResponse(r=>r.url().endsWith("/api/shiftway"));
   await page.getByLabel(title,{exact:true}).press(key);
   const response=await changed;
   const rows:Schedule[]=await response.json();
   const p=response.request().postDataJSON();
   for(const [i,row] of rows.entries()){
     const m=row.methods[2];
     expect(m.spent+m.remaining).toBe(p.budget);
     const tr=table(page).getByRole("row").nth(i+1);
     await expect(tr).toContainText(m.both+" / "+m.total);
     await expect(tr).toContainText(money(m.spent));
     await expect(tr).toContainText(money(m.remaining));
     expect(m.both).toBeLessThanOrEqual(m.eligible);
   }
   return p;
 };
 expect((await change("Bắt đầu lớp gốc","ArrowRight")).lesson).toBe(1085);
 expect((await change("Dời lớp cho B và D","ArrowLeft")).delay).toBe(25);
 expect((await change("Dời xe về cho C và D","ArrowRight")).shuttle).toBe(35);
 expect((await change("Quỹ hỗ trợ","Home")).budget).toBe(0);
 await expect(criteria(page)).toContainText("12 chưa được bố trí");
 expect((await change("Ghế mỗi chuyến","Home")).bus).toBe(0);
 expect((await change("Chỗ học","Home")).seats).toBe(0);
 await expect(page.getByText(/2.523.000/)).toHaveCount(0);
});
test("Không báo số cũ khi quỹ mới đang tính, chuyển kịch bản không làm mất phương án",async({page})=>{
 await page.goto("/shiftway#policy");
 await expect(table(page)).toBeVisible();
 let done!:()=>void;
 const gate=new Promise<void>(resolve=>{done=resolve});
 await page.route("**/api/shiftway",async r=>{
   if(r.request().postDataJSON().budget===0)await gate;
   await r.continue().catch(()=>{});
 });
 const issued=page.waitForRequest(r=>r.url().endsWith("/api/shiftway")&&r.postDataJSON().budget===0);
 await page.getByLabel("Quỹ hỗ trợ",{exact:true}).press("Home");
 await issued;
 try {
   await expect(page.getByRole("button",{name:/D · Phối hợp/})).not.toContainText("5 / 12");
   await expect(criteria(page)).toHaveCount(0);
   await page.getByLabel("Quỹ hỗ trợ",{exact:true}).press("End");
   await expect(criteria(page)).toBeVisible();
 } finally {done();}
 await page.getByRole("button",{name:/C · Dời xe/}).click();
 await action(page,"Trước và sau").click();
 await expect(page.getByLabel(/Dời giờ học/)).toHaveValue("0");
 await expect(page.getByLabel(/Dời giờ xe về/)).toHaveValue("30");
 await page.getByLabel(/Dời giờ xe về/).fill("10");
 await action(page,"Policy Lab").click();
 await expect(page.getByLabel("Dời lớp cho B và D")).toHaveValue("30");
 await expect(page.getByLabel("Quỹ hỗ trợ",{exact:true})).toHaveValue("40000000");
 await expect(page.getByRole("button",{name:/C · Dời xe/})).toHaveAttribute("aria-pressed","true");
});
