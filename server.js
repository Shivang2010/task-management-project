const express=require("express");
const fs=require("fs");
const path=require("path");
const bcrypt=require("bcryptjs");
const jwt=require("jsonwebtoken");
const {WebSocketServer}=require("ws");

const app=express(), PORT=3000;
const SECRET="taskflow_demo_secret_change_in_production";
const DB=path.join(__dirname,"data.json");
if(!fs.existsSync(DB)) fs.writeFileSync(DB,JSON.stringify({users:[],tasks:[]},null,2));
const read=()=>JSON.parse(fs.readFileSync(DB,"utf8"));
const write=d=>fs.writeFileSync(DB,JSON.stringify(d,null,2));

app.use(express.json());
app.use(express.static(path.join(__dirname,"public")));

function auth(req,res,next){
  const token=(req.headers.authorization||"").replace("Bearer ","");
  try{req.user=jwt.verify(token,SECRET);next()}
  catch(e){res.status(401).json({message:"Unauthorized"})}
}

app.post("/api/auth/register",async(req,res)=>{
  const {name,email,password}=req.body;
  if(!name||!email||!password||password.length<6)return res.status(400).json({message:"Name, email and password (6+ chars) are required"});
  const d=read(), em=email.trim().toLowerCase();
  if(d.users.some(u=>u.email===em))return res.status(409).json({message:"Email already registered"});
  const user={id:Date.now().toString(),name:name.trim(),email:em,password:await bcrypt.hash(password,10)};
  d.users.push(user);write(d);
  const token=jwt.sign({id:user.id,email:user.email,name:user.name},SECRET,{expiresIn:"1d"});
  res.json({token,user:{id:user.id,name:user.name,email:user.email}});
});

app.post("/api/auth/login",async(req,res)=>{
  const {email,password}=req.body,d=read(),u=d.users.find(x=>x.email===String(email).toLowerCase());
  if(!u||!(await bcrypt.compare(password,u.password)))return res.status(401).json({message:"Invalid email or password"});
  const token=jwt.sign({id:u.id,email:u.email,name:u.name},SECRET,{expiresIn:"1d"});
  res.json({token,user:{id:u.id,name:u.name,email:u.email}});
});

app.get("/api/tasks",auth,(req,res)=>{
  const d=read();res.json(d.tasks.filter(t=>t.userId===req.user.id));
});
app.post("/api/tasks",auth,(req,res)=>{
  const {title,description,status,priority,due}=req.body;
  if(!title)return res.status(400).json({message:"Title is required"});
  const d=read(),task={id:Date.now().toString()+Math.random().toString(16).slice(2),userId:req.user.id,title,description:description||"",status:status||"todo",priority:priority||"medium",due:due||"",createdAt:new Date().toISOString()};
  d.tasks.push(task);write(d);broadcast();res.status(201).json(task);
});
app.put("/api/tasks/:id",auth,(req,res)=>{
  const d=read(),t=d.tasks.find(x=>x.id===req.params.id&&x.userId===req.user.id);
  if(!t)return res.status(404).json({message:"Task not found"});
  Object.assign(t,{title:req.body.title,description:req.body.description||"",status:req.body.status,priority:req.body.priority,due:req.body.due||""});
  write(d);broadcast();res.json(t);
});
app.delete("/api/tasks/:id",auth,(req,res)=>{
  const d=read(),old=d.tasks.length;
  d.tasks=d.tasks.filter(x=>!(x.id===req.params.id&&x.userId===req.user.id));
  if(old===d.tasks.length)return res.status(404).json({message:"Task not found"});
  write(d);broadcast();res.json({message:"Deleted"});
});

const server=app.listen(PORT,()=>console.log(`TaskFlow running: http://localhost:${PORT}`));
const wss=new WebSocketServer({server});
function broadcast(){wss.clients.forEach(c=>{if(c.readyState===1)c.send(JSON.stringify({type:"tasks_updated"}))})}
wss.on("connection",ws=>ws.send(JSON.stringify({type:"connected"})));
