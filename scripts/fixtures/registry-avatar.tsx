import { $state } from 'fict'
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

const photo = 'data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%2232%22%20height=%2232%22/%3E'
const broken = 'data:image/png;base64,Yg=='

export default function AvatarFixture() {
  let src = $state(photo)
  let status = $state('idle')
  let errors = $state(0)
  let visible = $state(true)
  return (
    <div>
      <Avatar id="profile">
        {visible ? <AvatarImage src={src} alt="Profile"
          onLoadingStatusChange={(value: string) => { status = value }}
          onError={() => { errors++ }} /> : null}
        <AvatarFallback>JD</AvatarFallback>
        <AvatarBadge>+</AvatarBadge>
      </Avatar>
      <Avatar id="neighbor"><AvatarFallback>AB</AvatarFallback></Avatar>
      <Avatar asChild id="alias" size="lg">
        <a href="#profile"><AvatarImage src={photo} alt="Link" /><AvatarFallback>JD</AvatarFallback></a>
      </Avatar>
      <output id="status">{status}</output>
      <output id="errors">{errors}</output>
      <button onClick={() => { src = broken }}>Broken</button>
      <button onClick={() => { src = photo }}>Retry</button>
      <button onClick={() => { visible = !visible }}>Toggle photo</button>
    </div>
  )
}
