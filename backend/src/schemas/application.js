import { z } from 'zod'

const requiredText = (label, max, min = 1) =>
  z.string().trim().min(min, `${label}は${min}文字以上で入力してください`).max(max, `${label}は${max}文字以内で入力してください`)

const optionalText = (max) => z.string().trim().max(max).optional().default('')

export const applicationSchema = z.object({
  discordName: requiredText('Discord表示名', 100),
  discordId: z.string().trim().regex(/^\d{17,20}$/, 'DiscordユーザーIDは17〜20桁の数字で入力してください'),
  minecraftId: requiredText('Minecraft ID', 50),
  age: z.coerce.number().int().min(13, '年齢は13歳以上で入力してください').max(99),
  timezone: optionalText(100),
  activityDays: requiredText('活動可能日', 200),
  activityHours: requiredText('活動時間', 200),
  motivation: requiredText('志望動機', 1500, 30),
  idealHelper: requiredText('理想のヘルパー像', 1000, 20),
  staffExperience: optionalText(1000),
  minecraftExperience: requiredText('Minecraft経験', 1000, 20),
  skills: requiredText('スキル', 1000, 10),
  strengths: requiredText('長所', 800, 10),
  weaknesses: requiredText('短所', 800, 10),
  teamwork: requiredText('チームワーク', 1000, 20),
  conflict: optionalText(1000),
  scenarioGrief: requiredText('荒らし対応', 1200, 30),
  scenarioDispute: requiredText('揉め事対応', 1200, 30),
  scenarioUnknown: requiredText('判断困難時の対応', 1200, 30),
  finalMessage: optionalText(500),
  agreement: z.boolean().refine((value) => value === true, '確認事項への同意が必要です'),
  website: z.string().max(0, '不正な送信です').optional().default(''),
}).strict()
