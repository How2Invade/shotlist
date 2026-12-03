"use client";
import { CopilotChat, useConfigureSuggestions } from "@copilotkit/react-core/v2";
import Storyboard from "@/components/Storyboard";
import ThemeToggle from "@/components/ThemeToggle";

export default function Home() {
  // quick prompts shown above the chat box
  useConfigureSuggestions({
    suggestions: [
      { title: "Cafe launch reel", message: "Plan a 30 sec reel for a new cafe launch. Moody, handheld, golden hour." },
      { title: "Cut to 15 sec", message: "Cut this down to 15 seconds. Keep the strongest shots." },
      { title: "Add B-roll", message: "Add two slow motion B-roll shots that match the vibe." },
    ],
    available: "always",
  });

  return (
    <main className="app">
      <aside className="chat">
        <header className="brand">
          <h1>Shotlist</h1>
          <ThemeToggle />
        </header>
        <CopilotChat className="chat-body" labels={{ chatInputPlaceholder: "Describe your shoot...", welcomeMessageText: "What are we shooting?" }} />
      </aside>
      <Storyboard />
    </main>
  );
}
