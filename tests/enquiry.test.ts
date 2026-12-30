import { expect, it, vi, afterEach } from "vitest";
import handler from "../pages/api/enquiry";
afterEach(() => {vi.unstubAllGlobals();vi.unstubAllEnvs()});
it("requires consent and guardian details before forwarding an enquiry", async () => {
  vi.stubEnv("WEB3FORMS_ACCESS_KEY","mock");
  const send = vi.fn().mockResolvedValue({ok:true,json:async()=>({success:true})});
  vi.stubGlobal("fetch",send);
  const headers = {origin:"http://localhost",host:"localhost","content-type":"application/json"};
  const submit = async (payload:object) => {
    let status = 0;
    const res = {status(n:number){status=n;return this},end(){},json(){}};
    await handler({method:"POST",headers,body:{name:"Example",email:"test@example.org",phone:"1234567890",message:"Question",...payload}},res);
    return status;
  };
  const course = {kind:"course",age:"14",target:"Kathak"};
  expect(await submit({...course,guardian:"Example"})).toBe(400);
  expect(await submit({...course,consent:true})).toBe(400);
  expect(await submit({...course,age:20,consent:false})).toBe(400);
  expect(send).not.toHaveBeenCalled();
  expect(await submit({...course,consent:true,guardian:"Example"})).toBe(200);
  expect(JSON.parse(send.mock.calls[0][1].body).message).toContain("Kathak");
  expect(await submit({kind:"venue",consent:true,target:"Vedika",date:"2027-06-15",type:"Music",attendees:5})).toBe(200);
  expect(await submit({kind:"contact",consent:true,subject:"Visit"})).toBe(200);
  send.mockResolvedValueOnce({ok:false});
  expect(await submit({...course,age:20,consent:true})).toBe(502);
});
