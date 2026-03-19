import{c as r,q as i,h as n}from"./index-Bw05vC8X.js";import{u as o,a as u}from"./useMutation-e_ghKcZb.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y=r("Phone",[["path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",key:"foiqr5"}]]);function g(){return o({queryKey:["site_settings"],queryFn:async()=>{const{data:a,error:e}=await n.from("site_settings").select("*");if(e)throw e;const s={};for(const t of a??[])s[t.key]=t.value;return s},staleTime:1e3*60*10})}function m(){const a=i();return u({mutationFn:async({key:e,value:s})=>{const{error:t}=await n.from("site_settings").upsert({key:e,value:s,updated_at:new Date().toISOString()});if(t)throw t},onSuccess:()=>a.invalidateQueries({queryKey:["site_settings"]})})}export{y as P,m as a,g as u};
