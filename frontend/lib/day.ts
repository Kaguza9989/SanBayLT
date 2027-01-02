import type { Leg } from "./shiftway";

export type DayPart="rest"|"walk"|"ride"|"transfer"|"wait"|"main"|"unknown";
type Segment={from:number;to:number;part:DayPart;returning:boolean};

// Minutes are continuous across midnight, as in backend.shiftway.journey.
// Do not infer a return, rest or access from a return-only timetable.
export function daySegments(leg: Leg, available: boolean) {
  const {out, back, start, end}=leg;
  const first=Math.min(0,out?.[0]??start);
  const last=Math.max(1440, (back?.[5]??end) + ((back?.[5]??end)>=1440?30:0));
  const segments:Segment[]=[];
  const totals:Record<DayPart,number>={rest:0,walk:0,ride:0,transfer:0,wait:0,main:0,unknown:0};
  function add(part:DayPart,from:number,to:number,returning=false){
    if(to<=from)return;
    segments.push({from,to,part,returning});
    totals[part]+=to-from;
  }
  function route(times:number[],returning=false){
    (["walk","ride","transfer","ride","walk"] as const).forEach((part,i)=>add(part,times[i],times[i+1],returning));
  }
  if(available && out){
    add("rest",first,out[0]);
    route(out);
    add("wait",out[5],start);
    add("main",start,end);
    if(back){
      add("wait",end,back[0],true);
      route(back,true);
      add("rest",back[5],last);
    }else add("unknown",end,last);
  }else add("unknown",first,last);
  return {segments,totals,first,last};
}
