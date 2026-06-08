import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule, HttpClient, HttpHeaders } from '@angular/common/http';

export interface Jewel {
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
  selector: 'app-jewel',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './jewel.html',
  styleUrls: ['./jewel.css'],
})
export class JewelComponent {
  screenshots: Screenshot[] = [];
  backendUrl = 'http://localhost:5000';
  showModal = false;
  isImageModalOpen: boolean = false;
  modalImageUrl: string = '';
  isTryingOn: boolean = false;            // ✅ spinner state
  tryingOnJewelId: number | null = null;  // ✅ tracks which jewel

  jewels: Jewel[] = [
    { id: 1, name: 'Jewel 1', imageSrc: 'assets/jewel/jewel1.png', description: 'Elegant pearl necklace with silver clasp.' },
    { id: 2, name: 'Jewel 2', imageSrc: 'assets/jewel/jewel2.png', description: 'Classic gold ring with diamond centerpiece.' },
    { id: 3, name: 'Jewel 3', imageSrc: 'assets/jewel/jewel3.png', description: 'Delicate sapphire earrings perfect for formal wear.' },
    { id: 4, name: 'Jewel 4', imageSrc: 'assets/jewel/jewel4.png', description: 'Bold statement necklace with colorful gemstones.' },
    { id: 5, name: 'Jewel 5', imageSrc: 'assets/jewel/jewel5.png', description: 'Vintage-inspired silver bracelet with intricate designs.' },
    { id: 6, name: 'Jewel 6', imageSrc: 'assets/jewel/jewel6.png', description: 'Elegant diamond stud earrings for everyday sparkle.' },
    { id: 7, name: 'Jewel 7', imageSrc: 'assets/jewel/jewel7.png', description: 'Charming ruby pendant necklace with delicate chain.' },
    { id: 8, name: 'Jewel 8', imageSrc: 'assets/jewel/jewel8.png', description: 'Modern cuff bracelet with sleek metallic finish.' },
    { id: 9, name: 'Jewel 9', imageSrc: 'assets/jewel/jewel9.png', description: 'Bohemian-inspired layered necklace set.' },
    { id: 10, name: 'Jewel 10', imageSrc: 'assets/jewel/jewel10.png', description: 'Classic pearl studs for a timeless look.' },
    { id: 11, name: 'Jewel 11', imageSrc: 'assets/jewel/jewel11.png', description: 'Elegant pearl necklace with a classic silver clasp for timeless beauty.' },
    { id: 12, name: 'Jewel 12', imageSrc: 'assets/jewel/jewel12.png', description: 'Stunning gold ring adorned with a sparkling diamond centerpiece.' },
    { id: 13, name: 'Jewel 13', imageSrc: 'assets/jewel/jewel13.png', description: 'Delicate sapphire earrings, perfect for adding a touch of sophistication.' },
    { id: 14, name: 'Jewel 14', imageSrc: 'assets/jewel/jewel14.png', description: 'Bold statement necklace featuring colorful gemstones for a vibrant look.' },
    { id: 15, name: 'Jewel 15', imageSrc: 'assets/jewel/jewel15.png', description: 'Vintage-inspired silver bracelet with intricate filigree designs.' },
    { id: 16, name: 'Jewel 16', imageSrc: 'assets/jewel/jewel16.png', description: 'Sparkling diamond stud earrings suitable for everyday elegance.' },
    { id: 17, name: 'Jewel 17', imageSrc: 'assets/jewel/jewel17.png', description: 'Charming ruby pendant necklace with a finely crafted chain.' },
    { id: 18, name: 'Jewel 18', imageSrc: 'assets/jewel/jewel18.png', description: 'Sleek modern cuff bracelet with a polished metallic finish.' },
    { id: 19, name: 'Jewel 19', imageSrc: 'assets/jewel/jewel19.png', description: 'Bohemian layered necklace set with mixed textures and charms.' },
    { id: 20, name: 'Jewel 20', imageSrc: 'assets/jewel/jewel20.png', description: 'Classic pearl stud earrings that offer timeless grace.' },
    { id: 21, name: 'Jewel 21', imageSrc: 'assets/jewel/jewel21.png', description: 'Luxurious emerald drop earrings designed for special occasions.' },
    { id: 22, name: 'Jewel 22', imageSrc: 'assets/jewel/jewel22.png', description: 'Rose gold bracelet with heart-shaped pendants for a romantic touch.' },
    { id: 23, name: 'Jewel 23', imageSrc: 'assets/jewel/jewel23.png', description: 'Artistic chandelier earrings adorned with crystals and pearls.' },
    { id: 24, name: 'Jewel 24', imageSrc: 'assets/jewel/jewel24.png', description: 'Minimalist silver band ring, perfect for stacking and everyday wear.' },
    { id: 25, name: 'Jewel 25', imageSrc: 'assets/jewel/jewel25.png', description: 'Exquisite sapphire and diamond tennis bracelet with a delicate design.' },
  ];

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  tryOnJewel(jewel: Jewel): void {
    this.isTryingOn = true;
    this.tryingOnJewelId = jewel.id;

    this.http.post(
      'http://localhost:5000/api/tryon',
      { category: 'jewels', imagePath: jewel.imageSrc },
      { headers: this.getAuthHeaders() }
    ).subscribe({
      next: () => {
        this.isTryingOn = false;
        this.tryingOnJewelId = null;
        setTimeout(() => {
          alert(`Try on started for: ${jewel.name}. Please check your webcam window.`);
        }, 100);
      },
      error: (err) => {
        this.isTryingOn = false;
        this.tryingOnJewelId = null;
        alert(`Failed to start try on: ${err.error?.error || err.message || 'Unknown error'}`);
      }
    });
  }

  loadJewelScreenshots(): void {
    this.http.get<string[]>(
      `${this.backendUrl}/api/screenshots/jewels`,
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
      error: (err) => console.error('Failed to load jewel screenshots', err)
    });
  }

  openScreenshotModal(): void {
    this.loadJewelScreenshots();
    this.showModal = true;
  }

  closeScreenshotModal(): void {
    this.showModal = false;
  }

  deleteScreenshot(index: number): void {
    const { fileName } = this.screenshots[index];
    this.http.delete(
      `${this.backendUrl}/api/screenshots/jewels/${fileName}`,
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