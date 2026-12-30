import { useFormAction } from '@/lib/hooks/use-form-action'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

export default function UseFormActionDemoExample() {
  const vote = useFormAction<number>((total, data) => total + Number(data.get('points')), 0)
  return (
    <form class="grid w-full max-w-xs gap-3" onSubmit={event => { void vote.submit(event) }} onReset={vote.reset}>
      <Label for="points">Story points</Label>
      <Input type="number" id="points" name="points" min="1" max="10" required defaultValue="3" />
      <div class="flex gap-2">
        <Button type="submit" disabled={vote.pending()}>Add points</Button>
        <Button type="reset" variant="outline">Reset</Button>
      </div>
      <output>Total: {vote.state()}</output>
    </form>
  )
}
