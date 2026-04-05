import { BrowserRouter, Routes, Route, useParams } from 'react-router-dom';
import MapPage from './MapPage';
import ListingDetailPage from './ListingDetailPage';

function ListingWrapper() {
  const { id } = useParams();

  if (!id) {
    return <div>İlan bulunamadı.</div>;
  }

  return <ListingDetailPage listingId={id} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MapPage />} />
        <Route path="/listings/:id" element={<ListingWrapper />} />
      </Routes>
    </BrowserRouter>
  );
}