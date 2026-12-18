import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Weinsommelie | RHODOS Cottbus',
  description: 'Der digitale Weinsommelier des Restaurants RHODOS in Cottbus.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="de"><body>{children}</body></html>;
}
