import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Upload, FileSpreadsheet, X } from "lucide-react";
import { useState, useRef } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { toast } from "sonner";

interface DataUploadProps {
  onDataLoaded: (data: any[], columns: string[]) => void;
}

export default function DataUpload({ onDataLoaded }: DataUploadProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<{ columns: string[]; rows: any[] } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setIsLoading(true);

    try {
      const fileExtension = selectedFile.name.split('.').pop()?.toLowerCase();

      if (fileExtension === 'csv') {
        // Parse CSV
        Papa.parse(selectedFile, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            const columns = results.meta.fields || [];
            const rows = results.data.slice(0, 5); // Preview first 5 rows
            setPreview({ columns, rows });
            setIsLoading(false);
          },
          error: (error) => {
            toast.error(`CSV parsing error: ${error.message}`);
            setIsLoading(false);
          }
        });
      } else if (fileExtension === 'xlsx' || fileExtension === 'xls') {
        // Parse Excel
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = e.target?.result;
            const workbook = XLSX.read(data, { type: 'binary' });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

            if (jsonData.length > 0) {
              const columns = (jsonData[0] as any[]).map(String);
              const rows = jsonData.slice(1, 6).map((row: any) => {
                const obj: any = {};
                columns.forEach((col, idx) => {
                  obj[col] = row[idx];
                });
                return obj;
              });
              setPreview({ columns, rows });
            }
            setIsLoading(false);
          } catch (error: any) {
            toast.error(`Excel parsing error: ${error.message}`);
            setIsLoading(false);
          }
        };
        reader.readAsBinaryString(selectedFile);
      } else {
        toast.error('Unsupported file format. Please upload CSV or Excel files.');
        setIsLoading(false);
      }
    } catch (error: any) {
      toast.error(`Error reading file: ${error.message}`);
      setIsLoading(false);
    }
  };

  const handleImport = () => {
    if (!file || !preview) return;

    setIsLoading(true);

    const fileExtension = file.name.split('.').pop()?.toLowerCase();

    if (fileExtension === 'csv') {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          onDataLoaded(results.data, preview.columns);
          toast.success(`Imported ${results.data.length} rows`);
          setIsOpen(false);
          resetState();
        },
        error: (error) => {
          toast.error(`Import error: ${error.message}`);
          setIsLoading(false);
        }
      });
    } else if (fileExtension === 'xlsx' || fileExtension === 'xls') {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          onDataLoaded(jsonData, preview.columns);
          toast.success(`Imported ${jsonData.length} rows`);
          setIsOpen(false);
          resetState();
        } catch (error: any) {
          toast.error(`Import error: ${error.message}`);
          setIsLoading(false);
        }
      };
      reader.readAsBinaryString(file);
    }
  };

  const resetState = () => {
    setFile(null);
    setPreview(null);
    setIsLoading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
        <Upload className="w-4 h-4 mr-2" />
        Upload Data
      </Button>

      <Dialog open={isOpen} onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) resetState();
      }}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Upload Data File</DialogTitle>
            <DialogDescription>
              Import CSV or Excel files to use as data sources in your optimization
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="file-upload">Select File</Label>
              <div className="mt-2">
                <Input
                  id="file-upload"
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileSelect}
                  disabled={isLoading}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Supported formats: CSV, XLSX, XLS
              </p>
            </div>

            {file && (
              <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                <FileSpreadsheet className="w-5 h-5 text-emerald-500" />
                <span className="text-sm font-medium flex-1">{file.name}</span>
                <span className="text-xs text-muted-foreground">
                  {(file.size / 1024).toFixed(2)} KB
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetState}
                  disabled={isLoading}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}

            {isLoading && (
              <div className="text-center py-8 text-muted-foreground">
                Loading preview...
              </div>
            )}

            {preview && !isLoading && (
              <div>
                <h4 className="text-sm font-semibold mb-2">Data Preview (first 5 rows)</h4>
                <div className="border rounded-lg overflow-auto max-h-64">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {preview.columns.map((col, idx) => (
                          <TableHead key={idx}>{col}</TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {preview.rows.map((row, rowIdx) => (
                        <TableRow key={rowIdx}>
                          {preview.columns.map((col, colIdx) => (
                            <TableCell key={colIdx}>
                              {String(row[col] ?? '')}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {preview.columns.length} columns detected
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsOpen(false);
                resetState();
              }}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleImport}
              disabled={!preview || isLoading}
            >
              {isLoading ? 'Importing...' : 'Import Data'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
