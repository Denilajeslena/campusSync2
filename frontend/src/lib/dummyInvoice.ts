export interface DummyInvoice {
  invoiceId: string;
  studentName: string;
  studentId: string;
  eventId: string;
  eventTitle: string;
  clubName: string;
  issuedAt: string;
  status: "Confirmed";
}

export function generateDummyInvoice(
  studentName: string,
  studentId: string,
  eventId: string,
  eventTitle: string,
  clubName: string = "Music Club"
): DummyInvoice {
  const date = new Date();
  const issuedAt = date.toISOString();
  const invoiceId = `INV-MUSIC-${date.getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, "0")}`;
  return {
    invoiceId,
    studentName,
    studentId,
    eventId,
    eventTitle,
    clubName,
    issuedAt,
    status: "Confirmed"
  };
}
