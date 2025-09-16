import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import type { Movie } from "@/lib/types"
import { Info, Star, Calendar, Clapperboard, ShoppingCart } from "lucide-react"

type MovieDetailsSheetProps = {
  movie: Movie
}

export default function MovieDetailsSheet({ movie }: MovieDetailsSheetProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="bg-transparent border-white/50 text-white hover:bg-white/10 hover:text-white w-full">
          <Info className="mr-2 h-4 w-4" />
          More Details
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="rounded-t-2xl max-h-[80vh] overflow-y-auto">
        <SheetHeader className="text-left">
          <SheetTitle className="text-3xl font-bold">{movie.title}</SheetTitle>
          <SheetDescription>
            {movie.description}
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-4 py-4">
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 text-lg">
                    <Star className="w-5 h-5 text-yellow-400" fill="currentColor" />
                    <span className="font-bold">{movie.rating.toFixed(1)}</span>
                    <span className="text-muted-foreground text-sm">/ 10</span>
                </div>
                <div className="flex items-center gap-1 text-lg">
                    <Calendar className="w-5 h-5 text-muted-foreground" />
                    <span className="font-bold">{movie.release_year}</span>
                </div>
            </div>
            <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 mb-2">
                    <Clapperboard className="w-5 h-5" />
                    Genres
                </h3>
                <div className="flex flex-wrap gap-2">
                    {movie.genres.map(genre => <Badge key={genre}>{genre}</Badge>)}
                </div>
            </div>
            <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 mb-2">
                    <Tv className="w-5 h-5" />
                    Stream
                </h3>
                <div className="flex flex-wrap gap-2">
                    {movie.streaming_platforms.length > 0 ? movie.streaming_platforms.map(p => <Badge key={p.name} variant="secondary">{p.name}</Badge>) : <p className="text-sm text-muted-foreground">Not available for streaming.</p>}
                </div>
            </div>
             <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 mb-2">
                    <ShoppingCart className="w-5 h-5" />
                    Rent or Buy
                </h3>
                <div className="flex flex-wrap gap-2">
                    {movie.rent_buy_platforms.length > 0 ? movie.rent_buy_platforms.map(p => <Badge key={p.name} variant="outline">{p.name}</Badge>) : <p className="text-sm text-muted-foreground">Not available for rent or purchase.</p>}
                </div>
            </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
