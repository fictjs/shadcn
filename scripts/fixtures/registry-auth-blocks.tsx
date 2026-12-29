import { createSignal } from 'fict/advanced'
import { Signup01Block } from '@/components/blocks/signup-01'
import { Login03Block } from '@/components/blocks/login-03'
import { Login05Block } from '@/components/blocks/login-05'

export default function AuthBlocksFixture() {
  const result = createSignal('')
  const requests = createSignal(0)
  let finish: (() => void) | undefined
  function register(data: FormData) {
    requests(requests() + 1)
    result(Array.from(data.keys()).join(','))
    return new Promise<void>(resolve => { finish = resolve })
  }
  function provider(action: string) { result(action) }
  return (
    <div>
      <section id="signup"><Signup01Block onSubmit={register} /></section>
      <section id="login"><Login03Block /></section>
      <section id="passwordless"><Login05Block onAction={provider} /></section>
      <button onClick={() => finish?.()}>Finish</button>
      <output id="result">{requests()} {result()}</output>
    </div>
  )
}
