import 'zone.js';  // This enables Angular's change detection to work properly
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app';  // import matches the exported class
import { provideRouter } from '@angular/router';
import { routes } from './app/app.routes';
import { provideHttpClient } from '@angular/common/http'; // <-- ADD THIS LINE

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    provideHttpClient() // <-- ADD THIS LINE
  ]
});
