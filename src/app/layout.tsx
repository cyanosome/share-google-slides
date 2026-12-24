import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Share-Slides for Antigravity | Google AI Community",
  description:
    "Google Slides テンプレートと Antigravity 用レイアウト最適化プロンプトを1クリックで共有できるコミュニティプラットフォーム",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="font-sans antialiased bg-zinc-50 text-zinc-950">
        {children}
      </body>
    </html>
  );
}
