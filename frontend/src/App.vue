<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { BadgeCheck, ChevronLeft, ChevronRight, ClipboardCheck, Heart, IdCard, Send, ShieldCheck, Sparkles, Wrench } from 'lucide-vue-next'
import FormField from './components/FormField.vue'

const STORAGE_KEY='naraku-helper2-draft-v1'
const steps=[
 {title:'基本情報',icon:IdCard},{title:'志望動機',icon:Heart},{title:'経験・スキル',icon:Wrench},
 {title:'判断力・性格',icon:ShieldCheck},{title:'状況対応',icon:Sparkles},{title:'最終確認・送信',icon:ClipboardCheck}
]
const initial={discordName:'',discordId:'',minecraftId:'',age:'',timezone:'日本時間（JST）',activityDays:'',activityHours:'',motivation:'',idealHelper:'',staffExperience:'',minecraftExperience:'',skills:'',strengths:'',weaknesses:'',teamwork:'',conflict:'',scenarioGrief:'',scenarioDispute:'',scenarioUnknown:'',finalMessage:'',agreement:false,website:''}
const form=reactive({...initial})
const current=ref(0), sending=ref(false), sent=ref(false), toast=ref(''), restored=ref(false)
const errors=reactive({})
const progress=computed(()=>Math.round(((current.value+1)/steps.length)*100))
const apiBase=(import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/,'')

onMounted(()=>{
 try{
  const saved=localStorage.getItem(STORAGE_KEY)
  if(saved){ Object.assign(form,JSON.parse(saved)); restored.value=true; notify('保存されていた下書きを復元しました') }
 }catch{ localStorage.removeItem(STORAGE_KEY) }
})
watch(form,v=>localStorage.setItem(STORAGE_KEY,JSON.stringify(v)),{deep:true})
function notify(msg){toast.value=msg;setTimeout(()=>toast.value='',3000)}
const stepFields=[
 ['discordName','discordId','minecraftId','age','activityDays','activityHours'],
 ['motivation','idealHelper'],['minecraftExperience','skills'],['strengths','weaknesses','teamwork'],
 ['scenarioGrief','scenarioDispute','scenarioUnknown'],[]
]
const minimums={motivation:30,idealHelper:20,minecraftExperience:20,skills:10,strengths:10,weaknesses:10,teamwork:20,scenarioGrief:30,scenarioDispute:30,scenarioUnknown:30}
const labels={discordName:'Discord表示名',discordId:'DiscordユーザーID',minecraftId:'Minecraft ID',age:'年齢',activityDays:'活動可能な曜日',activityHours:'活動可能な時間帯',motivation:'志望動機',idealHelper:'理想のヘルパー像',minecraftExperience:'Minecraftの経験',skills:'活かせる知識・スキル',strengths:'長所',weaknesses:'短所と改善方法',teamwork:'チームワーク',scenarioGrief:'荒らし対応',scenarioDispute:'揉め事対応',scenarioUnknown:'判断困難時の対応'}
function validateStep(index, showErrors=false){
 let valid=true
 for(const key of stepFields[index]){
  const value=String(form[key] ?? '').trim()
  let message=''
  if(!value) message=`${labels[key]}を入力してください`
  else if(minimums[key] && value.length<minimums[key]) message=`${minimums[key]}文字以上で入力してください`
  else if(key==='discordId' && !/^\d{17,20}$/.test(value)) message='17〜20桁の数字で入力してください'
  else if(key==='age' && (Number(value)<13 || Number(value)>99)) message='13〜99の範囲で入力してください'
  if(showErrors) errors[key]=message
  if(message) valid=false
 }
 return valid
}
function validStep(index){ return validateStep(index,false) }
function next(){
 if(!validateStep(current.value,true)){notify('入力内容を確認してください');return}
 current.value=Math.min(5,current.value+1);window.scrollTo({top:0,behavior:'smooth'})
}
function back(){current.value=Math.max(0,current.value-1)}
function go(index){if(index<=current.value || [...Array(index).keys()].every(validStep)) current.value=index; else notify('前のステップを完了してください')}
function reset(){Object.assign(form,initial);Object.keys(errors).forEach(k=>delete errors[k]);localStorage.removeItem(STORAGE_KEY);current.value=0;sent.value=false;restored.value=false;notify('下書きを削除しました')}
async function submit(){
 if(!form.agreement){notify('確認事項への同意が必要です');return}
 sending.value=true
 try{
  const res=await fetch(`${apiBase}/api/applications`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)})
  const data=await res.json().catch(()=>({}))
  if(!res.ok) throw new Error(data.error||'送信に失敗しました')
  sent.value=true;localStorage.removeItem(STORAGE_KEY)
 }catch(e){notify(e.message)}finally{sending.value=false}
}
const reviewGroups=computed(()=>[
 ['基本情報',[['Discord表示名',form.discordName],['DiscordユーザーID',form.discordId],['Minecraft ID',form.minecraftId],['年齢',form.age],['活動可能日',form.activityDays],['活動時間',form.activityHours]]],
 ['応募内容',[['志望動機',form.motivation],['理想のヘルパー像',form.idealHelper],['運営経験',form.staffExperience||'なし'],['Minecraft経験',form.minecraftExperience],['スキル',form.skills]]],
 ['人物・対応',[['長所',form.strengths],['短所',form.weaknesses],['チームワーク',form.teamwork],['意見対立時',form.conflict||'未記入'],['荒らし対応',form.scenarioGrief],['揉め事対応',form.scenarioDispute],['判断困難時',form.scenarioUnknown]]]
])
</script>

