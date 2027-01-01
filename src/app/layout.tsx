import type { Metadata } from "next";
import "./globals.css";
import { RootLayout } from "@/components/RootLayout";

export const metadata: Metadata = {
  title: "Stock Portfolio",
  description: "Personal dashboard for NSE & BSE stocks",
};

export default function AppLayout({ children }: LayoutProps<"/">) {
  return <RootLayout>{children}</RootLayout>;
}
