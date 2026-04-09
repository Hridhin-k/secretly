import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "../components/AppShell";
import { AuthProvider } from "../auth/auth-provider";
import { MockSocialProvider } from "../social/mock-social";
import { HideStaticDataProvider, StaticDataDevButton } from "../dev/hide-static-data";
import { SiteConfigProvider } from "../config/site-config-context";

export const metadata: Metadata = {
  title: "Secretly",
  description: "Anonymous social confessional app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <AuthProvider>
          <HideStaticDataProvider>
            <SiteConfigProvider>
              <MockSocialProvider>
                <StaticDataDevButton />
                <AppShell>{children}</AppShell>
              </MockSocialProvider>
            </SiteConfigProvider>
          </HideStaticDataProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
