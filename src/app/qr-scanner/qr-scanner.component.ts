import { Component } from '@angular/core';
import { Html5Qrcode } from 'html5-qrcode';

@Component({
  selector: 'app-qr-scanner',
  templateUrl: './qr-scanner.component.html',
  styleUrls: ['./qr-scanner.component.css']
})
export class QrScannerComponent {
  alphaCode = '';
  numericalCode = '';

  private readonly alphaPattern = /^[A-Z0-9]{6}$/;
  private readonly numericalPattern = /^LGC-\d{4}-\d{4}-\d{4}$/;

  get isAlphaValid(): boolean {
    return this.alphaPattern.test(this.alphaCode.trim());
  }

  get isNumericalValid(): boolean {
    return this.numericalPattern.test(this.numericalCode.trim());
  }

  get isFormValid(): boolean {
    return this.isAlphaValid && this.isNumericalValid;
  }
  
  qrCode: Html5Qrcode | undefined;
  isScanning = false;
  scannedResult: string | null = null;

  startScanner() {
    if (this.isScanning) {
      return;
    }

    const scannerHostId = document.getElementById('cameraPreview') ? 'cameraPreview' : 'reader';
    this.qrCode = new Html5Qrcode(scannerHostId);

    this.qrCode
      .start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: 250
        },
        (decodeText) => {
          const cleanedText = decodeText.replace(/\s+/g, '').toUpperCase();
          this.scannedResult = cleanedText;

          let foundMatch = false;
          const applyScannedValue = (value: string) => {
            if (this.alphaPattern.test(value)) {
              this.alphaCode = value;
              foundMatch = true;
              return;
            }

            if (this.numericalPattern.test(value)) {
              this.numericalCode = value;
              foundMatch = true;
            }
          };

          if (cleanedText.includes(',')) {
            cleanedText
              .split(',')
              .map((part) => part.trim())
              .filter((part) => part.length > 0)
              .forEach((part) => applyScannedValue(part));
          } else {
            applyScannedValue(cleanedText);
          }

          if (foundMatch) {
            this.stopScanner();
          }
        },
        (errorMessage) => {
          console.warn(`QR code no match: ${errorMessage}`);
        }
      )
      .then(() => {
        this.isScanning = true;
      })
      .catch((err) => {
        console.error('Start camera error', err);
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
