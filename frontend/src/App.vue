<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  AlertTriangle,
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  ClipboardCheck,
  Cloud,
  CloudOff,
  Download,
  Heart,
  IdCard,
  LoaderCircle,
  Pencil,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from 'lucide-vue-next'
import FormField from './components/FormField.vue'
import { checkApiHealth, submitApplication } from './services/api.js'

const STORAGE_KEY = 'naraku-helper2-draft-v1'
const steps = [
  { title: '基本情報', short: '基本', icon: IdCard },
  { title: '志望動機', short: '動機', icon: Heart },
  { title: '経験・スキル', short: '経験', icon: Wrench },
  { title: '判断力・性格', short: '人物', icon: ShieldCheck },
  { title: '状況対応', short: '対応', icon: Sparkles },
  { title: '最終確認・送信', short: '確認', icon: ClipboardCheck },
]
const initial = {
  discordName: '', discordId: '', minecraftId: '', age: '', timezone: '日本時間（JST）',
  activityDays: '', activityHours: '', motivation: '', idealHelper: '', staffExperience: '',
  minecraftExperience: '', skills: '', strengths: '', weaknesses: '', teamwork: '', conflict: '',
  scenarioGrief: '', scenarioDispute: '', scenarioUnknown: '', finalMessage: '', agreement: false, website: '',
}
const form = reactive({ ...initial })
const current = ref(0)
const sending = ref(false)
const sent = ref(false)
const restored = ref(false)
const savedAt = ref(null)
const apiStatus = ref('checking')
const browserOnline = ref(navigator.onLine)
const installPrompt = ref(null)
const updateAvailable = ref(false)
const resetDialog = ref(false)
const toast = reactive({ show: false, message: '', type: 'info' })
const errors = reactive({})
let toastTimer
let saveTimer
let healthTimer

const progress = computed(() => Math.round(((current.value + 1) / steps.length) * 100))
const completedCount = computed(() => stepFields.slice(0, 5).filter((_, index) => validStep(index)).length)
const saveLabel = computed(() => {
  if (!savedAt.value) return '入力内容は自動保存されます'
  return `${savedAt.value.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })} に保存済み`
})

const stepFields = [
  ['discordName', 'discordId', 'minecraftId', 'age', 'activityDays', 'activityHours'],
  ['motivation', 'idealHelper'],
  ['minecraftExperience', 'skills'],
  ['strengths', 'weaknesses', 'teamwork'],
  ['scenarioGrief', 'scenarioDispute', 'scenarioUnknown'],
  [],
]
const minimums = {
  motivation: 30, idealHelper: 20, minecraftExperience: 20, skills: 10, strengths: 10,
  weaknesses: 10, teamwork: 20, scenarioGrief: 30, scenarioDispute: 30, scenarioUnknown: 30,
}
const labels = {
  discordName: 'Discord表示名', discordId: 'DiscordユーザーID', minecraftId: 'Minecraft ID', age: '年齢',
  activityDays: '活動可能な曜日', activityHours: '活動可能な時間帯', motivation: '志望動機',
  idealHelper: '理想のヘルパー像', minecraftExperience: 'Minecraftの経験', skills: '活かせる知識・スキル',
  strengths: '長所', weaknesses: '短所と改善方法', teamwork: 'チームワーク', scenarioGrief: '荒らし対応',
  scenarioDispute: '揉め事対応', scenarioUnknown: '判断困難時の対応',
}

function onOnline() { browserOnline.value = true; refreshHealth() }
function onOffline() { browserOnline.value = false; apiStatus.value = 'offline' }
function onBeforeInstall(event) { event.preventDefault(); installPrompt.value = event }

async function refreshHealth() {
  if (!navigator.onLine) { apiStatus.value = 'offline'; return }
  apiStatus.value = 'checking'
  try {
    await checkApiHealth()
    apiStatus.value = 'online'
  } catch {
    apiStatus.value = 'offline'
  }
}

function reloadApp() { window.location.reload() }

async function installApp() {
  if (!installPrompt.value) return
  await installPrompt.value.prompt()
  installPrompt.value = null
}

