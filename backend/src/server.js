import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'

const app=express()
app.set('trust proxy',1)
const origins=(process.env.FRONTEND_URL||'http://localhost:5173').split(',').map(v=>v.trim())
app.use(helmet())
app.use(cors({origin(origin,cb){if(!origin||origins.includes(origin))return cb(null,true);cb(new Error('許可されていないオリジンです'))}}))
app.use(express.json({limit:'60kb'}))

const limiter=rateLimit({windowMs:15*60*1000,limit:3,standardHeaders:'draft-8',legacyHeaders:false,message:{error:'短時間に複数回送信されています。15分ほど空けてください。'}})
const text=(max)=>z.string().trim().min(1).max(max)
const schema=z.object({
 discordName:text(100),discordId:z.string().trim().regex(/^\d{15,22}$/,'DiscordユーザーIDが正しくありません'),minecraftId:text(50),age:z.coerce.number().int().min(10).max(99),
 timezone:z.string().max(100).optional(),activityDays:text(200),activityHours:text(200),motivation:text(1500),idealHelper:text(1000),staffExperience:z.string().max(1000).optional().default(''),minecraftExperience:text(1000),skills:text(1000),strengths:text(800),weaknesses:text(800),teamwork:text(1000),conflict:z.string().max(1000).optional().default(''),scenarioGrief:text(1200),scenarioDispute:text(1200),scenarioUnknown:text(1200),finalMessage:z.string().max(500).optional().default(''),agreement:z.literal(true),website:z.string().max(0).optional().default('')
})
function chunks(value,size=950){const s=value||'未記入';return Array.from({length:Math.ceil(s.length/size)},(_,i)=>s.slice(i*size,(i+1)*size))}
function fields(data){
 const rows=[['Discord表示名',data.discordName,true],['Discord ID',data.discordId,true],['Minecraft ID',data.minecraftId,true],['年齢',String(data.age),true],['活動可能日',data.activityDays,true],['活動時間',data.activityHours,true],['志望動機',data.motivation],['理想のヘルパー像',data.idealHelper],['運営経験',data.staffExperience||'なし'],['Minecraft経験',data.minecraftExperience],['スキル',data.skills],['長所',data.strengths],['短所',data.weaknesses],['チームワーク',data.teamwork],['意見対立時',data.conflict||'未記入'],['荒らし対応',data.scenarioGrief],['揉め事対応',data.scenarioDispute],['判断困難時',data.scenarioUnknown],['メッセージ',data.finalMessage||'なし']]
 const out=[];for(const [name,val,inline=false] of rows){const parts=chunks(val);parts.forEach((v,i)=>out.push({name:i?`${name}（続き${i+1}）`:name,value:v,inline:inline&&parts.length===1}))}return out
}
app.get('/api/health',(_,res)=>res.json({status:'ok',service:'naraku-helper-api',time:new Date().toISOString()}))
app.post('/api/applications',limiter,async(req,res)=>{
 const parsed=schema.safeParse(req.body)
 if(!parsed.success)return res.status(400).json({error:parsed.error.issues[0]?.message||'入力内容を確認してください'})
 const webhook=process.env.DISCORD_WEBHOOK_URL
 if(!webhook)return res.status(503).json({error:'サーバーの送信先が設定されていません'})
 try{
  const all=fields(parsed.data);const embeds=[]
  for(let i=0;i<all.length;i+=25)embeds.push({title:i===0?'🌌 奈落鯖 ヘルパー応募':'応募内容（続き）',description:i===0?`<@${parsed.data.discordId}> から新しい応募が届きました。`:undefined,color:0x5865F2,fields:all.slice(i,i+25),timestamp:new Date().toISOString(),footer:{text:'Naraku Helper Recruitment'}})
  const response=await fetch(webhook,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'奈落鯖 採用フォーム',allowed_mentions:{parse:['users']},embeds})})
  if(!response.ok)throw new Error(`Discord ${response.status}: ${await response.text()}`)
  res.status(201).json({success:true})
 }catch(error){console.error(error);res.status(502).json({error:'Discordへの送信に失敗しました'})}
})
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({error:'サーバーエラーが発生しました'})})
const port=Number(process.env.PORT)||3000
app.listen(port,'0.0.0.0',()=>console.log(`API listening on ${port}`))
