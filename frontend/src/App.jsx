import React from 'react';
import BookingPage from './pages/BookingPage';
import HistoryPage from './pages/HistoryPage';

export default function App(){
  const [route,setRoute] = React.useState(window.location.pathname);
  React.useEffect(()=>{ const onPop=()=>setRoute(window.location.pathname); window.addEventListener('popstate',onPop); return ()=>window.removeEventListener('popstate',onPop); },[]);
  const nav = (p)=>{ history.pushState({},'',p); setRoute(p); };
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="p-4 bg-white shadow flex justify-between">
        <h1 className="text-xl font-bold">Badminton Booking</h1>
        <nav>
          <button onClick={()=>nav('/')} className="mr-2">Book</button>
          <button onClick={()=>nav('/history')}>History</button>
        </nav>
      </header>
      <main className="p-6">
        {route==='/' && <BookingPage />}
        {route==='/history' && <HistoryPage />}
      </main>
    </div>
  );
}