onMounted(async () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      Object.assign(form, JSON.parse(saved))
      restored.value = true
      notify('保存されていた下書きを復元しました', 'success')
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY)
  }

  await refreshHealth()
  window.addEventListener('online', onOnline)
  window.addEventListener('offline', onOffline)
  window.addEventListener('beforeinstallprompt', onBeforeInstall)
  healthTimer = setInterval(refreshHealth, 60_000)

  navigator.serviceWorker?.addEventListener('controllerchange', () => { updateAvailable.value = true })
})

watch(form, value => {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    savedAt.value = new Date()
  }, 350)
}, { deep: true })

onBeforeUnmount(() => {
  clearTimeout(toastTimer)
  clearTimeout(saveTimer)
  clearInterval(healthTimer)
  window.removeEventListener('online', onOnline)
  window.removeEventListener('offline', onOffline)
  window.removeEventListener('beforeinstallprompt', onBeforeInstall)
})

function notify(message, type = 'info') {
  clearTimeout(toastTimer)
  Object.assign(toast, { show: true, message, type })
  toastTimer = setTimeout(() => { toast.show = false }, 3600)
}

function validateStep(index, showErrors = false) {
  let valid = true
  for (const key of stepFields[index]) {
    const value = String(form[key] ?? '').trim()
    let message = ''
    if (!value) message = `${labels[key]}を入力してください`
    else if (minimums[key] && value.length < minimums[key]) message = `${minimums[key]}文字以上で入力してください`
    else if (key === 'discordId' && !/^\d{17,20}$/.test(value)) message = '17〜20桁の数字で入力してください'
    else if (key === 'age' && (Number(value) < 13 || Number(value) > 99)) message = '13〜99の範囲で入力してください'
    if (showErrors) errors[key] = message
    if (message) valid = false
  }
  return valid
}

function validStep(index) { return validateStep(index, false) }
function clearError(field) { if (errors[field]) errors[field] = '' }
function scrollTop() { window.scrollTo({ top: 0, behavior: 'smooth' }) }

function next() {
  if (!validateStep(current.value, true)) {
    notify('未入力または入力条件を満たしていない項目があります', 'error')
    requestAnimationFrame(() => document.querySelector('.has-error input, .has-error textarea')?.focus())
    return
  }
  current.value = Math.min(5, current.value + 1)
  scrollTop()
}
function back() { current.value = Math.max(0, current.value - 1); scrollTop() }
function go(index) {
  if (index <= current.value || [...Array(index).keys()].every(validStep)) {
    current.value = index
    scrollTop()
  } else notify('前のステップを完了してください', 'warning')
}
function editStep(index) { current.value = index; scrollTop() }

function confirmReset() {
  Object.assign(form, initial)
  Object.keys(errors).forEach(key => delete errors[key])
  localStorage.removeItem(STORAGE_KEY)
  current.value = 0
  sent.value = false
  restored.value = false
  savedAt.value = null
  resetDialog.value = false
  notify('下書きを削除しました', 'success')
}

async function submit() {
  if (!form.agreement) {
    notify('確認事項への同意が必要です', 'warning')
    return
  }
  if (!browserOnline.value || apiStatus.value !== 'online') {
    notify('現在APIへ接続できません。接続状態を確認して再試行してください。', 'error')
    return
  }
  sending.value = true
  try {
    await submitApplication({ ...form })
    sent.value = true
    localStorage.removeItem(STORAGE_KEY)
    savedAt.value = null
    scrollTop()
  } catch (error) {
    if (error.field) {
      errors[error.field] = error.message
      const index = stepFields.findIndex(fields => fields.includes(error.field))
      if (index >= 0) current.value = index
    }
    notify(error.message, 'error')
  } finally {
    sending.value = false
  }
}

