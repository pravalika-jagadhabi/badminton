import React from 'react';
import axios from 'axios';
export default function HistoryPage(){
  const [bookings,setBookings] = React.useState([]);
  React.useEffect(()=>{ axios.get('/api/bookings').then(r=>setBookings(r.data)); },[]);
  return (
    <div className="max-w-4xl mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-lg font-semibold mb-4">Booking History</h2>
      <table className="w-full">
        <thead><tr><th>User</th><th>Date</th><th>Time</th><th>Court</th><th>Total</th></tr></thead>
        <tbody>
          {bookings.map(b=>(
            <tr key={b._id}>
              <td>{b.userName}</td>
              <td>{b.date}</td>
              <td>{b.from} - {b.to}</td>
              <td>{b.court?.name}</td>
              <td>₹{b.totalAmount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
