import React, { useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

interface Html5QrScannerProps {
  onScan: (data: string) => void;
  onError?: (error: any) => void;
}

export const Html5QrScanner: React.FC<Html5QrScannerProps> = ({ onScan, onError }) => {
  const scannerRef = useRef<HTMLDivElement>(null);
  const html5QrcodeScannerRef = useRef<any>(null);

  useEffect(() => {
    if (!scannerRef.current) return;
    if (html5QrcodeScannerRef.current) return;
    const scanner = new Html5QrcodeScanner(
      scannerRef.current.id,
      { fps: 10, qrbox: 250 },
      false
    );
    html5QrcodeScannerRef.current = scanner;
    scanner.render(
      (decodedText: string) => {
        onScan(decodedText);
        scanner.clear();
      },
      (error: any) => {
        if (onError) onError(error);
      }
    );
    return () => {
      scanner.clear().catch(() => {});
      html5QrcodeScannerRef.current = null;
    };
  }, [onScan, onError]);

  return <div id="html5qrscanner" ref={scannerRef} />;
};