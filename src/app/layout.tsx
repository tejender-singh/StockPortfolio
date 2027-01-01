import type { Metadata } from "next";
import "./globals.css";
import { RootLayout } from "@/components/RootLayout";
import { ReduxProvider } from "@/components/ReduxProvider";

export const metadata: Metadata = {
  title: "Stock Portfolio",
  description: "Personal dashboard for NSE & BSE stocks",
};

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <ReduxProvider>
      <RootLayout>{children}</RootLayout>
    </ReduxProvider>
  );
}
