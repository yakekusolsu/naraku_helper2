import { z } from 'zod'

const requiredText = (label, max, min = 1) =>
  z.string().trim().min(min, `${label}は${min}文字以上で入力してください`).max(max, `${label}は${max}文字以内で入力してください`)

const optionalText = (max) => z.string().trim().max(max).optional().default('')

const normalizedApplicationSchema = z.preprocess((raw) => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw
  const input = { ...raw }
  const text = (value) => typeof value === 'string' ? value.trim() : ''

  // Phase 5以前の送信項目にも一時的に対応します。
  input.discordHandle = text(input.discordHandle || input.discordUsername || input.discordUserName).replace(/^@+/, '').toLowerCase()
  input.communityExperience = text(input.communityExperience || input.staffExperience || input.experience)
  input.skills = text(input.skills || input.availableSkills || input.skill)

  const stringFields = [
    'discordName', 'timezone', 'activityDays', 'activityHours', 'motivation', 'idealHelper',
    'staffExperience', 'communityExperience', 'skills', 'strengths', 'weaknesses', 'teamwork',
    'conflict', 'scenarioGrief', 'scenarioDispute', 'scenarioUnknown', 'finalMessage', 'website',
  ]
  for (const field of stringFields) input[field] = text(input[field])
  if (input.timezone === '') input.timezone = '日本時間（JST）'
  input.agreement = input.agreement === true
  return input
}, z.object({
  discordName: requiredText('Discord表示名', 100),
  discordHandle: z.string().trim().toLowerCase().regex(/^[a-z0-9._]{2,32}$/, 'Discordハンドルネームは@を除いた半角小文字・数字・_・.の2〜32文字で入力してください'),
  age: z.coerce.number().int().min(13, '年齢は13歳以上で入力してください').max(99),
  timezone: optionalText(100),
  activityDays: requiredText('活動可能日', 200),
  activityHours: requiredText('活動時間', 200),
  motivation: requiredText('志望動機', 1500, 30),
  idealHelper: requiredText('理想のヘルパー像', 1000, 20),
  staffExperience: optionalText(1000),
  communityExperience: requiredText('コミュニティ・運営経験', 1000, 20),
  skills: requiredText('スキル', 1000, 10),
  strengths: requiredText('長所', 800, 10),
  weaknesses: requiredText('短所', 800, 10),
  teamwork: requiredText('チームワーク', 1000, 20),
  conflict: optionalText(1000),
  scenarioGrief: requiredText('迷惑行為・重大なルール違反への対応', 1200, 30),
  scenarioDispute: requiredText('利用者間の揉め事への対応', 1200, 30),
  scenarioUnknown: requiredText('判断困難時の対応', 1200, 30),
  finalMessage: optionalText(500),
  agreement: z.boolean().refine((value) => value === true, '確認事項への同意が必要です'),
  website: z.string().max(0, '不正な送信です').optional().default(''),
}).passthrough())

export const applicationSchema = normalizedApplicationSchema
