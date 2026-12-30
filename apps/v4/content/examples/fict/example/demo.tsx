import { $state } from 'fict'
import {
  ArrowLeft as ArrowLeftIcon,
  ArrowRight as ArrowRightIcon,
  Check as CheckIcon,
  ChevronDown as ChevronDownIcon,
  ChevronRight as ChevronRightIcon,
  ChevronUp as ChevronUpIcon,
  CircleAlert as CircleAlertIcon,
  Copy as CopyIcon,
  Loader2 as Loader2Icon,
  Minus as MinusIcon,
  MoreHorizontal as MoreHorizontalIcon,
  Plus as PlusIcon,
  Search as SearchIcon,
  Settings as SettingsIcon,
  Share as ShareIcon,
  ShoppingBag as ShoppingBagIcon,
  Trash as TrashIcon,
} from 'lucide'
import { Icon } from '@/components/ui/icon'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Field, FieldGroup } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@/components/ui/input-group'
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

export default function Demo() {
  let sliderValue = $state<number[]>([500])
  function setSliderValue(value: number[]) {
    sliderValue = value
  }
  const handleSliderValueChange = (value: number[]) => {
    setSliderValue(value)
  }

  return (
    <div class="flex min-h-screen w-full flex-col items-center justify-center bg-muted p-4 sm:p-6 lg:p-12 dark:bg-background">
      <div class="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
        <div class="flex min-w-0 flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Style Overview</CardTitle>
              <CardDescription class="line-clamp-2">
                Designers love packing quirky glyphs into test phrases. This is a preview of the typography
                styles.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div class="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {[
                  '--background',
                  '--foreground',
                  '--primary',
                  '--secondary',
                  '--muted',
                  '--accent',
                  '--border',
                  '--chart-1',
                  '--chart-2',
                  '--chart-3',
                  '--chart-4',
                  '--chart-5',
                ].map((variant) => (
                  <div key={variant} class="flex flex-col flex-wrap items-center gap-2">
                    <div
                      class="relative aspect-square w-full rounded-lg bg-(--color) after:absolute after:inset-0 after:rounded-lg after:border after:border-border after:mix-blend-darken dark:after:mix-blend-lighten"
                      style={{
                        '--color': `var(${variant})`,
                      }}
                    />
                    <div class="hidden max-w-14 truncate font-mono text-[0.60rem] md:block">{variant}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <div class="grid grid-cols-4 place-items-center gap-4 lg:grid-cols-8">
                <Card class="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <Icon icon={CopyIcon} />
                </Card>
                <Card class="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <Icon icon={CircleAlertIcon} />
                </Card>
                <Card class="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <Icon icon={TrashIcon} />
                </Card>
                <Card class="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <Icon icon={ShareIcon} />
                </Card>
                <Card class="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <Icon icon={ShoppingBagIcon} />
                </Card>
                <Card class="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <Icon icon={MoreHorizontalIcon} />
                </Card>
                <Card class="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <Icon icon={Loader2Icon} />
                </Card>
                <Card class="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <Icon icon={PlusIcon} />
                </Card>
                <Card class="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <Icon icon={MinusIcon} />
                </Card>
                <Card class="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <Icon icon={ArrowLeftIcon} />
                </Card>
                <Card class="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <Icon icon={ArrowRightIcon} />
                </Card>
                <Card class="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <Icon icon={CheckIcon} />
                </Card>
                <Card class="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <Icon icon={ChevronDownIcon} />
                </Card>
                <Card class="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <Icon icon={ChevronRightIcon} />
                </Card>
                <Card class="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <Icon icon={SearchIcon} />
                </Card>
                <Card class="flex size-8 items-center justify-center p-0 shadow-none *:[svg]:size-4">
                  <Icon icon={SettingsIcon} />
                </Card>
              </div>
            </CardContent>
          </Card>
        </div>
        <div class="flex min-w-0 flex-col gap-4">
          <Card class="w-full">
            <CardContent class="flex flex-col gap-6">
              <div class="flex min-w-0 flex-col gap-4">
                <div class="flex flex-wrap gap-2">
                  <Button>Button</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                </div>
                <Item variant="outline">
                  <ItemContent>
                    <ItemTitle>Two-factor authentication</ItemTitle>
                    <ItemDescription class="text-pretty xl:hidden 2xl:block">
                      Verify via email or phone number.
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions class="hidden md:flex">
                    <Button size="sm" variant="secondary">
                      Enable
                    </Button>
                  </ItemActions>
                </Item>
              </div>
              <Slider
                value={sliderValue}
                onValueChange={handleSliderValueChange}
                max={1000}
                min={0}
                step={10}
                class="flex-1"
                aria-label="Slider"
              />
              <FieldGroup>
                <Field>
                  <InputGroup>
                    <InputGroupInput placeholder="Name" />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>
                        <Icon icon={SearchIcon} />
                      </InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                </Field>
                <Field class="flex-1">
                  <Textarea placeholder="Message" class="resize-none" />
                </Field>
              </FieldGroup>
              <div class="flex flex-wrap items-center gap-2">
                <div class="flex gap-2">
                  <Badge>Badge</Badge>
                  <Badge variant="secondary">Secondary</Badge>
                  <Badge variant="outline">Outline</Badge>
                </div>
                <RadioGroup defaultValue="apple" class="ml-auto flex w-fit gap-3">
                  <RadioGroupItem value="apple" />
                  <RadioGroupItem value="banana" />
                </RadioGroup>
                <div class="flex gap-3">
                  <Checkbox defaultChecked />
                  <Checkbox />
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-4">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline">
                      <span class="hidden md:block">Alert Dialog</span>
                      <span class="block md:hidden">Dialog</span>
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent size="sm">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Allow accessory to connect?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Do you want to allow the USB accessory to connect to this device and your data?
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Don&apos;t allow</AlertDialogCancel>
                      <AlertDialogAction>Allow</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <ButtonGroup>
                  <Button variant="outline">Button Group</Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon" aria-label="More actions">
                        <Icon icon={ChevronUpIcon} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" side="top" class="w-fit">
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
                        <DropdownMenuItem>Mute Conversation</DropdownMenuItem>
                        <DropdownMenuItem>Mark as Read</DropdownMenuItem>
                        <DropdownMenuItem>Block User</DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>Conversation</DropdownMenuLabel>
                        <DropdownMenuItem>Share Conversation</DropdownMenuItem>
                        <DropdownMenuItem>Copy Conversation</DropdownMenuItem>
                        <DropdownMenuItem>Report Conversation</DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuItem variant="destructive">Delete Conversation</DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </ButtonGroup>
                <Switch defaultChecked class="ml-auto" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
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
