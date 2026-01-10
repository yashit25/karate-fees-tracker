import React from "react";
import { useParams, Link } from "react-router-dom";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

export default function StudentReceipt({ students = [], fees = [] }) {
  const { studentId, year, monthIndex } = useParams();

  const student = students.find(s => s._id === studentId);
  const fee = fees.find(
    f =>
      f.studentId === studentId &&
      String(f.year) === String(year) &&
      String(f.monthIndex) === String(monthIndex)
  );

  // 🔹 Guard while data is loading
  if (!student) {
    return (
      <div className="p-10 text-center text-slate-500">
        Loading student data...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 flex flex-col items-center">
      
      {/* FORCE PRINT COLORS */}
      <style>
        {`
          @media print {
            body {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            @page {
              margin: 0;
              size: auto;
            }
            .no-print {
              display: none !important;
            }
          }
        `}
      </style>

      <div className="max-w-4xl w-full mx-auto bg-white rounded-xl shadow-lg p-6 space-y-6 print:shadow-none print:p-0">

        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Fee Receipt</h1>
          <Link to="/" className="text-indigo-600 hover:underline text-sm no-print">
            ← Back
          </Link>
        </div>

        {/* Student Info */}
        <div className="grid grid-cols-2 gap-4 border p-4 rounded-lg bg-slate-50 print:bg-slate-100">
          <p><b>Name:</b> {student.name}</p>
          <p><b>Age:</b> {student.age}</p>
          <p><b>Trainer:</b> {student.trainerName}</p>
          <p><b>School:</b> {student.schoolName || '-'}</p> {/* <--- Added School Name */}
          <p><b>Phone:</b> {student.phone}</p>
          <p><b>Standard:</b> {student.standard}</p>
          <p><b>Belt:</b> {student.belt}</p>
        </div>

        {/* Monthly Fee */}
        <div className="border p-4 rounded-lg">
          <h2 className="font-semibold mb-2">
            {MONTHS[monthIndex]} {year}
          </h2>

          {fee ? (
            <div className="space-y-1">
              <p>Total Fee: ₹{fee.totalFee}</p>
              <p>Paid: ₹{fee.paidAmount}</p>
              <p>Remaining: ₹{fee.remainingAmount}</p>
            </div>
          ) : (
            <p className="text-rose-500">No payment record found.</p>
          )}
        </div>

        {/* Year Calendar */}
        <div>
          <h3 className="font-semibold mb-2">Year Overview</h3>
          <div className="grid grid-cols-6 gap-2">
            {MONTHS.map((m, idx) => {
              const rec = fees.find(
                f =>
                  f.studentId === studentId &&
                  String(f.year) === String(year) &&
                  f.monthIndex === idx
              );

              let color = "bg-rose-100";
              if (rec?.remainingAmount === 0) color = "bg-emerald-200";
              else if (rec?.paidAmount > 0) color = "bg-amber-200";

              return (
                <div
                  key={m}
                  className={`p-2 text-center text-xs rounded ${color} print:border print:border-slate-300`}
                >
                  {m.substring(0, 3)}
                </div>
              );
            })}
          </div>
        </div>

        <button
          onClick={() => window.print()}
          className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 no-print"
        >
          Download / Print Receipt
        </button>
      </div>
    </div>
  );
}