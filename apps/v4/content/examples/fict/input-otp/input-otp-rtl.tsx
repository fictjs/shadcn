import { $state } from 'fict'
import { useId } from '@fictjs/id'
import { Field, FieldLabel } from '@/components/ui/field'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'

const translations = {
  ar: { dir: 'rtl', label: 'رمز التحقق' },
  he: { dir: 'rtl', label: 'קוד אימות' },
  en: { dir: 'ltr', label: 'Verification code' },
} as const

export default function InputOTPRtlExample() {
  let language = $state<keyof typeof translations>('ar')
  const id = useId()()
  const text = () => translations[language]

  return (
    <div class="grid gap-4">
      <select aria-label="Preview language" value={language} onChange={event => {
        language = event.currentTarget.value as keyof typeof translations
      }}>
        <option value="ar">Arabic (العربية)</option>
        <option value="he">Hebrew (עברית)</option>
        <option value="en">English</option>
      </select>
      <Field class="mx-auto max-w-xs" dir={text().dir} lang={language}>
        <FieldLabel id={id + '-label'} for={id}>{text().label}</FieldLabel>
        <InputOTP id={id} aria-labelledby={id + '-label'} dir={text().dir} defaultValue="123456" maxLength={6}>
          <InputOTPGroup>
            {Array.from({ length: 6 }, (_, index) => <InputOTPSlot key={index} index={index} />)}
          </InputOTPGroup>
        </InputOTP>
      </Field>
    </div>
  )
}
