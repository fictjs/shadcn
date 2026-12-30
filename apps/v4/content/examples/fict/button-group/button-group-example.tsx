import {
  AlertTriangle as AlertTriangleIcon,
  ArrowLeft as ArrowLeftIcon,
  ArrowRight as ArrowRightIcon,
  AudioLines as AudioLinesIcon,
  Check as CheckIcon,
  ChevronDown as ChevronDownIcon,
  Copy as CopyIcon,
  FlipHorizontal as FlipHorizontalIcon,
  FlipVertical as FlipVerticalIcon,
  Heart as HeartIcon,
  Minus as MinusIcon,
  Plus as PlusIcon,
  RotateCw as RotateCwIcon,
  Search as SearchIcon,
  Share as ShareIcon,
  Trash as TrashIcon,
  UserRoundX as UserRoundXIcon,
  VolumeOff as VolumeOffIcon,
} from 'lucide'
import { Icon } from '@/components/ui/icon'
import { $state } from 'fict'
import { Example, ExampleWrapper } from '@/components/ui/example'
import { Button } from '@/components/ui/button'
import { ButtonGroup, ButtonGroupText } from '@/components/ui/button-group'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Field, FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

export default function ButtonGroupExample() {
  return (
    <TooltipProvider delayDuration={0}>
      <ExampleWrapper>
        <ButtonGroupBasic />
        <ButtonGroupWithInput />
        <ButtonGroupWithText />
        <ButtonGroupWithDropdown />
        <ButtonGroupWithSelect />
        <ButtonGroupWithIcons />
        <ButtonGroupWithInputGroup />
        <ButtonGroupWithFields />
        <ButtonGroupWithLike />
        <ButtonGroupWithSelectAndInput />
        <ButtonGroupNested />
        <ButtonGroupPagination />
        <ButtonGroupPaginationSplit />
        <ButtonGroupNavigation />
        <ButtonGroupTextAlignment />
        <ButtonGroupVertical />
        <ButtonGroupVerticalNested />
      </ExampleWrapper>
    </TooltipProvider>
  )
}

function ButtonGroupBasic() {
  return (
    <Example title="Basic">
      <div class="flex flex-col gap-4">
        <ButtonGroup class="max-sm:*:px-2">
          <Button variant="outline">Button</Button>
          <Button variant="outline">Another Button</Button>
        </ButtonGroup>
      </div>
    </Example>
  )
}

function ButtonGroupWithInput() {
  return (
    <Example title="With Input">
      <div class="flex flex-col gap-4">
        <ButtonGroup>
          <Button variant="outline">Button</Button>
          <Input placeholder="Type something here..." />
        </ButtonGroup>
        <ButtonGroup>
          <Input placeholder="Type something here..." />
          <Button variant="outline">Button</Button>
        </ButtonGroup>
      </div>
    </Example>
  )
}

function ButtonGroupWithText() {
  return (
    <Example title="With Text">
      <div class="flex flex-col gap-4">
        <ButtonGroup>
          <ButtonGroupText>Text</ButtonGroupText>
          <Button variant="outline">Another Button</Button>
        </ButtonGroup>
        <ButtonGroup>
          <ButtonGroupText asChild>
            <Label for="input-text">GPU Size</Label>
          </ButtonGroupText>
          <Input id="input-text" placeholder="Type something here..." class="style-luma:border-border" />
        </ButtonGroup>
      </div>
    </Example>
  )
}

function ButtonGroupWithDropdown() {
  return (
    <Example title="With Dropdown">
      <div class="flex flex-col gap-4">
        <ButtonGroup>
          <Button variant="outline">Update</Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Update options">
                <Icon icon={ChevronDownIcon} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Disable</DropdownMenuItem>
              <DropdownMenuItem variant="destructive">Uninstall</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
        <ButtonGroup>
          <Button variant="outline">Follow</Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Follow options">
                <Icon icon={ChevronDownIcon} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" class="w-50">
              <DropdownMenuGroup>
                <DropdownMenuItem>
                  <Icon icon={VolumeOffIcon} />
                  Mute Conversation
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Icon icon={CheckIcon} />
                  Mark as Read
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Icon icon={AlertTriangleIcon} />
                  Report Conversation
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Icon icon={UserRoundXIcon} />
                  Block User
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Icon icon={ShareIcon} />
                  Share Conversation
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Icon icon={CopyIcon} />
                  Copy Conversation
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem variant="destructive">
                  <Icon icon={TrashIcon} />
                  Delete Conversation
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
      </div>
    </Example>
  )
}

