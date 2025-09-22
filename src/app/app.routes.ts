import { Routes } from '@angular/router';
import { DashBoardComponent } from './studies/pages/dash-board/dash-board.component';
import { DetailsComponent } from './studies/pages/details/details.component';

export const routes: Routes = [
  { path: '', component: DashBoardComponent },
  { path: 'details', component: DetailsComponent },
  { path: '**', redirectTo: '', pathMatch: 'full' }
];
