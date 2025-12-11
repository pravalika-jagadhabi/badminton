import React from "react";
import axios from "axios";
import PriceBreakdown from "../components/PriceBreakdown";

export default function BookingPage() {
  const [date, setDate] = React.useState(new Date().toISOString().slice(0, 10));

  // ALWAYS initialize as empty arrays—not null
  const [courts, setCourts] = React.useState([]);
  const [equipment, setEquipment] = React.useState([]);
  const [coaches, setCoaches] = React.useState([]);

  const [selectedCourt, setSelectedCourt] = React.useState("");
  const [from, setFrom] = React.useState("18:00");
  const [to, setTo] = React.useState("19:00");

  const [eqSelection, setEqSelection] = React.useState([]);
  const [coachId, setCoachId] = React.useState("");

  const [priceInfo, setPriceInfo] = React.useState(null);

  React.useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [c, e, co] = await Promise.all([
        axios.get("/api/admin/courts"),
        axios.get("/api/admin/equipment"),
        axios.get("/api/admin/coaches"),
      ]);

      // VALIDATE that all are arrays
      setCourts(Array.isArray(c.data) ? c.data : []);
      setEquipment(Array.isArray(e.data) ? e.data : []);
      setCoaches(Array.isArray(co.data) ? co.data : []);

      console.log("Courts Loaded:", c.data);
      console.log("Equipment Loaded:", e.data);
      console.log("Coaches Loaded:", co.data);
    } catch (err) {
      console.error("Error loading resources:", err);
      setCourts([]);
      setEquipment([]);
      setCoaches([]);
    }
  }

  // -----------------------------
  // LIVE PRICE CALCULATION
  // -----------------------------
  React.useEffect(() => {
    async function calc() {
      if (!selectedCourt) {
        setPriceInfo(null);
        return;
      }

      const court = courts.find((x) => x._id === selectedCourt);
      if (!court) return;

      const equipmentList = equipment
        .filter((e) => eqSelection.some((s) => s.equipmentId === e._id))
        .map((e) => {
          const sel = eqSelection.find((s) => s.equipmentId === e._id);
          return { equipment: e, qty: sel?.qty || 1 };
        });

      try {
        const res = await axios.post("/api/bookings/preview", {
          courtId: selectedCourt,
          date,
          from,
          to,
          equipmentSelections: equipmentList,
          coachId: coachId || null,
        });

        setPriceInfo(res.data);
      } catch (e) {
        console.error("Price preview error:", e);
        setPriceInfo(null);
      }
    }

    calc();
  }, [selectedCourt, from, to, eqSelection, coachId, date, equipment, courts]);

  // -----------------------------
  // EQUIPMENT TOGGLE
  // -----------------------------
  const toggleEq = (id) => {
    const exists = eqSelection.find((s) => s.equipmentId === id);
    if (exists) {
      setEqSelection(eqSelection.filter((s) => s.equipmentId !== id));
    } else {
      setEqSelection([...eqSelection, { equipmentId: id, qty: 1 }]);
    }
  };

  // -----------------------------
  // SUBMIT BOOKING
  // -----------------------------
  const submit = async () => {
    if (!selectedCourt) return alert("Select a court");

    const eqs = eqSelection.map((s) => ({
      equipmentId: s.equipmentId,
      qty: s.qty,
    }));

    try {
      const payload = {
        userName: "Guest",
        date,
        from,
        to,
        courtId: selectedCourt,
        equipmentSelections: eqs,
        coachId: coachId || null,
      };

      const res = await axios.post("/api/bookings", payload);
      alert("Booking confirmed: " + res.data._id);
    } catch (err) {
      console.error(err);
      alert("Error: " + (err.response?.data?.error || err.message));
    }
  };

  // -----------------------------
  // SAFE RENDERING STARTS HERE
  // -----------------------------
  return (
    <div className="max-w-4xl mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-lg font-semibold mb-4">Create Booking</h2>

      {/* Date + Times + Court */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border p-2 w-full"
          />
        </div>

        <div>
          <label className="block">Time From</label>
          <input
            type="time"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="border p-2 w-full"
          />
        </div>

        <div>
          <label className="block">Time To</label>
          <input
            type="time"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="border p-2 w-full"
          />
        </div>

        <div>
          <label className="block">Court</label>
          <select
            className="border p-2 w-full"
            value={selectedCourt}
            onChange={(e) => setSelectedCourt(e.target.value)}
          >
            <option value="">Select court</option>

            {Array.isArray(courts) &&
              courts.length > 0 &&
              courts.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.type}) – ₹{c.hourlyRate}/hr
                </option>
              ))}
          </select>
        </div>
      </div>

      {/* Equipment */}
      <div className="mt-4">
        <h3 className="font-semibold">Equipment (optional)</h3>

        <div className="flex gap-4 mt-2 flex-wrap">
          {Array.isArray(equipment) &&
            equipment.map((eq) => {
              const selected = eqSelection.find((s) => s.equipmentId === eq._id);

              return (
                <div key={eq._id} className="border p-2 rounded w-48">
                  <div>
                    {eq.name} (₹{eq.pricePerItem}/hr)
                  </div>
                  <div>Available: {eq.quantity}</div>

                  <div className="mt-2">
                    <label>
                      <input
                        type="checkbox"
                        checked={!!selected}
                        onChange={() => toggleEq(eq._id)}
                      />{" "}
                      select
                    </label>

                    {selected && (
                      <input
                        type="number"
                        min="1"
                        value={selected.qty}
                        onChange={(e) =>
                          setEqSelection(
                            eqSelection.map((s) =>
                              s.equipmentId === eq._id
                                ? { ...s, qty: Number(e.target.value) }
                                : s
                            )
                          )
                        }
                        className="w-20 ml-2 border p-1"
                      />
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Coach */}
      <div className="mt-4">
        <h3 className="font-semibold">Coach (optional)</h3>
        <select
          className="border p-2"
          value={coachId}
          onChange={(e) => setCoachId(e.target.value)}
        >
          <option value="">No coach</option>

          {Array.isArray(coaches) &&
            coaches.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} – ₹{c.hourlyRate}/hr
              </option>
            ))}
        </select>
      </div>

      {/* Price */}
      <div className="mt-4">
        <h3 className="font-semibold">Price</h3>
        <PriceBreakdown info={priceInfo} />
      </div>

      {/* Submit */}
      <div className="mt-4">
        <button
          onClick={submit}
          className="px-4 py-2 bg-blue-600 text-white rounded"
        >
          Book Now
        </button>
      </div>
    </div>
  );
}
