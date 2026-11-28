const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const PORT = Number(process.env.PORT || 3000);
const DATA = process.env.DATA_FILE || path.join(__dirname, 'data', 'work-orders.json');
fs.mkdirSync(path.dirname(DATA), {recursive:true});
if (!fs.existsSync(DATA)) fs.writeFileSync(DATA, JSON.stringify([
 {id:'FF-1001',title:'Kitchen sink leaking under cabinet',property:'Maple Court · Unit 204',category:'Plumbing',priority:'Urgent',status:'Open',description:'Water is pooling under the kitchen sink. Please inspect the drain connection and stop the leak.',requester:'Jamie Lee',dueDate:'2026-12-01',createdAt:new Date().toISOString()},
 {id:'FF-1002',title:'Replace hallway light fixture',property:'Maple Court · Floor 3',category:'Electrical',priority:'Normal',status:'Scheduled',description:'Hallway fixture flickers intermittently near the east stairwell.',requester:'Building staff',dueDate:'2026-12-04',createdAt:new Date().toISOString()},
 {id:'FF-1003',title:'Heating not reaching bedroom',property:'Pine House · Unit 12B',category:'HVAC',priority:'High',status:'In progress',description:'Bedroom radiator stays cool while other rooms are warm.',requester:'Morgan Patel',dueDate:'2026-12-02',createdAt:new Date().toISOString()}
], null, 2));
const read=()=>JSON.parse(fs.readFileSync(DATA,'utf8'));
const write=(rows)=>fs.writeFileSync(DATA,JSON.stringify(rows,null,2));
const send=(res,status,obj)=>{res.writeHead(status,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type, mcp-session-id, last-event-id','Access-Control-Allow-Methods':'GET, POST, DELETE, OPTIONS'});res.end(JSON.stringify(obj));};
const text=(s)=>({content:[{type:'text',text:s}]});
const tools=[
 {name:'create_work_order',description:'Create a maintenance work order that appears on the FixFlow live board. Use for each specific repair or maintenance request.',inputSchema:{type:'object',properties:{title:{type:'string',description:'Short, specific description'},property:{type:'string',description:'Building and unit or location'},category:{type:'string',enum:['Plumbing','Electrical','HVAC','Appliance','Cleaning','Structural','Other']},priority:{type:'string',enum:['Low','Normal','High','Urgent']},description:{type:'string'},requester:{type:'string'},dueDate:{type:'string',description:'YYYY-MM-DD, optional'}},required:['title','property','category','priority','description']}},
 {name:'list_work_orders',description:'List current maintenance work orders, optionally filtered by status.',inputSchema:{type:'object',properties:{status:{type:'string',description:'Optional status filter'}},additionalProperties:false}},
 {name:'update_work_order',description:'Edit an existing work order or change its status. Supply its FF identifier.',inputSchema:{type:'object',properties:{id:{type:'string'},title:{type:'string'},property:{type:'string'},category:{type:'string'},priority:{type:'string'},status:{type:'string',enum:['Open','Scheduled','In progress','Done']},description:{type:'string'},requester:{type:'string'},dueDate:{type:'string'}},required:['id']}}
];
async function body(req){let s='';for await(const c of req)s+=c;return s?JSON.parse(s):{};}
async function mcp(req,res){if(req.method==='OPTIONS'){res.writeHead(204);return res.end();} let msg;try{msg=await body(req)}catch{return send(res,400,{error:'Invalid JSON'});} const {id,method,params={}}=msg||{}; const result=(x)=>send(res,200,{jsonrpc:'2.0',id,result:x});
 if(method==='initialize') return result({protocolVersion:params.protocolVersion||'2025-03-26',capabilities:{tools:{listChanged:false}},serverInfo:{name:'fixflow',version:'1.0.0'}});
 if(method==='notifications/initialized'||method==='notifications/cancelled') {res.writeHead(202);return res.end();}
 if(method==='ping')return result({});
 if(method==='tools/list')return result({tools});
 if(method==='tools/call'){const name=params.name,args=params.arguments||{};let rows=read();
   if(name==='create_work_order'){const row={id:'FF-'+String(Date.now()).slice(-6),title:args.title,property:args.property,category:args.category,priority:args.priority,status:'Open',description:args.description,requester:args.requester||'Claude via MCP',dueDate:args.dueDate||'',createdAt:new Date().toISOString()};rows.unshift(row);write(rows);return result(text('Created '+row.id+': '+row.title+' at '+row.property+'. It is visible on the FixFlow board.'))}
   if(name==='list_work_orders'){const filtered=args.status?rows.filter(x=>x.status.toLowerCase()===args.status.toLowerCase()):rows;return result(text(JSON.stringify(filtered,null,2)))}
   if(name==='update_work_order'){const i=rows.findIndex(x=>x.id===args.id);if(i<0)return result({isError:true,...text('Work order not found: '+args.id)});for(const [k,v]of Object.entries(args))if(k!=='id'&&v!==undefined)rows[i][k]=v;rows[i].updatedAt=new Date().toISOString();write(rows);return result(text('Updated '+rows[i].id+': '+rows[i].title+' ('+rows[i].status+').'))}
   return send(res,200,{jsonrpc:'2.0',id,error:{code:-32602,message:'Unknown tool'}});
 }
 if(!method)return send(res,200,{jsonrpc:'2.0',id,result:{}});
 return send(res,200,{jsonrpc:'2.0',id,error:{code:-32601,message:'Method not found'}});
}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{if(req.url.startsWith('/mcp'))return mcp(req,res);if(req.url==='/api/orders'&&req.method==='GET'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify(read()));}if(req.url==='/api/orders'&&req.method==='POST'){try{const row=await body(req);if(!row.title||!row.property)return send(res,400,{error:'title and property are required'});const rows=read();row.id=row.id||'FF-'+String(Date.now()).slice(-6);row.status=row.status||'Open';row.createdAt=row.createdAt||new Date().toISOString();rows.unshift(row);write(rows);return send(res,201,row);}catch{return send(res,400,{error:'Invalid JSON'});}}if(req.url.startsWith('/api/orders/')&&req.method==='PATCH'){try{const id=decodeURIComponent(req.url.split('/').pop()),patch=await body(req),rows=read(),i=rows.findIndex(x=>x.id===id);if(i<0)return send(res,404,{error:'Not found'});Object.assign(rows[i],patch,{updatedAt:new Date().toISOString()});write(rows);return send(res,200,rows[i]);}catch{return send(res,400,{error:'Invalid JSON'});}}if(req.method==='GET'){let file=req.url==='/'?'index.html':req.url.slice(1);file=path.resolve(__dirname,'public',file);if(!file.startsWith(path.resolve(__dirname,'public')+path.sep))return send(res,403,{error:'Forbidden'});fs.readFile(file,(e,b)=>{if(e){res.writeHead(404);return res.end('Not found');}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(b);});return;}res.writeHead(405);res.end('Method not allowed');});
server.listen(PORT,'0.0.0.0',()=>console.log(`FixFlow running on http://localhost:${PORT} (MCP: /mcp)`));

