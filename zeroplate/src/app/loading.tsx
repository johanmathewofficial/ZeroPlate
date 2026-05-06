export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background">
      <div className="w-16 h-16 relative flex items-center justify-center">
        <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
        <span className="font-bold text-primary text-xl relative z-10">Z</span>
      </div>
      <p className="mt-4 text-muted-foreground font-medium animate-pulse">Loading ZeroPlate...</p>
    </div>
  );
}
