import { BoardView, boardMetadata } from "@/components/Board";
import { BOARDS } from "@/lib/boards";

export const revalidate = 300;
export const metadata = boardMetadata(BOARDS[0]);

export default function FirstBoard() {
  return <BoardView board={BOARDS[0]} />;
}
