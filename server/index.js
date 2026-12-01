const express = require("express");
const http = require("http");
const path = require("path");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const { ExpressPeerServer } = require("peer");
const app = express();
const server = http.createServer(app);
const port = Number(process.env.PORT || 10000);
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(express.json({ limit: "32kb" }));
app.use(cookieParser());
app.get("/health", (_req,res)=>res.status(200).json({ok:true,service:"dunbar-caller-signaling"}));
if(process.env.DATABASE_URL&&process.env.APP_ORIGIN&&process.env.SESSION_SECRET){const {router,initializeSecurity}=require("./security");initializeSecurity().then(()=>console.log("Dunbar Caller secure account service initialized")).catch(error=>{console.error("SECURITY DATABASE INITIALIZATION FAILED:",error.message);process.exit(1)});app.use("/api/security",router)}else{app.get("/api/security/status",(_req,res)=>res.status(503).json({enabled:false,error:"Set DATABASE_URL, APP_ORIGIN and SESSION_SECRET to enable secure accounts."}))}
app.use(express.static(path.join(__dirname,"..","www")));
const peerServer=ExpressPeerServer(server,{path:"/",proxied:true,allow_discovery:false});app.use("/peerjs",peerServer);
server.listen(port,"0.0.0.0",()=>console.log("Dunbar Caller web app and signaling server listening on",port));