function ButtonGroupWithSelect() {
  let currency = $state('$')
  function setCurrency(value: typeof currency) {
    currency = value
  }

  return (
    <Example title="With Select">
      <Field>
        <Label for="amount">Amount</Label>
        <ButtonGroup>
          <Select value={currency} onValueChange={setCurrency}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              <SelectGroup>
                <SelectItem value="$">$</SelectItem>
                <SelectItem value="€">€</SelectItem>
                <SelectItem value="£">£</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <Input id="amount" placeholder="Enter amount to send" />
          <Button variant="outline" aria-label="Send amount">
            <Icon icon={ArrowRightIcon} />
          </Button>
        </ButtonGroup>
      </Field>
    </Example>
  )
}

function ButtonGroupWithIcons() {
  return (
    <Example title="With Icons">
      <div class="flex flex-col gap-4">
        <ButtonGroup>
          <Button variant="outline" aria-label="Flip horizontally">
            <Icon icon={FlipHorizontalIcon} />
          </Button>
          <Button variant="outline" aria-label="Flip vertically">
            <Icon icon={FlipVerticalIcon} />
          </Button>
          <Button variant="outline" aria-label="Rotate clockwise">
            <Icon icon={RotateCwIcon} />
          </Button>
        </ButtonGroup>
      </div>
    </Example>
  )
}

function ButtonGroupWithInputGroup() {
  return (
    <Example title="With Input Group">
      <div class="flex flex-col gap-4">
        <InputGroup>
          <InputGroupInput placeholder="Type to search..." />
          <InputGroupAddon align="inline-start" class="text-muted-foreground">
            <Icon icon={SearchIcon} />
          </InputGroupAddon>
        </InputGroup>
      </div>
    </Example>
  )
}

function ButtonGroupWithFields() {
  return (
    <Example title="With Fields">
      <FieldGroup class="grid grid-cols-3 gap-4">
        <Field class="col-span-2">
          <Label for="width">Width</Label>
          <ButtonGroup>
            <InputGroup>
              <InputGroupInput id="width" />
              <InputGroupAddon class="text-muted-foreground">W</InputGroupAddon>
              <InputGroupAddon align="inline-end" class="text-muted-foreground">
                px
              </InputGroupAddon>
            </InputGroup>
            <Button variant="outline" size="icon" aria-label="Decrease width">
              <Icon icon={MinusIcon} />
            </Button>
            <Button variant="outline" size="icon" aria-label="Increase width">
              <Icon icon={PlusIcon} />
            </Button>
          </ButtonGroup>
        </Field>
      </FieldGroup>
    </Example>
  )
}

function ButtonGroupWithLike() {
  return (
    <Example title="With Like">
      <ButtonGroup>
        <Button variant="outline">
          <Icon icon={HeartIcon} data-icon="inline-start" /> Like
        </Button>
        <Button variant="outline" asChild size="icon" class="w-12">
          <span>1.2K</span>
        </Button>
      </ButtonGroup>
    </Example>
  )
}

function ButtonGroupWithSelectAndInput() {
  return (
    <Example title="With Select and Input">
      <ButtonGroup>
        <Select defaultValue="hours">
          <SelectTrigger id="duration" aria-label="Duration unit">
            <SelectValue placeholder="Select duration" />
          </SelectTrigger>
          <SelectContent align="start">
            <SelectGroup>
              <SelectItem value="hours">Hours</SelectItem>
              <SelectItem value="days">Days</SelectItem>
              <SelectItem value="weeks">Weeks</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
        <Input aria-label="Duration" />
      </ButtonGroup>
    </Example>
  )
}

function ButtonGroupNested() {
  return (
    <Example title="Nested">
      <ButtonGroup>
        <ButtonGroup>
          <Button variant="outline" size="icon" aria-label="Add attachment">
            <Icon icon={PlusIcon} />
          </Button>
        </ButtonGroup>
        <ButtonGroup>
          <InputGroup>
            <InputGroupInput aria-label="Message draft" placeholder="Send a message..." />
            <InputGroupAddon align="inline-end">
              <Tooltip>
                <TooltipTrigger asChild>
                  <InputGroupButton size="icon-xs" aria-label="Voice mode">
                    <Icon icon={AudioLinesIcon} />
                  </InputGroupButton>
                </TooltipTrigger>
                <TooltipContent>Voice Mode</TooltipContent>
              </Tooltip>
            </InputGroupAddon>
          </InputGroup>
        </ButtonGroup>
      </ButtonGroup>
    </Example>
  )
}

