import { Component, inject } from '@angular/core';
import { ClinicStore } from '../Shared/clinic-store';
import { Language } from '../Shared/language';

@Component({
  selector: 'app-profession-list',
  templateUrl: './profession-list.html',
  styleUrl: './profession-list.css',
})
export class ProfessionList {
  protected readonly store = inject(ClinicStore);
  protected readonly text = inject(Language).text;
  protected readonly digits = inject(Language).digits;
}
