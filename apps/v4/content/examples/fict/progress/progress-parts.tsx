import { Progress, ProgressLabel, ProgressValue } from '@/components/ui/progress'

export default function ProgressPartsDemo() {
  return (
    <Progress value={3} max={5}>
      <ProgressLabel>Files uploaded</ProgressLabel>
      <ProgressValue />
    </Progress>
  )
}
