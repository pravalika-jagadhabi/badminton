import React from 'react';
export default function PriceBreakdown({info}){
  if(!info) return <div className="p-4 bg-gray-100">Select court & time to see price</div>;
  return (
    <div className="p-4 bg-gray-50 border">
      <div className="font-semibold">Total: ₹{info.total}</div>
      <ul className="mt-2">
        {info.breakdown.map((b,i)=>(
          <li key={i} className="text-sm">{b.label}: ₹{b.amount}</li>
        ))}
      </ul>
    </div>
  );
}
