import { Skeleton } from "@/components/ui/skeleton";
import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center flex-1 p-4">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <h2 className="text-2xl font-semibold text-muted-foreground">Loading Room...</h2>
        <p className="text-muted-foreground">Getting everything ready for you.</p>
      </div>
      <div className="w-full max-w-sm mt-8">
        <Skeleton className="h-10 w-3/4 mx-auto" />
        <Skeleton className="h-8 w-1/2 mx-auto mt-4" />
        <Skeleton className="h-[450px] w-full mt-8 rounded-xl" />
      </div>
    </div>
  );
}
