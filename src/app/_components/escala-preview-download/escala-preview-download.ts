import { Component, Input, ViewEncapsulation } from '@angular/core';
import { EscalaCampo } from '../../interfaces/escala-campo';
import { CommonModule } from '@angular/common';

export type ModoExibicaoEscala = 'tabela' | 'cards';

const MESES_PT = [
  'JANEIRO',
  'FEVEREIRO',
  'MARÇO',
  'ABRIL',
  'MAIO',
  'JUNHO',
  'JULHO',
  'AGOSTO',
  'SETEMBRO',
  'OUTUBRO',
  'NOVEMBRO',
  'DEZEMBRO',
];

const EXPORT_PX = 1080;
/** Renderização em alta densidade; o PNG final é redimensionado para 1080×1080. */
const EXPORT_SCALE = 3;

@Component({
  selector: 'app-escala-preview-download',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './escala-preview-download.html',
  styleUrls: ['./escala-preview-download.css'],
  encapsulation: ViewEncapsulation.None,
})
export class EscalaPreviewDownloadComponent {
  @Input() dias: any[] = [];
  @Input() mesAno: string = '';
  @Input() titulo: string = 'Escala de Louvor';
  @Input() campos: EscalaCampo[] = [];
  @Input() marca: string = 'IBAA';

  modoExibicao: ModoExibicaoEscala = 'tabela';

  tituloExportacao(): string {
    return this.titulo.toUpperCase();
  }

  periodoExportacao(): string {
    if (!this.mesAno) {
      return '';
    }
    const [ano, mes] = this.mesAno.split('-').map(Number);
    if (!mes || !ano) {
      return '';
    }
    return `${MESES_PT[mes - 1] ?? ''} • ${ano}`;
  }

  tituloMesAnoTabela(): string {
    if (!this.mesAno) {
      return this.titulo;
    }
    const [ano, mes] = this.mesAno.split('-');
    return `${this.titulo} - ${mes}/${ano}`;
  }

  numeroDoDia(dia: string): string {
    if (!dia) {
      return '—';
    }
    const parte = dia.split('/')[0]?.trim();
    if (parte) {
      return parte.padStart(2, '0');
    }
    const match = dia.match(/\d{1,2}/);
    return match ? match[0].padStart(2, '0') : dia;
  }

  valorCampo(dia: Record<string, unknown>, campo: EscalaCampo): string {
    const raw = dia[campo.label];
    if (campo.listaMultipla) {
      const lista = Array.isArray(raw) ? (raw as string[]).filter(Boolean) : [];
      return this.formatarNomesLista(lista);
    }
    return typeof raw === 'string' && raw.trim() ? raw.trim() : '—';
  }

  iconeCampo(campo: EscalaCampo): string {
    return campo.icone ?? '•';
  }

  private formatarNomesLista(nomes: string[]): string {
    if (nomes.length === 0) {
      return '—';
    }
    const completo = nomes.join(', ');
    if (completo.length <= 32) {
      return completo;
    }
    return nomes.map((n) => this.abreviarNome(n)).join(', ');
  }

  private abreviarNome(nome: string): string {
    const t = nome.trim();
    if (t.length <= 9) {
      return t;
    }
    const partes = t.split(/\s+/);
    if (partes.length === 1) {
      return t.length > 10 ? `${t.slice(0, 8)}.` : t;
    }
    const primeiro = partes[0];
    const ultimo = partes[partes.length - 1];
    const ultimoCurto = ultimo.length > 4 ? `${ultimo.slice(0, 4)}.` : ultimo;
    const candidato = `${primeiro} ${ultimoCurto}`;
    if (candidato.length <= 12) {
      return candidato;
    }
    return `${primeiro.slice(0, 3)}. ${ultimoCurto}`;
  }

  async baixarImagem(): Promise<void> {
    const html2canvas = (await import('html2canvas')).default;
    const exportRoot =
      this.modoExibicao === 'cards'
        ? this.montarExportCardsOffscreen()
        : this.montarExportTabelaOffscreen();

    document.body.appendChild(exportRoot);
    await new Promise((r) => setTimeout(r, 150));

    try {
      const snapshot = await html2canvas(exportRoot, {
        width: EXPORT_PX,
        height: EXPORT_PX,
        scale: EXPORT_SCALE,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });

      const finalCanvas = document.createElement('canvas');
      finalCanvas.width = EXPORT_PX;
      finalCanvas.height = EXPORT_PX;
      const ctx = finalCanvas.getContext('2d');
      if (!ctx) {
        throw new Error('Canvas 2D indisponível');
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(snapshot, 0, 0, EXPORT_PX, EXPORT_PX);

      const dataUrl = finalCanvas.toDataURL('image/png');
      const sufixo = this.modoExibicao === 'cards' ? 'whatsapp-1080' : 'tabela';
      const fileName = this.titulo
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, '-');
      const a = document.createElement('a');
      a.download = `${fileName}-${this.mesAno || 'sem-mes'}-${sufixo}.png`;
      a.href = dataUrl;
      a.click();
    } catch (err) {
      console.error('Erro ao gerar imagem:', err);
    } finally {
      document.body.removeChild(exportRoot);
    }
  }

  private montarExportTabelaOffscreen(): HTMLElement {
    const visible = document.getElementById('preview-escala-visible');
    const off = document.createElement('div');
    off.className = 'export-square-offscreen export-square-tabela';
    off.style.width = `${EXPORT_PX}px`;
    off.style.height = `${EXPORT_PX}px`;

    const inner = document.createElement('div');
    inner.className = 'export-inner-tabela';
    if (visible) {
      inner.innerHTML = visible.innerHTML;
    }
    off.appendChild(inner);
    return off;
  }

  private montarExportCardsOffscreen(): HTMLElement {
    const root = document.createElement('div');
    root.className = 'export-cards-1080';
    root.style.setProperty('--card-count', String(Math.max(this.dias.length, 1)));

    const header = document.createElement('header');
    header.className = 'export-cards-header';
    header.innerHTML = `
      <div class="export-cards-header-row">
        <h1 class="export-cards-title">${this.escapeHtml(this.tituloExportacao())}</h1>
        <span class="export-cards-brand">${this.escapeHtml(this.marca)}</span>
      </div>
      <p class="export-cards-period">${this.escapeHtml(this.periodoExportacao())}</p>
    `;
    root.appendChild(header);

    const list = document.createElement('div');
    list.className = 'export-cards-list';
    const count = Math.max(this.dias.length, 1);
    list.style.setProperty('--card-count', String(count));

    for (const dia of this.dias) {
      const card = document.createElement('article');
      card.className = 'export-day-card';

      const dateCol = document.createElement('div');
      dateCol.className = 'export-day-date';
      dateCol.innerHTML = `
        <span class="export-day-num">${this.escapeHtml(this.numeroDoDia(dia.dia))}</span>
        <span class="export-day-week">DOM</span>
      `;

      const body = document.createElement('div');
      body.className = 'export-day-body';
      for (const campo of this.campos) {
        const line = document.createElement('p');
        line.className = 'export-day-line';
        const icone = this.iconeCampo(campo);
        const valor = this.valorCampo(dia, campo);
        line.textContent = `${icone} ${campo.label}: ${valor}`;
        body.appendChild(line);
      }

      card.appendChild(dateCol);
      card.appendChild(body);
      list.appendChild(card);
    }

    root.appendChild(list);
    return root;
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}