<template>
<div class="app-shell">
 <aside class="server-rail"><div class="server-logo">奈落</div><div class="rail-dot"></div></aside>
 <aside class="sidebar">
  <div class="brand"><div class="brand-mark">N</div><div><strong>奈落鯖</strong><small>HELPER RECRUITMENT</small></div></div>
  <p class="section-label">応募ステップ</p>
  <button v-for="(s,i) in steps" :key="s.title" class="step-button" :class="{active:current===i,done:i<current&&validStep(i)}" @click="go(i)">
   <component :is="s.icon" :size="17"/><span>{{ i+1 }}. {{ s.title }}</span><BadgeCheck v-if="i<current&&validStep(i)" :size="16"/>
  </button>
  <div class="sidebar-foot"><span class="status-dot"></span><div><strong>応募受付中</strong><small>自動保存されています</small></div></div>
 </aside>
 <main>
  <header><div><span class="hash">#</span><strong>ヘルパー採用応募フォーム</strong></div><button class="ghost" @click="reset">下書きを削除</button></header>
  <div class="mobile-progress"><span>STEP {{ current+1 }}/6</span><strong>{{ steps[current].title }}</strong></div>
  <div class="progress"><i :style="{width:progress+'%'}"></i></div>
  <section class="content">
   <div v-if="sent" class="success-card"><div class="success-icon"><Send/></div><h1>応募を送信しました</h1><p>ご応募ありがとうございます。運営チームが内容を確認します。</p><button class="primary" @click="reset">新しく応募する</button></div>
   <template v-else>
    <div class="page-title"><span>STEP {{ current+1 }}</span><h1>{{ steps[current].title }}</h1><p>入力内容はブラウザへ自動保存されます。</p></div>
    <div v-if="current===0" class="form-card grid2">
     <FormField v-model="form.discordName" label="Discord表示名" required placeholder="例：Oscar" :error="errors.discordName" />
     <FormField v-model="form.discordId" label="DiscordユーザーID" required placeholder="数字のユーザーID" inputmode="numeric" :error="errors.discordId" />
     <FormField v-model="form.minecraftId" label="Minecraft ID" required placeholder="Java版 / 統合版のID" :error="errors.minecraftId" />
     <FormField v-model="form.age" label="年齢" type="number" required placeholder="例：16" inputmode="numeric" :error="errors.age" />
     <FormField v-model="form.activityDays" label="活動可能な曜日" required placeholder="例：平日・土日" :error="errors.activityDays" />
     <FormField v-model="form.activityHours" label="活動可能な時間帯" required placeholder="例：18:00〜23:00" :error="errors.activityHours" />
    </div>
    <div v-if="current===1" class="form-card">
     <FormField v-model="form.motivation" label="志望動機" textarea required :max-length="1500" :min-length="30" :error="errors.motivation" placeholder="奈落鯖のヘルパーを希望する理由を具体的に書いてください。" />
     <FormField v-model="form.idealHelper" label="あなたが考える理想のヘルパー像" textarea required :max-length="1000" :error="errors.idealHelper" />
     <FormField v-model="form.finalMessage" label="運営へのメッセージ（任意）" textarea :max-length="500" />
    </div>
    <div v-if="current===2" class="form-card">
     <FormField v-model="form.staffExperience" label="サーバー運営・スタッフ経験" textarea :max-length="1000" placeholder="経験がなければ「なし」で構いません。" />
     <FormField v-model="form.minecraftExperience" label="Minecraftの経験" textarea required :max-length="1000" :error="errors.minecraftExperience" />
     <FormField v-model="form.skills" label="活かせる知識・スキル" textarea required :max-length="1000" placeholder="例：建築、コマンド、プラグイン、接客、動画編集" :error="errors.skills" />
    </div>
    <div v-if="current===3" class="form-card">
     <FormField v-model="form.strengths" label="あなたの長所" textarea required :max-length="800" :error="errors.strengths" />
     <FormField v-model="form.weaknesses" label="あなたの短所と改善方法" textarea required :max-length="800" :error="errors.weaknesses" />
     <FormField v-model="form.teamwork" label="チームで活動するときに大切にしていること" textarea required :max-length="1000" :error="errors.teamwork" />
     <FormField v-model="form.conflict" label="運営メンバーと意見が対立した場合" textarea :max-length="1000" />
    </div>
    <div v-if="current===4" class="form-card">
     <FormField v-model="form.scenarioGrief" label="荒らしや重大なルール違反を発見した場合" textarea required :max-length="1200" :error="errors.scenarioGrief" />
     <FormField v-model="form.scenarioDispute" label="プレイヤー同士の揉め事が起きた場合" textarea required :max-length="1200" :error="errors.scenarioDispute" />
     <FormField v-model="form.scenarioUnknown" label="ルール違反か判断できない場合" textarea required :max-length="1200" :error="errors.scenarioUnknown" />
    </div>
    <div v-if="current===5" class="review">
     <div v-for="group in reviewGroups" :key="group[0]" class="review-card"><h2>{{ group[0] }}</h2><div v-for="row in group[1]" :key="row[0]" class="review-row"><strong>{{ row[0] }}</strong><p>{{ row[1] }}</p></div></div>
     <label class="agreement"><input v-model="form.agreement" type="checkbox"><span>入力内容に虚偽がなく、奈落鯖のルールと運営方針を守ることに同意します。</span></label>
     <input v-model="form.website" class="honeypot" tabindex="-1" autocomplete="off">
    </div>
    <div class="actions"><button class="secondary" :disabled="current===0" @click="back"><ChevronLeft :size="18"/>戻る</button><button v-if="current<5" class="primary" @click="next">次へ<ChevronRight :size="18"/></button><button v-else class="submit" :disabled="sending" @click="submit"><Send :size="18"/>{{ sending?'送信中…':'応募を送信' }}</button></div>
   </template>
  </section>
 </main>
 <transition name="toast"><div v-if="toast" class="toast">{{ toast }}</div></transition>
</div>
</template>
