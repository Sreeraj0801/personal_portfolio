import type { Metadata } from "next";
import Title from "@/components/Title";
import Games from "@/components/games/Games";

export const metadata: Metadata = {
  title: "Games",
  description: "Pen-and-paper games to play between posts: Noughts & Crosses, Dots & Boxes and Hangman.",
};

export default function GamesPage() {
  return (
    <>
      <Title>Games</Title>
      <p className="intro">The games from the back page of a school notebook. Play the computer or a friend. Scores stay on this device.</p>
      <Games />
    </>
  );
}
