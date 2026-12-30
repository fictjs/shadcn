import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@/components/ui/input-otp'
import { RefreshCwIcon } from '@/lib/example-icons'

export default function InputOTPFormExample() {
  let code = $state('')

  return (
    <Card class="w-full max-w-[336px]"><CardHeader><CardTitle>Verify your login</CardTitle><CardDescription>Enter the verification code we sent to your email address: <strong>m@example.com</strong>.</CardDescription></CardHeader><CardContent><Field><div class="flex flex-wrap items-center justify-between gap-2"><FieldLabel for="otp-verification">Verification code</FieldLabel><Button type="button" variant="outline" size="xs"><RefreshCwIcon />Resend Code</Button></div><InputOTP required value={code} id="otp-verification" onValueChange={next => { code = next }} maxLength={6}><InputOTPGroup>{[0, 1, 2].map(index => <InputOTPSlot key={index} index={index} class="h-12 w-11" />)}</InputOTPGroup><InputOTPSeparator /><InputOTPGroup>{[3, 4, 5].map(index => <InputOTPSlot key={index} index={index} class="h-12 w-11" />)}</InputOTPGroup></InputOTP><FieldDescription><a href="#">I no longer have access to this email address.</a></FieldDescription></Field></CardContent><CardFooter class="grid gap-2"><Button type="submit">Verify</Button><p>Having trouble signing in? <a href="#">Contact support</a></p></CardFooter></Card>
  )
}
