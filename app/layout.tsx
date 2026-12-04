import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Interview English Lab | 영어 면접 말하기 연습",
  description: "취업 영어 면접 질문을 듣고, 말하고, 답변을 돌아보는 연습 공간",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
