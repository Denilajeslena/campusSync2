import React, { useState } from "react";
import { DummyInvoice, generateDummyInvoice } from "../lib/dummyInvoice";
import { QRCodeSVG } from "qrcode.react";

interface InvoiceProps {
  studentName: string;
  studentId: string;
  eventId: string;
  eventTitle: string;
  clubId: string;
}

const Invoice: React.FC<InvoiceProps> = ({ studentName, studentId, eventId, eventTitle, clubId }) => {
  const [showQR, setShowQR] = useState(false);
  const invoice: DummyInvoice = generateDummyInvoice(studentName, studentId, eventId, eventTitle);

  const qrData = JSON.stringify({
    invoiceId: invoice.invoiceId,
    studentId,
    eventId,
    clubId
  });

  return (
    <div className="bg-gray-900 text-white rounded-xl shadow-lg p-8 max-w-md mx-auto mt-8">
      <h2 className="text-2xl font-bold mb-4">Music Club Event Invoice</h2>
      <div className="space-y-2">
        <div><span className="font-semibold">Invoice ID:</span> {invoice.invoiceId}</div>
        <div><span className="font-semibold">Student Name:</span> {invoice.studentName}</div>
        <div><span className="font-semibold">Event Name:</span> {invoice.eventTitle}</div>
        <div><span className="font-semibold">Club Name:</span> {invoice.clubName}</div>
        <div><span className="font-semibold">Status:</span> <span className="text-green-400">{invoice.status}</span></div>
        <div><span className="font-semibold">Issued Date:</span> {new Date(invoice.issuedAt).toLocaleString()}</div>
      </div>
      <button
        className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition"
        onClick={() => setShowQR(true)}
      >
        Generate Entry QR
      </button>
      {showQR && (
        <div className="mt-8 flex flex-col items-center">
          <QRCodeSVG value={qrData} size={180} bgColor="#222" fgColor="#00FFB2" />
          <div className="mt-2 text-xs text-gray-400">Show this QR at entry for attendance</div>
        </div>
      )}
    </div>
  );
};

export default Invoice;
