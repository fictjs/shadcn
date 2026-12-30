import {
  Check as CheckIcon,
  CreditCard as CreditCardIcon,
  Info as InfoIcon,
  Mail as MailIcon,
  Search as SearchIcon,
  Star as StarIcon,
} from 'lucide'
import { Icon } from '@/components/ui/icon'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'

export default function InputGroupIconExample() {
  return (
    <div class="grid w-full max-w-sm gap-6">
      <InputGroup>
        <InputGroupInput placeholder="Search..." />
        <InputGroupAddon>
          <Icon icon={SearchIcon} />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput type="email" placeholder="Enter your email" />
        <InputGroupAddon>
          <Icon icon={MailIcon} />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput placeholder="Card number" />
        <InputGroupAddon>
          <Icon icon={CreditCardIcon} />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <Icon icon={CheckIcon} />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput placeholder="Card number" />
        <InputGroupAddon align="inline-end">
          <Icon icon={StarIcon} />
          <Icon icon={InfoIcon} />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
