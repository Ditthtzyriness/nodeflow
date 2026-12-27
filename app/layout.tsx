import type { Metadata, Viewport } from "next";
import "@xyflow/react/dist/style.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "NodeFlow — Visual workflow automation",
  description: "Design, connect, and orchestrate automations with a visual workflow canvas.",
  applicationName: "NodeFlow"
};

export const viewport: Viewport = { themeColor: "#090b10", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}