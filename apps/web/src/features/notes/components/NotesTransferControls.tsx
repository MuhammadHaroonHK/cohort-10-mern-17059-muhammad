import { useId, useRef, useState, type ChangeEvent } from 'react';
import { Download, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { ApiError } from '../../../lib/api';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { exportNotes, importNotes } from '../api/notes-api';
import type { ImportSummary, NotesExportDocument } from '../types';
import { createExportFilename, downloadJsonFile } from '../utils/export-download';
import {
  IMPORT_MAX_FILE_BYTES,
  validateImportDocument,
} from '../utils/import-validation';
import { getNoteErrorMessage } from '../utils/note-errors';

interface PendingImport {
  document: NotesExportDocument;
  fileName: string;
}

interface NotesTransferControlsProps {
  onImported: () => void;
}

function getTransferErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError && error.code === 'PAYLOAD_TOO_LARGE') {
    return 'This file is too large. Import files must be 1 MB or smaller.';
  }

  return getNoteErrorMessage(error, fallback);
}

function formatImportSummary(summary: ImportSummary): string {
  const noteLabel = summary.notesImported === 1 ? 'note' : 'notes';
  let message = `Imported ${summary.notesImported} ${noteLabel}.`;

  if (summary.tagsCreated > 0) {
    const tagLabel = summary.tagsCreated === 1 ? 'tag' : 'tags';
    message += ` ${summary.tagsCreated} new ${tagLabel} created.`;
  }

  if (summary.tagsReused > 0) {
    const tagLabel = summary.tagsReused === 1 ? 'tag' : 'tags';
    message += ` ${summary.tagsReused} existing ${tagLabel} reused.`;
  }

  return message;
}

export function NotesTransferControls({ onImported }: NotesTransferControlsProps) {
  const importInputId = useId();
  const importInputRef = useRef<HTMLInputElement>(null);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  async function handleExport(): Promise<void> {
    if (exporting) {
      return;
    }

    setExporting(true);

    try {
      const document = await exportNotes();
      downloadJsonFile(createExportFilename(document.exportedAt), document);
      toast.success('Notes exported.');
    } catch (error) {
      toast.error(
        getTransferErrorMessage(error, 'Unable to export your notes. Please try again.'),
      );
    } finally {
      setExporting(false);
    }
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0];

    event.target.value = '';

    if (file === undefined) {
      return;
    }

    if (file.size > IMPORT_MAX_FILE_BYTES) {
      toast.error('This file is too large. Import files must be 1 MB or smaller.');
      return;
    }

    let text: string;

    try {
      text = await file.text();
    } catch {
      toast.error('Unable to read the selected file. Please try again.');
      return;
    }

    let parsed: unknown;

    try {
      parsed = JSON.parse(text) as unknown;
    } catch {
      toast.error('This file is not valid JSON.');
      return;
    }

    const validationError = validateImportDocument(parsed);

    if (validationError !== undefined) {
      toast.error(validationError);
      return;
    }

    setImportError(null);
    setPendingImport({
      document: parsed as NotesExportDocument,
      fileName: file.name,
    });
  }

  async function handleConfirmImport(): Promise<void> {
    if (pendingImport === null) {
      return;
    }

    setImporting(true);
    setImportError(null);

    try {
      const { summary } = await importNotes(pendingImport.document);
      setPendingImport(null);
      toast.success(formatImportSummary(summary));
      onImported();
    } catch (error) {
      setImportError(
        getTransferErrorMessage(error, 'Unable to import notes. Please try again.'),
      );
    } finally {
      setImporting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          void handleExport();
        }}
        disabled={exporting || importing}
        aria-label="Export notes"
        aria-busy={exporting}
        title="Export notes"
        className="app-btn app-btn--secondary transfer-btn"
      >
        <Download aria-hidden="true" className="transfer-btn__icon" />
        <span className="transfer-btn__label">
          {exporting ? 'Exporting…' : 'Export'}
        </span>
      </button>

      <input
        ref={importInputRef}
        id={importInputId}
        type="file"
        accept=".json,application/json"
        aria-label="Choose JSON file to import"
        className="sr-only"
        onChange={(event) => {
          void handleFileChange(event);
        }}
      />
      <button
        type="button"
        onClick={() => {
          importInputRef.current?.click();
        }}
        disabled={exporting || importing}
        aria-label="Import notes"
        aria-busy={importing}
        title="Import notes"
        className="app-btn app-btn--secondary transfer-btn"
      >
        <Upload aria-hidden="true" className="transfer-btn__icon" />
        <span className="transfer-btn__label">
          {importing ? 'Importing…' : 'Import'}
        </span>
      </button>

      {pendingImport !== null && (
        <ConfirmDialog
          title={`Import ${pendingImport.document.notes.length} ${
            pendingImport.document.notes.length === 1 ? 'note' : 'notes'
          }?`}
          description={`From ${pendingImport.fileName}. Existing notes will not change.`}
          confirmLabel="Import notes"
          loadingLabel="Importing…"
          loading={importing}
          error={importError}
          tone="primary"
          onCancel={() => {
            setPendingImport(null);
            setImportError(null);
          }}
          onConfirm={() => {
            void handleConfirmImport();
          }}
        />
      )}
    </>
  );
}
