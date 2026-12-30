import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { BoardView, boardMetadata } from "@/components/Board";
import { BOARDS, BOARDS_PATH, findBoard } from "@/lib/boards";

export const revalidate = 300;
type Props = { params: Promise<{ poder: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const board = findBoard((await params).poder);
  return board ? boardMetadata(board) : {};
}

export default async function BoardPage({ params }: Props) {
  const board = findBoard((await params).poder);
  if (!board) notFound();
  if (board.slug === BOARDS[0].slug) permanentRedirect(BOARDS_PATH);
  return <BoardView board={board} />;
}
