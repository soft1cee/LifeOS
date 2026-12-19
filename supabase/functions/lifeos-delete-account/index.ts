Deno.serve(async (req: Request) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  };
  const reply=(status: number,message: string)=>new Response(JSON.stringify({message}),{status,headers});
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
  if(req.method!=="POST")return reply(405,"Method not allowed");
  const bearer=req.headers.get("authorization")||"";
  const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!key||!bearer.startsWith("Bearer "))return reply(401,"Unauthorized");
  try{
    const raw=await req.text();if(raw.length>2048)return reply(413,"Request too large");
    const {password}=JSON.parse(raw);
    if(typeof password!=="string"||password.length<6||new TextEncoder().encode(password).length>72)return reply(400,"Invalid password");
    const adminHeaders={apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"};
    const userResponse=await fetch(url+"/auth/v1/user",{headers:{apikey:key,Authorization:bearer}});
    if(!userResponse.ok)return reply(401,"Unauthorized");
    const user=await userResponse.json();
    if(!user.id||!user.email)return reply(401,"Unauthorized");
    const verify=await fetch(url+"/auth/v1/token?grant_type=password",{
      method:"POST",headers:adminHeaders,body:JSON.stringify({email:user.email,password})
    });
    if(!verify.ok)return reply(403,"Invalid current password");
    const verified=await verify.json();
    if(verified.user?.id!==user.id)return reply(403,"Invalid current password");
    const removed=await fetch(url+"/auth/v1/admin/users/"+encodeURIComponent(user.id),{method:"DELETE",headers:adminHeaders});
    if(!removed.ok)return reply(503,"Account deletion failed");
    return reply(200,"Account deleted");
  }catch{return reply(400,"Invalid request")}
});
