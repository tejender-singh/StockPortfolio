import { Suspense } from "react";
import { Home } from "@/components/Home";

export default function HomePage() {
  // Home reads which rows are open from the URL, which needs a Suspense boundary.
  return (
    <Suspense>
      <Home />
    </Suspense>
  );
}
