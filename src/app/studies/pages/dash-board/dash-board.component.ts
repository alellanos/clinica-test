import { Component, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, filter } from 'rxjs/operators';
import { EstudiesServices } from '../../services/studies.services';


// Angular Material
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { encapsulateStyle } from '@angular/compiler';
import { IntStudyDetailDto, IntTrialRow } from '../../model/studios.model';
import { EstudiesStoreServices } from '../../services/studies-store.service';
import { StorageService } from '../../services/storage.service';
import { Router } from '@angular/router';
import { MatExpansionModule } from '@angular/material/expansion';

@Component({
  selector: 'app-dash-board',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatIconModule,
    MatCardModule, MatChipsModule, MatButtonModule, MatProgressSpinnerModule,
    MatExpansionModule
  ],
  templateUrl: './dash-board.component.html',
  styleUrls: ['./dash-board.component.scss']
})
export class DashBoardComponent {
  private estudiesServices = inject(EstudiesServices);
  private stored = inject(EstudiesStoreServices);
  private storage = inject(StorageService);
  private router = inject(Router);

  rows = signal<IntTrialRow[]>([]);
  studiesFollow = signal<IntTrialRow[]>([]);
  nextToken = signal<string>('');
  loading = signal(false);
  filter = signal('');
  panelOpenState = signal(false);

  notResult = computed(() => !this.loading() && this.filtered().length === 0)
  totalFollows = computed(() => this.studiesFollow().length)
  hasValueForSearch = computed(() => this.filter().length > 0)
  filtered = computed(() => {
    const q = this.filter();
    if (!q) return this.rows();
    return this.rows().filter(r =>
      (r.title + ' ' + r.nctId + ' ' + r.phase + ' ' + r.status + ' ' + r.condition)
        .toLowerCase().includes(q)
    );
  });

  filterCtrl = new FormControl('', { nonNullable: true });

  constructor() {
    this.filterCtrl.valueChanges.pipe(debounceTime(150), distinctUntilChanged())
      .subscribe(v => this.filter.set(v.trim().toLowerCase()));

    this.loadDataFollow();

    effect(() => {
      const value = this.studiesFollow();
      this.storage.set<IntTrialRow[]>('studies-follow', value);
    });
    this.addSubscribe();
  }

  ngOnInit() {
    this.resetSearch();
  }

  loadDataFollow() {
    const followStorage = this.storage.get<IntTrialRow[]>('studies-follow');
    if (followStorage && followStorage?.length > 0) {
      const ids = followStorage.map(std=>std.nctId)
      this.estudiesServices.searchByNctIds(ids).subscribe(data=>{
        this.studiesFollow.set(data.rows);
      })
      
    }
  }

  searchInAPI() {
    this.fetch(this.filterCtrl.value);
  }

  resetSearch() {
    this.filterCtrl.reset();
    this.rows.set([]);
    this.fetch();
  }

  addSubscribe() {
    this.stored.studiesResult$.pipe(
      filter(rst => rst !== null)
    ).subscribe({
      next: (data) => {
        console.log('subscribe=>')
        const { rows, next } = data;

        this.rows.set([...this.rows(), ...rows]);
        next && this.nextToken.set(next);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  private fetch(condition: string = '', pageToken?: string) {
    this.loading.set(true);
    this.estudiesServices.searchByCondition(6, condition, pageToken).subscribe();
  }

  loadMore() {
    this.fetch(undefined, this.nextToken());
  }

  redirecToDetails(row: IntTrialRow) {
    this.stored.setCurrent(row.details);
    this.router.navigate(['/details']);
  }

  addToFolow(row: IntTrialRow) {
    if (!row?.follow) {
      this.studiesFollow.set([...this.studiesFollow(), row])
    } else {
      this.studiesFollow.update(std => std.filter(stdy => stdy.nctId !== row.nctId));
    }

    this.panelOpenState.set(false)
    row.follow = !row.follow;
  }
}
