import { LanguageProvider } from "@/components/language-provider";
import { ParaphraserApp } from "@/components/paraphraser-app";

export default function Home() {
  return (
    <LanguageProvider>
      <ParaphraserApp />
    </LanguageProvider>
  );
}
