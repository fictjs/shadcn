import { useIsMobile } from '@/lib/hooks/use-mobile'
import { Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'
import { Button } from '@/components/ui/button'

export default function BreadcrumbResponsiveExample() {
  const mobile = useIsMobile()
  const parents = ['Library', 'Design', 'Components']
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="#home">Home</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          {mobile() ? (
            <Drawer>
              <DrawerTrigger asChild>
                <Button size="icon-sm" variant="ghost" aria-label="Show path"><BreadcrumbEllipsis /></Button>
              </DrawerTrigger>
              <DrawerContent>
                <DrawerHeader>
                  <DrawerTitle>Navigate to</DrawerTitle>
                  <DrawerDescription>Choose a parent folder.</DrawerDescription>
                </DrawerHeader>
                <nav class="grid gap-2 px-5">
                  {parents.map(item => (
                    <DrawerClose key={item} asChild>
                      <BreadcrumbLink href={'#' + item.toLowerCase()} class="py-2">{item}</BreadcrumbLink>
                    </DrawerClose>
                  ))}
                </nav>
                <DrawerFooter><DrawerClose asChild><Button variant="outline">Close</Button></DrawerClose></DrawerFooter>
              </DrawerContent>
            </Drawer>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="icon-sm" variant="ghost" aria-label="Show path"><BreadcrumbEllipsis /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {parents.map(item => (
                  <DropdownMenuItem key={item} asChild>
                    <BreadcrumbLink href={'#' + item.toLowerCase()}>{item}</BreadcrumbLink>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>Buttons</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}
