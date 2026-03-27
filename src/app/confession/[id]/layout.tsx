import { MOCK_CONFESSIONS } from "../../../constants";

export function generateStaticParams() {
  return MOCK_CONFESSIONS.map((c) => ({
    id: c.id,
  }));
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
