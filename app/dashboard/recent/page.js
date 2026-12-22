import RecentRecordingsPage from '@/components/dashboard/recent-recordings-page';

export const metadata = {
  title: 'Recent recordings — Booking Hub',
  description: 'All recorded bookings in your Booking Hub ledger, newest first.',
};

export default function RecentRecordingsRoute() {
  return <RecentRecordingsPage />;
}
