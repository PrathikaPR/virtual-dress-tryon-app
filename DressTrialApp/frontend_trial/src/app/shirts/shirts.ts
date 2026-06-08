import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule, HttpClient, HttpHeaders } from '@angular/common/http';

export interface Shirt {
  id: number;
  name: string;
  imageSrc: string;
  description: string;
  showTryOn?: boolean;
}

export interface Screenshot {
  blob: string;
  fileName: string;
}

@Component({
  selector: 'app-shirt',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './shirts.html',
  styleUrls: ['./shirts.css'],
})
export class ShirtsComponent {
  screenshots: Screenshot[] = [];
  isImageModalOpen: boolean = false;
  modalImageUrl: string = '';
  backendUrl = 'http://localhost:5000';
  showModal = false;
  isTryingOn: boolean = false;            // ✅ spinner state
  tryingOnShirtId: number | null = null;  // ✅ tracks which shirt

  shirts: Shirt[] = [
    { id: 1, name: 'Shirt 1', imageSrc: 'assets/shirts/shirt1.png', description: 'Classic white cotton shirt, perfect for formal occasions.' },
    { id: 2, name: 'Shirt 2', imageSrc: 'assets/shirts/shirt2.png', description: 'Light blue shirt with subtle stripes for a professional look.' },
    { id: 3, name: 'Shirt 3', imageSrc: 'assets/shirts/shirt3.png', description: 'Casual denim shirt with button-down collar.' },
    { id: 4, name: 'Shirt 4', imageSrc: 'assets/shirts/shirt4.png', description: 'Plaid flannel shirt suitable for cold weather.' },
    { id: 5, name: 'Shirt 5', imageSrc: 'assets/shirts/shirt5.png', description: 'Slim fit formal shirt with French cuffs.' },
    { id: 6, name: 'Shirt 6', imageSrc: 'assets/shirts/shirt6.png', description: 'Lightweight linen shirt for summer days.' },
    { id: 7, name: 'Shirt 7', imageSrc: 'assets/shirts/shirt7.png', description: 'Bold colored shirt with short sleeves for casual outings.' },
    { id: 8, name: 'Shirt 8', imageSrc: 'assets/shirts/shirt8.png', description: 'Soft chambray shirt with natural tones.' },
    { id: 9, name: 'Shirt 9', imageSrc: 'assets/shirts/shirt9.png', description: 'Striped dress shirt with elegant design.' },
    { id: 10, name: 'Shirt 10', imageSrc: 'assets/shirts/shirt10.png', description: 'Casual cotton shirt with patch pockets.' },
    { id: 11, name: 'Shirt 11', imageSrc: 'assets/shirts/shirt11.png', description: 'Classic white cotton shirt, perfect for formal occasions and business meetings.' },
    { id: 12, name: 'Shirt 12', imageSrc: 'assets/shirts/shirt12.png', description: 'Lightweight linen shirt designed for comfort and breathability during summer.' },
    { id: 13, name: 'Shirt 13', imageSrc: 'assets/shirts/shirt13.png', description: 'Casual chambray shirt with natural tones ideal for relaxed weekends.' },
    { id: 14, name: 'Shirt 14', imageSrc: 'assets/shirts/shirt14.png', description: 'Bold colored short-sleeve shirt adding a vibrant touch to any casual outfit.' },
    { id: 15, name: 'Shirt 15', imageSrc: 'assets/shirts/shirt15.png', description: 'Elegant striped dress shirt with a tailored fit for a sharp look.' },
  ];

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  tryOnShirt(shirt: Shirt): void {
    this.isTryingOn = true;
    this.tryingOnShirtId = shirt.id;

    this.http.post(
      'http://localhost:5000/api/tryon',
      { category: 'shirts', imagePath: shirt.imageSrc },
      { headers: this.getAuthHeaders() }
    ).subscribe({
      next: () => {
        this.isTryingOn = false;
        this.tryingOnShirtId = null;
        setTimeout(() => {
          alert(`Try on started for: ${shirt.name}. Please check your webcam window.`);
        }, 100);
      },
      error: (err) => {
        this.isTryingOn = false;
        this.tryingOnShirtId = null;
        alert(`Failed to start try on: ${err.error?.error || err.message || 'Unknown error'}`);
      }
    });
  }

  loadShirtsScreenshots(): void {
    this.http.get<string[]>(
      `${this.backendUrl}/api/screenshots/shirts`,
      { headers: this.getAuthHeaders() }
    ).subscribe({
      next: (files) => {
        this.screenshots = [];
        files.forEach(f => {
          const imageUrl = this.backendUrl + f;
          const fileName = f.split('/').pop()!;
          this.http.get(imageUrl, {
            headers: this.getAuthHeaders(),
            responseType: 'blob'
          }).subscribe(blob => {
            this.screenshots.push({ blob: URL.createObjectURL(blob), fileName });
          });
        });
      },
      error: (err) => console.error('Failed to load shirts screenshots', err)
    });
  }

  openScreenshotModal(): void {
    this.loadShirtsScreenshots();
    this.showModal = true;
  }

  closeScreenshotModal(): void {
    this.showModal = false;
  }

  deleteScreenshot(index: number): void {
    const { fileName } = this.screenshots[index];
    this.http.delete(
      `${this.backendUrl}/api/screenshots/shirts/${fileName}`,
      { headers: this.getAuthHeaders() }
    ).subscribe({
      next: () => {
        URL.revokeObjectURL(this.screenshots[index].blob);
        this.screenshots.splice(index, 1);
      },
      error: (err) => alert('Failed to delete screenshot: ' + err.message)
    });
  }

  toggleImageModal(imgUrl: string): void {
    if (this.isImageModalOpen && this.modalImageUrl === imgUrl) {
      this.isImageModalOpen = false;
      this.modalImageUrl = '';
    } else {
      this.modalImageUrl = imgUrl;
      this.isImageModalOpen = true;
    }
  }

  closeImageModal(): void {
    this.isImageModalOpen = false;
    this.modalImageUrl = '';
  }
}