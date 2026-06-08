import { Component } from "@angular/core";
import { ElementRef, ViewChild, AfterViewInit } from '@angular/core';

@Component({
  selector: 'app-home',
  standalone:true,
  templateUrl: './home.html',  // points to your home.html file
  styleUrls: ['./home.css']
})
export class Home {
  @ViewChild('imageContainer', { static: false }) imageContainer!: ElementRef<HTMLDivElement>;

scrollLeft(): void {
  if (this.imageContainer?.nativeElement) {
    this.imageContainer.nativeElement.scrollBy({ left: -200, behavior: 'smooth' });
  }
}

scrollRight(): void {
  if (this.imageContainer?.nativeElement) {
    this.imageContainer.nativeElement.scrollBy({ left: 200, behavior: 'smooth' });
  }
}


}
