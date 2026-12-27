import Tracker from "../components/tracker/Tracker";
import "../styles/tokens.css";
import "../styles/globals.css";
export const viewport = { viewportFit: "cover" };
export const metadata = {
  title: "Wellness",
  appleWebApp: { capable: true, title: "Wellness" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <Tracker>{children}</Tracker>
      </body>
    </html>
  );
}
