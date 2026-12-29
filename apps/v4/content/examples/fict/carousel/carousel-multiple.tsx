import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { Card, CardContent } from '@/components/ui/card'

export default function CarouselMultipleExample() {
  const destinations = ['Tokyo', 'Seoul', 'Taipei', 'Hanoi', 'Bangkok', 'Penang']
  return (
    <Carousel opts={{ align: 'start', slidesToScroll: 'auto' }} class="mx-auto w-full max-w-xs sm:max-w-sm">
      <CarouselContent>
        {destinations.map((name, index) => (
          <CarouselItem key={name} class="basis-full sm:basis-1/2 lg:basis-1/3">
            <Card class="mx-1 my-1">
              <CardContent class="grid aspect-square place-content-center gap-1 p-4 text-center">
                <span class="text-xs text-muted-foreground">Stop {index + 1}</span>
                <span class="text-lg font-semibold">{name}</span>
              </CardContent>
            </Card>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious class="hidden sm:inline-flex" />
      <CarouselNext class="hidden sm:inline-flex" />
    </Carousel>
  )
}
