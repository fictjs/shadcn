import { buttonVariants } from '@/components/ui/button'

export default function ButtonRenderExample() {
  return (
    <a href="#login" class={buttonVariants({ variant: 'secondary', size: 'sm' })}>Login</a>
  )
}
