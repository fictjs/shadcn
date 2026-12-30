import { Progress } from '@/components/ui/progress'

export default function ProgressLabelExample() {
  return <div class="grid w-full max-w-sm gap-2"><div class="flex justify-between"><span id="upload-progress-label">Upload progress</span><span>66%</span></div><Progress id="upload-progress" aria-labelledby="upload-progress-label" value={66} max={100} /></div>
}
