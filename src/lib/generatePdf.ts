import jsPDF from 'jspdf';

interface PvPdfOptions {
  date: string;
  heure: string;
  lieu: string;
  presidentSeance?: string;
  secretaireSeance?: string;
  ordreJour: string[];
  pvContent: string;
  presences?: { name: string; status: string }[];
}

export const generatePvPdf = (options: PvPdfOptions) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const maxWidth = pageWidth - margin * 2;
  let y = 20;

  // Title
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('PROCÈS-VERBAL DE RÉUNION', pageWidth / 2, y, { align: 'center' });
  y += 8;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Association AJBA`, pageWidth / 2, y, { align: 'center' });
  y += 12;

  // Separator
  doc.setDrawColor(0, 100, 0);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Info block
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Date :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(options.date, margin + 25, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.text('Heure :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(options.heure, margin + 25, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.text('Lieu :', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(options.lieu, margin + 25, y);
  y += 6;

  if (options.presidentSeance) {
    doc.setFont('helvetica', 'bold');
    doc.text('Président :', margin, y);
    doc.setFont('helvetica', 'normal');
    doc.text(options.presidentSeance, margin + 35, y);
    y += 6;
  }

  if (options.secretaireSeance) {
    doc.setFont('helvetica', 'bold');
    doc.text('Secrétaire :', margin, y);
    doc.setFont('helvetica', 'normal');
    doc.text(options.secretaireSeance, margin + 35, y);
    y += 6;
  }

  y += 6;

  // Ordre du jour
  if (options.ordreJour.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('ORDRE DU JOUR', margin, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    options.ordreJour.forEach((item, idx) => {
      const lines = doc.splitTextToSize(`${idx + 1}. ${item}`, maxWidth);
      if (y + lines.length * 5 > doc.internal.pageSize.getHeight() - 20) {
        doc.addPage();
        y = 20;
      }
      doc.text(lines, margin, y);
      y += lines.length * 5 + 2;
    });
    y += 4;
  }

  // Presences
  if (options.presences && options.presences.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('FEUILLE DE PRÉSENCE', margin, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);

    const presents = options.presences.filter(p => p.status === 'present');
    const absents = options.presences.filter(p => p.status === 'absent');
    const excuses = options.presences.filter(p => p.status === 'excuse');

    if (presents.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.text(`Présents (${presents.length}) :`, margin, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      const presentText = presents.map(p => p.name).join(', ');
      const presentLines = doc.splitTextToSize(presentText, maxWidth);
      if (y + presentLines.length * 4 > doc.internal.pageSize.getHeight() - 20) {
        doc.addPage();
        y = 20;
      }
      doc.text(presentLines, margin, y);
      y += presentLines.length * 4 + 4;
    }

    if (excuses.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.text(`Excusés (${excuses.length}) :`, margin, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      const excuseText = excuses.map(p => p.name).join(', ');
      const excuseLines = doc.splitTextToSize(excuseText, maxWidth);
      doc.text(excuseLines, margin, y);
      y += excuseLines.length * 4 + 4;
    }

    if (absents.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.text(`Absents (${absents.length}) :`, margin, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      const absentText = absents.map(p => p.name).join(', ');
      const absentLines = doc.splitTextToSize(absentText, maxWidth);
      doc.text(absentLines, margin, y);
      y += absentLines.length * 4 + 4;
    }

    y += 4;
  }

  // PV Content
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);

  if (y + 10 > doc.internal.pageSize.getHeight() - 20) {
    doc.addPage();
    y = 20;
  }

  doc.text('DÉROULEMENT DE LA SÉANCE', margin, y);
  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);

  const contentLines = doc.splitTextToSize(options.pvContent, maxWidth);
  for (const line of contentLines) {
    if (y > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage();
      y = 20;
    }
    doc.text(line, margin, y);
    y += 5;
  }

  // Footer
  y += 10;
  if (y > doc.internal.pageSize.getHeight() - 30) {
    doc.addPage();
    y = 20;
  }
  doc.setDrawColor(0, 100, 0);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text('Document généré par AJBA Tontine Management', pageWidth / 2, y, { align: 'center' });

  return doc;
};

interface DocumentPdfOptions {
  titre: string;
  type: string;
  description?: string;
  content?: string;
  date?: string;
}

export const generateDocumentPdf = (options: DocumentPdfOptions) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const maxWidth = pageWidth - margin * 2;
  let y = 20;

  // Header
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('ASSOCIATION AJBA', pageWidth / 2, y, { align: 'center' });
  y += 8;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Type : ${options.type}`, pageWidth / 2, y, { align: 'center' });
  y += 10;

  // Separator
  doc.setDrawColor(0, 100, 0);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Title
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  const titleLines = doc.splitTextToSize(options.titre, maxWidth);
  doc.text(titleLines, pageWidth / 2, y, { align: 'center' });
  y += titleLines.length * 7 + 6;

  if (options.date) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Date : ${options.date}`, margin, y);
    y += 8;
  }

  if (options.description) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    const descLines = doc.splitTextToSize(options.description, maxWidth);
    doc.text(descLines, margin, y);
    y += descLines.length * 5 + 8;
  }

  if (options.content) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const contentLines = doc.splitTextToSize(options.content, maxWidth);
    for (const line of contentLines) {
      if (y > doc.internal.pageSize.getHeight() - 20) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, margin, y);
      y += 5;
    }
  }

  // Footer
  y += 10;
  if (y > doc.internal.pageSize.getHeight() - 30) {
    doc.addPage();
    y = 20;
  }
  doc.setDrawColor(0, 100, 0);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text('Document généré par AJBA Tontine Management', pageWidth / 2, y, { align: 'center' });

  return doc;
};
