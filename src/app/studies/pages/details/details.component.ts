import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EstudiesMapperServices } from '../../services/studies-mapper.service';
import { StorageService } from '../../services/storage.service';
import { IntStudyDetailDto, IntTrialRow } from '../../model/studios.model';
import { EstudiesStoreServices } from '../../services/studies-store.service';
import { filter } from 'rxjs';

@Component({
  selector: 'app-study-detail',
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    MatCardModule, MatDividerModule, MatListModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule
  ],
  templateUrl: './details.component.html',
  styleUrl: './details.component.scss'
})
export class DetailsComponent {
  private router = inject(Router);
  private store = inject(EstudiesStoreServices);

  loading = signal(true);
  study = signal<IntStudyDetailDto | null>(null);

  briefSummary = computed(() =>
    this.study()?.briefSummary ?? ''
  );
  detailedDescription = computed(() =>
    this.study()?.detailedDescription ?? ''
  );

  ngOnInit() {
    this.getData();
  }

  getData() {
    this.store.current$.pipe(filter((study: any) => study !== null)).subscribe((data: IntStudyDetailDto) => {
      this.study.set(data);
      this.loading.set(false);
    })
  }

  back() {
    this.router.navigateByUrl('/');
  }
}