function ButtonGroupPagination() {
  return (
    <Example title="Pagination">
      <ButtonGroup class="max-sm:*:px-2">
        <Button variant="outline" size="sm">
          <Icon icon={ArrowLeftIcon} data-icon="inline-start" />
          <span class="max-sm:sr-only">Previous</span>
        </Button>
        <Button variant="outline" size="sm">
          1
        </Button>
        <Button variant="outline" size="sm">
          2
        </Button>
        <Button variant="outline" size="sm">
          3
        </Button>
        <Button variant="outline" size="sm">
          4
        </Button>
        <Button variant="outline" size="sm">
          5
        </Button>
        <Button variant="outline" size="sm">
          <span class="max-sm:sr-only">Next</span>
          <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
      </ButtonGroup>
    </Example>
  )
}

function ButtonGroupPaginationSplit() {
  return (
    <Example title="Pagination Split">
      <ButtonGroup class="max-sm:**:data-[slot=button]:px-2">
        <ButtonGroup>
          <Button variant="outline" size="sm">
            1
          </Button>
          <Button variant="outline" size="sm">
            2
          </Button>
          <Button variant="outline" size="sm">
            3
          </Button>
          <Button variant="outline" size="sm">
            4
          </Button>
          <Button variant="outline" size="sm">
            5
          </Button>
        </ButtonGroup>
        <ButtonGroup>
          <Button variant="outline" size="icon-xs" aria-label="Previous page">
            <Icon icon={ArrowLeftIcon} />
          </Button>
          <Button variant="outline" size="icon-xs" aria-label="Next page">
            <Icon icon={ArrowRightIcon} />
          </Button>
        </ButtonGroup>
      </ButtonGroup>
    </Example>
  )
}

function ButtonGroupNavigation() {
  return (
    <Example title="Navigation">
      <ButtonGroup>
        <ButtonGroup>
          <Button variant="outline" aria-label="Back">
            <Icon icon={ArrowLeftIcon} />
          </Button>
          <Button variant="outline" aria-label="Forward">
            <Icon icon={ArrowRightIcon} />
          </Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Single navigation button">
          <Button variant="outline" size="icon" aria-label="Back">
            <Icon icon={ArrowLeftIcon} />
          </Button>
        </ButtonGroup>
      </ButtonGroup>
    </Example>
  )
}

function ButtonGroupTextAlignment() {
  return (
    <Example title="Text Alignment">
      <Field>
        <Label id="alignment-label">Text Alignment</Label>
        <ButtonGroup aria-labelledby="alignment-label" class="max-sm:*:px-2">
          <Button variant="outline" size="sm">
            Left
          </Button>
          <Button variant="outline" size="sm">
            Center
          </Button>
          <Button variant="outline" size="sm">
            Right
          </Button>
          <Button variant="outline" size="sm">
            Justify
          </Button>
        </ButtonGroup>
      </Field>
    </Example>
  )
}

function ButtonGroupVertical() {
  return (
    <Example title="Vertical">
      <div class="flex gap-6">
        <ButtonGroup orientation="vertical" aria-label="Media controls" class="h-fit">
          <Button variant="outline" size="icon" aria-label="Increase volume">
            <Icon icon={PlusIcon} />
          </Button>
          <Button variant="outline" size="icon" aria-label="Decrease volume">
            <Icon icon={MinusIcon} />
          </Button>
        </ButtonGroup>
      </div>
    </Example>
  )
}

function ButtonGroupVerticalNested() {
  return (
    <Example title="Vertical Nested">
      <ButtonGroup orientation="vertical" aria-label="Design tools palette">
        <ButtonGroup orientation="vertical">
          <Button variant="outline" size="icon" aria-label="Search">
            <Icon icon={SearchIcon} />
          </Button>
          <Button variant="outline" size="icon" aria-label="Copy">
            <Icon icon={CopyIcon} />
          </Button>
          <Button variant="outline" size="icon" aria-label="Share">
            <Icon icon={ShareIcon} />
          </Button>
        </ButtonGroup>
        <ButtonGroup orientation="vertical">
          <Button variant="outline" size="icon" aria-label="Flip horizontally">
            <Icon icon={FlipHorizontalIcon} />
          </Button>
          <Button variant="outline" size="icon" aria-label="Flip vertically">
            <Icon icon={FlipVerticalIcon} />
          </Button>
          <Button variant="outline" size="icon" aria-label="Rotate clockwise">
            <Icon icon={RotateCwIcon} />
          </Button>
        </ButtonGroup>
        <ButtonGroup>
          <Button variant="outline" size="icon" aria-label="Delete">
            <Icon icon={TrashIcon} />
          </Button>
        </ButtonGroup>
      </ButtonGroup>
    </Example>
  )
}

/*
Adapted from shadcn/ui, https://github.com/shadcn-ui/ui
MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
