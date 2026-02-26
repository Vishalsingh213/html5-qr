import { Component, OnDestroy } from '@angular/core';
import { Html5Qrcode } from 'html5-qrcode';

@Component({
  selector: 'app-qr-scanner',
  templateUrl: './qr-scanner.component.html',
  styleUrls: ['./qr-scanner.component.css']
})
export class QrScannerComponent implements OnDestroy {

  qrCode: Html5Qrcode | undefined;
  isScanning = false;
  scannedResult: string | null = null;

  startScanner() {
    this.qrCode = new Html5Qrcode("reader");

    this.qrCode.start(
      {facingMode: "environment"}, //back camera
      {
        fps: 10,
        qrbox: 250
      },
      (decodeText) => {
        console.log("QR code",decodeText);
        this.scannedResult = decodeText;

        //Auto stop after successful scan
        this.stopScanner();
      },
      (errorMessage) => {
        console.warn(`QR code no match: ${errorMessage}`);
      }
    ).then(() => {
      console.error("Start camera error");;
    });
  }

  stopScanner(){
    if(this.qrCode){
      this.qrCode.stop().then(() =>{
        this.isScanning = false;
      }).catch(err => {
        console.error("Stop camera error", err);
      });
    }
  }
  ngOnDestroy(): void {
    if (this.qrCode) {
      this.qrCode.stop().catch(() => {});
    }
  }

}