const reviewGroups = computed(() => [
  { title: '基本情報', step: 0, rows: [['Discord表示名', form.discordName], ['DiscordユーザーID', form.discordId], ['Minecraft ID', form.minecraftId], ['年齢', form.age], ['活動可能日', form.activityDays], ['活動時間', form.activityHours]] },
  { title: '応募内容', step: 1, rows: [['志望動機', form.motivation], ['理想のヘルパー像', form.idealHelper], ['運営へのメッセージ', form.finalMessage || '未記入']] },
  { title: '経験・スキル', step: 2, rows: [['運営経験', form.staffExperience || 'なし'], ['Minecraft経験', form.minecraftExperience], ['スキル', form.skills]] },
  { title: '人物・対応', step: 3, rows: [['長所', form.strengths], ['短所', form.weaknesses], ['チームワーク', form.teamwork], ['意見対立時', form.conflict || '未記入']] },
  { title: '状況対応', step: 4, rows: [['荒らし対応', form.scenarioGrief], ['揉め事対応', form.scenarioDispute], ['判断困難時', form.scenarioUnknown]] },
])
</script>

<template>
  <div class="ambient" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="app-shell">
    <aside class="server-rail" aria-label="サーバー">
      <div class="server-logo">奈落</div><div class="rail-pill"></div><div class="rail-orb">N</div>
    </aside>

    <aside class="sidebar">
      <div class="brand"><div class="brand-mark">N</div><div><strong>奈落鯖</strong><small>HELPER RECRUITMENT</small></div></div>
      <div class="sidebar-summary"><span>{{ completedCount }}/5 完了</span><strong>{{ progress }}%</strong><div><i :style="{ width: progress + '%' }"></i></div></div>
      <p class="section-label">応募ステップ</p>
      <button v-for="(step, index) in steps" :key="step.title" class="step-button" :class="{ active: current === index, done: index < current && validStep(index) }" @click="go(index)">
        <component :is="step.icon" :size="17"/><span>{{ index + 1 }}. {{ step.title }}</span><BadgeCheck v-if="index < current && validStep(index)" :size="16"/>
      </button>
      <div class="sidebar-foot">
        <span class="status-dot" :class="apiStatus"></span>
        <div><strong>{{ apiStatus === 'online' ? '応募受付中' : apiStatus === 'checking' ? '接続確認中' : 'API接続待ち' }}</strong><small>{{ saveLabel }}</small></div>
      </div>
    </aside>

    <main>
      <div v-if="!browserOnline" class="offline-banner" role="status"><CloudOff :size="17"/><span>オフラインです。入力は保存されますが、応募の送信はできません。</span></div>
      <div v-else-if="updateAvailable" class="update-banner" role="status"><RefreshCw :size="17"/><span>新しいバージョンを利用できます。</span><button @click="reloadApp">更新</button></div>
      <header>
        <div class="channel-title"><span class="hash">#</span><strong>ヘルパー採用応募フォーム</strong><span class="header-separator"></span><small>奈落鯖運営チーム</small></div>
        <div class="header-actions"><button v-if="installPrompt" class="ghost install-button" @click="installApp"><Download :size="14"/>アプリを追加</button><span class="save-state"><Save :size="14"/>{{ savedAt ? '保存済み' : '自動保存' }}</span><button class="ghost" @click="resetDialog = true"><RotateCcw :size="14"/>下書きを削除</button></div>
      </header>

      <div class="mobile-progress"><span>STEP {{ current + 1 }}/6</span><strong>{{ steps[current].title }}</strong><small>{{ progress }}%</small></div>
      <nav class="mobile-steps" aria-label="応募ステップ">
        <button v-for="(step, index) in steps" :key="step.short" :class="{ active: current === index, done: index < current && validStep(index) }" @click="go(index)"><Check v-if="index < current && validStep(index)" :size="12"/><span v-else>{{ index + 1 }}</span>{{ step.short }}</button>
      </nav>
      <div class="progress"><i :style="{ width: progress + '%' }"></i></div>

      <section class="content">
        <div v-if="sent" class="success-card">
          <div class="success-rings"><div class="success-icon"><Send/></div></div>
          <span class="eyebrow">APPLICATION SENT</span><h1>応募を送信しました</h1>
          <p>ご応募ありがとうございます。運営チームが内容を確認し、Discordでご連絡します。</p>
          <div class="success-note"><CircleDot :size="16"/><span>結果が届くまで、DiscordのDM受信設定をご確認ください。</span></div>
          <button class="primary" @click="confirmReset">新しく応募する</button>
        </div>

        <template v-else>
          <div class="page-title"><span>STEP {{ current + 1 }} / {{ steps.length }}</span><h1>{{ steps[current].title }}</h1><p>{{ saveLabel }}。入力内容はこの端末のブラウザ内だけに保存されます。</p></div>

          <Transition name="step" mode="out-in">
            <div :key="current">
              <div v-if="current === 0" class="form-card grid2">
                <FormField v-model="form.discordName" field-id="discordName" label="Discord表示名" required placeholder="例：Oscar" :error="errors.discordName" autocomplete="username" @update:model-value="clearError('discordName')"/>
                <FormField v-model="form.discordId" field-id="discordId" label="DiscordユーザーID" required placeholder="17〜20桁の数字" inputmode="numeric" :error="errors.discordId" hint="開発者モードからコピーできます" @update:model-value="clearError('discordId')"/>
                <FormField v-model="form.minecraftId" field-id="minecraftId" label="Minecraft ID" required placeholder="Java版 / 統合版のID" :error="errors.minecraftId" autocomplete="off" @update:model-value="clearError('minecraftId')"/>
                <FormField v-model="form.age" field-id="age" label="年齢" type="number" required placeholder="例：16" inputmode="numeric" :error="errors.age" @update:model-value="clearError('age')"/>
                <FormField v-model="form.activityDays" field-id="activityDays" label="活動可能な曜日" required placeholder="例：平日・土日" :error="errors.activityDays" @update:model-value="clearError('activityDays')"/>
                <FormField v-model="form.activityHours" field-id="activityHours" label="活動可能な時間帯" required placeholder="例：18:00〜23:00" :error="errors.activityHours" @update:model-value="clearError('activityHours')"/>
              </div>

              <div v-else-if="current === 1" class="form-card">
                <FormField v-model="form.motivation" field-id="motivation" label="志望動機" textarea required :max-length="1500" :min-length="30" :error="errors.motivation" placeholder="奈落鯖のヘルパーを希望する理由を具体的に書いてください。" @update:model-value="clearError('motivation')"/>
                <FormField v-model="form.idealHelper" field-id="idealHelper" label="あなたが考える理想のヘルパー像" textarea required :max-length="1000" :min-length="20" :error="errors.idealHelper" placeholder="プレイヤーや他の運営メンバーとどのように関わりたいか書いてください。" @update:model-value="clearError('idealHelper')"/>
                <FormField v-model="form.finalMessage" field-id="finalMessage" label="運営へのメッセージ" textarea :max-length="500" optional placeholder="補足や伝えておきたいことがあれば記入してください。"/>
              </div>

              <div v-else-if="current === 2" class="form-card">
                <FormField v-model="form.staffExperience" field-id="staffExperience" label="サーバー運営・スタッフ経験" textarea :max-length="1000" optional placeholder="経験がなければ「なし」で構いません。"/>
                <FormField v-model="form.minecraftExperience" field-id="minecraftExperience" label="Minecraftの経験" textarea required :max-length="1000" :min-length="20" :error="errors.minecraftExperience" placeholder="プレイ歴、得意分野、遊んできたサーバーなどを書いてください。" @update:model-value="clearError('minecraftExperience')"/>
                <FormField v-model="form.skills" field-id="skills" label="活かせる知識・スキル" textarea required :max-length="1000" :min-length="10" placeholder="例：建築、コマンド、プラグイン、接客、動画編集" :error="errors.skills" @update:model-value="clearError('skills')"/>
              </div>

              <div v-else-if="current === 3" class="form-card">
                <FormField v-model="form.strengths" field-id="strengths" label="あなたの長所" textarea required :max-length="800" :min-length="10" :error="errors.strengths" @update:model-value="clearError('strengths')"/>
                <FormField v-model="form.weaknesses" field-id="weaknesses" label="あなたの短所と改善方法" textarea required :max-length="800" :min-length="10" :error="errors.weaknesses" @update:model-value="clearError('weaknesses')"/>
                <FormField v-model="form.teamwork" field-id="teamwork" label="チームで活動するときに大切にしていること" textarea required :max-length="1000" :min-length="20" :error="errors.teamwork" @update:model-value="clearError('teamwork')"/>
                <FormField v-model="form.conflict" field-id="conflict" label="運営メンバーと意見が対立した場合" textarea :max-length="1000" optional/>
              </div>

              <div v-else-if="current === 4" class="form-card scenario-card">
                <div class="scenario-intro"><AlertTriangle :size="20"/><div><strong>正解は一つではありません</strong><p>事実確認、報告、権限の扱い方など、あなたの考えが分かるように回答してください。</p></div></div>
                <FormField v-model="form.scenarioGrief" field-id="scenarioGrief" label="荒らしや重大なルール違反を発見した場合" textarea required :max-length="1200" :min-length="30" :error="errors.scenarioGrief" @update:model-value="clearError('scenarioGrief')"/>
                <FormField v-model="form.scenarioDispute" field-id="scenarioDispute" label="プレイヤー同士の揉め事が起きた場合" textarea required :max-length="1200" :min-length="30" :error="errors.scenarioDispute" @update:model-value="clearError('scenarioDispute')"/>
                <FormField v-model="form.scenarioUnknown" field-id="scenarioUnknown" label="ルール違反か判断できない場合" textarea required :max-length="1200" :min-length="30" :error="errors.scenarioUnknown" @update:model-value="clearError('scenarioUnknown')"/>
              </div>

              <div v-else class="review">
                <div class="review-banner"><ClipboardCheck :size="22"/><div><strong>送信前に内容をご確認ください</strong><p>各セクションの編集ボタンから回答を修正できます。</p></div></div>
                <article v-for="group in reviewGroups" :key="group.title" class="review-card">
                  <div class="review-heading"><h2>{{ group.title }}</h2><button @click="editStep(group.step)"><Pencil :size="14"/>編集</button></div>
                  <div v-for="row in group.rows" :key="row[0]" class="review-row"><strong>{{ row[0] }}</strong><p>{{ row[1] }}</p></div>
                </article>
                <label class="agreement"><input v-model="form.agreement" type="checkbox"><span><b>確認事項に同意します</b>入力内容に虚偽がなく、奈落鯖のルールと運営方針を守ります。</span></label>
                <input v-model="form.website" class="honeypot" tabindex="-1" autocomplete="off" aria-hidden="true">
              </div>
            </div>
          </Transition>

          <div class="actions"><button class="secondary" :disabled="current === 0 || sending" @click="back"><ChevronLeft :size="18"/>戻る</button><span class="action-step">{{ current + 1 }} / {{ steps.length }}</span><button v-if="current < 5" class="primary" @click="next">次へ<ChevronRight :size="18"/></button><button v-else class="submit" :disabled="sending" @click="submit"><LoaderCircle v-if="sending" class="spin" :size="18"/><Send v-else :size="18"/>{{ sending ? '送信中…' : '応募を送信' }}</button></div>
        </template>
      </section>
      <footer class="site-footer"><span>奈落鯖 Helper Recruitment</span><span>入力内容は送信までこの端末内に保存されます</span><button type="button" @click="refreshHealth"><RefreshCw :size="13"/>接続を再確認</button></footer>
    </main>

    <Transition name="toast"><div v-if="toast.show" class="toast" :class="toast.type" role="status"><Check v-if="toast.type === 'success'" :size="18"/><AlertTriangle v-else-if="toast.type === 'error' || toast.type === 'warning'" :size="18"/><Cloud v-else :size="18"/><span>{{ toast.message }}</span><button aria-label="閉じる" @click="toast.show = false"><X :size="16"/></button></div></Transition>

    <Transition name="modal"><div v-if="resetDialog" class="modal-backdrop" @click.self="resetDialog = false"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="reset-title"><div class="modal-icon"><AlertTriangle/></div><h2 id="reset-title">下書きを削除しますか？</h2><p>入力した内容はすべて消去され、元に戻せません。</p><div><button class="secondary" @click="resetDialog = false">キャンセル</button><button class="danger" @click="confirmReset">削除する</button></div></div></div></Transition>

    <Transition name="fade"><div v-if="sending" class="sending-overlay" aria-live="polite"><div><LoaderCircle class="spin" :size="34"/><strong>応募を送信しています</strong><span>画面を閉じずにお待ちください</span></div></div></Transition>
  </div>
</template>
