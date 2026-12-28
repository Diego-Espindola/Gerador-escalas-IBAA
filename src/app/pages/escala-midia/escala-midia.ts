import { Component } from '@angular/core';
import { EscalaCampo } from '../../interfaces/escala-campo';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EscalaFormComponent } from '../../_components/escala-form/escala-form';
import { EscalaPreviewDownloadComponent } from '../../_components/escala-preview-download/escala-preview-download';

@Component({
  selector: 'app-escala-midia',
  standalone: true,
  imports: [CommonModule, FormsModule, EscalaFormComponent, EscalaPreviewDownloadComponent],
  templateUrl: './escala-midia.html',
  styleUrls: ['./escala-midia.css']
})

export class EscalaMidiaPage {
  mesAno: string = '';
  dias: Array<any> = [];
  campos: EscalaCampo[] = [
    { label: 'Computador', listaMultipla: true, lista: ['Paola', 'Ana Julia'], icone: '🖥️' },
    {
      label: 'Fotos',
      listaMultipla: true,
      lista: ['Lorena', 'Dayane', 'Habbi', 'Kauã', 'Ana Julia'],
      icone: '📸',
    },
    { label: 'Postagem', listaMultipla: true, lista: ['Lorena', 'Raquel'], icone: '📱' },
  ];
}
