import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MenubarModule } from 'primeng/menubar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, MenubarModule],
  template: `
    <div class="app-container">
      <p-menubar [model]="menuItems">
        <ng-template pTemplate="start">
          <h2>DataStream Analyzer</h2>
        </ng-template>
      </p-menubar>
      
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    
    .main-content {
      flex: 1;
      padding: 20px;
    }
    
    h2 {
      margin: 0;
      color: #007bff;
    }
  `]
})
export class AppComponent {
  menuItems = [
    {
      label: 'Анализ файла',
      icon: 'pi pi-upload',
      routerLink: ['/upload']
    },
    {
      label: 'История анализов',
      icon: 'pi pi-history',
      routerLink: ['/history']
    }
  ];
}
