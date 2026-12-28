import Link from "next/link";
import { ui } from "@/content/ui";
export default function NotFound() {
  return <main className="home"><h1>{ui.notFound}</h1><p><Link href="/">{ui.backToMap}</Link></p></main>;
}
