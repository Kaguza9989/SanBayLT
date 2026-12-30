# Hợp đồng mô-đun đề xuất nghề nghiệp

Các số trong ví dụ chỉ minh họa kiểu dữ liệu. Tiền luôn tính bằng đồng.

```ts
type Profile = {education:string, occupation:string, experience:string, skills:string[], certificates:string[], salary:number, area:string, availability:string, budget:number, interests:string, completed:string[], target:string}
type Job = {id:string,title:string,sector:string,company:string,area:string,lat:number,lng:number,salary:number,education:string,required:string[],preferred:string[],certificates:string[],demand:number,deadline:string,source:string,verified:boolean}
type Course = {id:string,title:string,provider:string,skills:string[],prerequisites:string[],certificates:string[],cost:number,weeks:number,capacity:number,schedule:string,area:string,lat:number,lng:number}
type Place = {name:string,type:string,lat:number,lng:number}
type Catalog = {jobs:Job[],courses:Course[],skills:string[],areas:{name:string,lat:number,lng:number}[],sectors:string[],places:Place[]}
type Plan = {mode:'cost'|'time'|'reuse',courses:Course[],cost:number,weeks:number,feasible:boolean,uncovered:string[],reused:string[]}
type Recommendation = Job & {
  score:number, matched:string[], missing:string[], preferred_matched:string[], missing_certificates:string[], education_met:boolean, reasons:string[], distance:number|null, commute_cost:number|null, plan:Plan, components:Record<string,number>
}
type GraphNode = {id:string, label:string, type:'current'|'skill'|'certificate'|'course'|'school'|'company'|'job'|'target', missing:boolean, detail:string}
type GraphEdge = {source:string,target:string,label:string}
type Result = {matches:Recommendation[],target:string,plans:Plan[],graph:{nodes:GraphNode[],edges:GraphEdge[]},inferred:{skill:string,reason:string}[],skills:string[],certificates:string[],model:string,weights:Record<string,number>}
```

POST /api/match

```json
{"profile":{"occupation":"Lao động nông nghiệp","experience":"Tôi làm nông nghiệp 10 năm, có kinh nghiệm vận hành máy móc, quản lý vật tư, tốt nghiệp THPT.","education":"THPT","area":"Lộc An – Bình Sơn","skills":["Vận hành thiết bị","Quản lý vật tư"],"certificates":[],"budget":3500000,"interests":"Kho vận","completed":[],"salary":8000000,"availability":"Buổi tối","target":""},"target":"J01","mode":"cost","demo":true}
```

- J01 là Nhân viên kho vận. Dùng target để tìm trong matches theo id, không thay đổi thứ tự xếp theo điểm khi đổi target. Giá trị mặc định là nghề xếp đầu.
- Gợi ý inferred chỉ là đề nghị xác nhận, cần thêm thủ công vào skills rồi gọi lại. completed là mã các khóa người học xác nhận hoàn thành, cần chủ động xác nhận trước khi thêm.
- education chọn THCS, THPT, Trung cấp, Cao đẳng, Đại học, Sau đại học. area lấy từ catalog.areas[].name.
- distance tính theo km đường chim bay, commute_cost là chi phí một lượt ước tính. Điểm phù hợp 0–100 dùng khám phá, độc lập với điều kiện bắt buộc. feasible chỉ đề cập khóa kỹ năng và chứng nhận mô phỏng. Cần kiểm tra học vấn, ngân sách, lịch học riêng.
- Mọi việc làm, trường, học phí, tọa độ và lương mẫu đều là mô phỏng.
