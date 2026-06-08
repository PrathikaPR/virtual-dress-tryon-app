import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule, HttpClient, HttpHeaders } from '@angular/common/http';

export interface Gown {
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
  selector: 'app-gown',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './gown.html',
  styleUrls: ['./gown.css'],
})
export class GownComponent {
  screenshots: Screenshot[] = [];
  backendUrl = 'http://localhost:5000';
  showModal = false;
  selectedImageUrl: string | null = null;
  isImageModalOpen: boolean = false;
  modalImageUrl: string = '';
  isTryingOn: boolean = false;       
  tryingOnGownId: number | null = null;

  gowns: Gown[] = [
    { id: 1, name: 'Gown 1', imageSrc: 'assets/gown/gown1.png', description: 'Elegant green sunny gown, perfect for outdoor events.' },
    { id: 2, name: 'Gown 2', imageSrc: 'assets/gown/gown2.png', description: 'Classic red evening gown with intricate embroidery.' },
    { id: 3, name: 'Gown 3', imageSrc: 'assets/gown/gown3.png', description: 'Soft white gown with flowing fabric, ideal for weddings.' },
    { id: 4, name: 'Gown 4', imageSrc: 'assets/gown/gown4.png', description: 'Elegant emerald green gown with flowing chiffon fabric.' },
    { id: 5, name: 'Gown 5', imageSrc: 'assets/gown/gown5.png', description: 'Soft white lace gown perfect for team meet and formal events.' },
    { id: 6, name: 'Gown 6', imageSrc: 'assets/gown/gown6.png', description: 'Royal blue velvet gown with long sleeves and a fitted silhouette.' },
    { id: 7, name: 'Gown 7', imageSrc: 'assets/gown/gown7.png', description: 'Sleek black mermaid gown with tasteful side cutouts.' },
    { id: 8, name: 'Gown 8', imageSrc: 'assets/gown/gown8.png', description: 'Romantic blush pink tulle gown adorned with floral appliqués.' },
    { id: 9, name: 'Gown 9', imageSrc: 'assets/gown/gown9.png', description: 'Sophisticated navy A-line gown detailed with delicate beadwork.' },
    { id: 10, name: 'Gown 10', imageSrc: 'assets/gown/gown10.png', description: 'Vintage-inspired champagne gown with intricate embroidery.' },
    { id: 11, name: 'Gown 11', imageSrc: 'assets/gown/gown11.png', description: 'Modern silver metallic gown showcasing an asymmetrical design.' },
    { id: 12, name: 'Gown 12', imageSrc: 'assets/gown/gown12.png', description: 'Light lavender gown with layered chiffon and subtle shimmer.' },
    { id: 13, name: 'Gown 13', imageSrc: 'assets/gown/gown13.png', description: 'Satin charmeuse gown with silkiness perfect for formal autumn affairs.' },
    { id: 14, name: 'Gown 14', imageSrc: 'assets/gown/gown14.png', description: 'Featherlight tulle gown with soft layers, ideal for romantic spring events.' },
    { id: 15, name: 'Gown 15', imageSrc: 'assets/gown/gown15.png', description: 'Cozy cashmere blend gown designed for chilly fall occasions.' },
    { id: 16, name: 'Gown 16', imageSrc: 'assets/gown/gown16.png', description: 'Plush silk gown offering a smooth touch, great for elegant summer parties.' },
    { id: 17, name: 'Gown 17', imageSrc: 'assets/gown/gown17.png', description: 'Casual denim frock featuring button-down front and waist tie.' },
    { id: 18, name: 'Gown 18', imageSrc: 'assets/gown/gown18.png', description: 'Graceful sky blue gown with embroidered floral patterns and sheer overlay.' },
    { id: 19, name: 'Gown 19', imageSrc: 'assets/gown/gown19.png', description: 'Timeless navy silk gown with a subtle shimmer and draped design.' },
    { id: 20, name: 'Gown 20', imageSrc: 'assets/gown/gown20.png', description: 'Romantic lavender tulle gown with sparkling bead accents on the bodice.' },
    { id: 21, name: 'Gown 21', imageSrc: 'assets/gown/gown21.png', description: 'Elegant gold metallic gown with pleated fabric and off-shoulder sleeves.' },
    { id: 22, name: 'Gown 22', imageSrc: 'assets/gown/gown22.png', description: 'Feminine coral pink gown with flowing chiffon and delicate lace details.' }
  ];

  constructor(private http: HttpClient) {}

  // ✅ Auth headers helper
  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

tryOnGown(gown: Gown): void {
  this.isTryingOn = true;
  this.tryingOnGownId = gown.id;

  this.http.post(
    'http://localhost:5000/api/tryon',
    { category: 'gown', imagePath: gown.imageSrc },
    { headers: this.getAuthHeaders() }
  ).subscribe({
    next: () => {
      this.isTryingOn = false;        // ✅ spinner hides
      this.tryingOnGownId = null;
      setTimeout(() => {
        alert(`Try on started for: ${gown.name}. Please check your webcam window.`); // ✅ then alert
      }, 100);
    },
    error: (err) => {
      this.isTryingOn = false;
      this.tryingOnGownId = null;
      alert(`Failed to start try on: ${err.error?.error || err.message || 'Unknown error'}`);
    }
  });
}

  loadGownScreenshots(): void {
    this.http.get<string[]>(
      `${this.backendUrl}/api/screenshots/gowns`,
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
            const objectUrl = URL.createObjectURL(blob);
            this.screenshots.push({ blob: objectUrl, fileName });
          });
        });
      },
      error: (err) => console.error('Failed to load gown screenshots', err)
    });
  }

  openScreenshotModal(): void {
    this.loadGownScreenshots();
    this.showModal = true;
  }

  closeScreenshotModal(): void {
    this.showModal = false;
  }

  deleteScreenshot(index: number): void {
    const { fileName } = this.screenshots[index];
    this.http.delete(
      `${this.backendUrl}/api/screenshots/gowns/${fileName}`,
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