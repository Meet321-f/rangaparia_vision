import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Upload, FileSpreadsheet, Download, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

export const AdminProductImport: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const sampleCsvData = `name,brand,sku,model_number,price,discount_price,stock_quantity,gender,product_type,frame_type,frame_shape,frame_material,frame_color,primary_image
"Ray-Ban Aviator Classic","Ray-Ban","RB-3025","RB3025",8590,7990,15,"Unisex","Sunglasses","Full Rim","Aviator","Metal","Gold / Green Classic G-15","/assets/images/shep/Aviator.jpg"
"Ray-Ban Clubmaster Classic","Ray-Ban","RB-3016","RB3016",9290,8490,12,"Unisex","Eyeglasses","Semi-Rimless","Browline","Acetate","Black & Gold","/assets/images/shep/browline-clubmaster.jpg"
"Titan Elegance Cat-Eye","Titan","TT-9812","TT9812",3490,2990,20,"Women","Eyeglasses","Full Rim","Cat-Eye","Acetate","Burgundy Tortoise","/assets/images/shep/cat-eye.jpg"
"Fastrack Urban Hexagonal","Fastrack","FT-4411","FT4411",2190,1890,25,"Men","Sunglasses","Full Rim","Geometric","Metal","Matte Gunmetal","/assets/images/shep/geometric-hexagonal.jpg"`;

  const downloadSampleCsv = () => {
    const blob = new Blob([sampleCsvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'rangparia_product_import_sample.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      parseCsvFile(selected);
    }
  };

  const parseCsvFile = (csvFile: File) => {
    setParsing(true);
    setStatusMessage(null);
    const reader = new FileReader();

    reader.onload = (evt) => {
      try {
        const text = evt.target?.result as string;
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length < 2) {
          setStatusMessage({ type: 'danger', text: 'CSV file is empty or missing data rows.' });
          setParsing(false);
          return;
        }

        const headers = lines[0].split(',').map((h) => h.replace(/^["']|["']$/g, '').trim().toLowerCase());
        const rows: any[] = [];

        for (let i = 1; i < lines.length; i++) {
          const rawLine = lines[i];
          // regex to handle commas inside quotes
          const regex = /(?:,|\n|^)("(?:(?:"")*[^"]*)*"|[^",\n]*|(?:\n|$))/g;
          const values: string[] = [];
          let match;
          while ((match = regex.exec(rawLine)) !== null) {
            let val = match[1];
            if (val.startsWith('"') && val.endsWith('"')) {
              val = val.substring(1, val.length - 1).replace(/""/g, '"');
            }
            values.push(val.trim());
            if (regex.lastIndex >= rawLine.length) break;
          }

          if (values.length >= 3) {
            const rowObj: any = {};
            headers.forEach((h, idx) => {
              rowObj[h] = values[idx] || '';
            });
            rows.push(rowObj);
          }
        }

        setParsedRows(rows);
        setStatusMessage({
          type: 'success',
          text: `Parsed ${rows.length} valid product record(s) from "${csvFile.name}". Ready for staging.`
        });
      } catch (err: any) {
        setStatusMessage({ type: 'danger', text: `Failed to parse CSV: ${err.message}` });
      }
      setParsing(false);
    };

    reader.readAsText(csvFile);
  };

  const executeImport = async () => {
    if (parsedRows.length === 0) return;
    setImporting(true);

    const productsToInsert = parsedRows.map((r) => {
      const name = r.name || 'Unnamed Eyewear Frame';
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + `-${Date.now().toString().slice(-4)}`;
      return {
        name,
        slug,
        sku: r.sku || `RP-${Math.floor(1000 + Math.random() * 9000)}`,
        model_number: r.model_number || '',
        price: Number(r.price) || 2990,
        discount_price: r.discount_price ? Number(r.discount_price) : null,
        stock_quantity: Number(r.stock_quantity) || 10,
        gender: r.gender || 'Unisex',
        product_type: r.product_type || 'Eyeglasses',
        frame_type: r.frame_type || 'Full Rim',
        frame_shape: r.frame_shape || 'Rectangular',
        frame_material: r.frame_material || 'Acetate',
        frame_color: r.frame_color || 'Black',
        primary_image: r.primary_image || '/assets/images/placeholders/frame_placeholder.svg',
        is_active: true
      };
    });

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('products').insert(productsToInsert);
        if (error) throw error;
        setStatusMessage({
          type: 'success',
          text: `Success! ${productsToInsert.length} eyewear frame(s) imported into Supabase database.`
        });
        setParsedRows([]);
        setFile(null);
      } catch (err: any) {
        setStatusMessage({ type: 'danger', text: `Import failed: ${err.message}` });
      }
    } else {
      setStatusMessage({
        type: 'success',
        text: `Simulated Import: ${productsToInsert.length} frames validated and staged successfully.`
      });
      setParsedRows([]);
      setFile(null);
    }
    setImporting(false);
  };

  return (
    <>
      <header className="admin-header">
        <div className="admin-page-title">
          <h1>Bulk Eyewear Import (CSV)</h1>
          <p>Import luxury frames, specifications, and SKU catalogs in bulk</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <button
            type="button"
            onClick={downloadSampleCsv}
            className="btn-admin btn-admin-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Download size={14} /> Download Sample CSV
          </button>
        </div>
      </header>

      <div className="admin-content-body">
        {statusMessage && (
          <div className={`admin-alert admin-alert-${statusMessage.type}`}>
            {statusMessage.text}
          </div>
        )}

        <div className="card-box">
          <div className="card-box-header">
            <h2 className="card-box-title">Upload Catalog CSV Spreadsheet</h2>
          </div>

          <div
            style={{
              border: '2px dashed var(--border-gold)',
              borderRadius: '8px',
              padding: '3rem 1.5rem',
              textAlign: 'center',
              background: 'var(--bg-card-elevated)',
              marginBottom: '1.5rem'
            }}
          >
            <FileSpreadsheet style={{ width: 48, height: 48, color: 'var(--gold-primary)', margin: '0 auto 1rem' }} />
            <h3 style={{ color: 'var(--text-white)', fontSize: '1.1rem', marginBottom: '0.5rem', fontFamily: 'var(--font-serif)' }}>
              Select CSV File from your computer
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', maxWidth: 460, margin: '0 auto 1.5rem' }}>
              Upload standard CSV files matching columns: <code>name, brand, sku, price, stock_quantity, gender, product_type, primary_image</code>.
            </p>

            <label className="btn-admin btn-admin-primary" style={{ cursor: 'pointer' }}>
              <Upload size={14} />
              <span>{file ? file.name : 'Choose CSV File...'}</span>
              <input type="file" accept=".csv" onChange={handleFileChange} style={{ display: 'none' }} />
            </label>
          </div>

          {parsedRows.length > 0 && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 className="card-box-title">Data Staging Preview ({parsedRows.length} items)</h3>
                <button
                  type="button"
                  onClick={executeImport}
                  disabled={importing}
                  className="btn-admin btn-admin-primary"
                >
                  <ArrowRight size={14} />
                  <span>{importing ? 'Importing Rows...' : 'Confirm & Ingest Products'}</span>
                </button>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Product Name</th>
                      <th>Brand</th>
                      <th>SKU</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Type</th>
                      <th>Gender</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedRows.slice(0, 10).map((r, i) => (
                      <tr key={i}>
                        <td><strong>{r.name}</strong></td>
                        <td>{r.brand || 'Rangparia'}</td>
                        <td><code>{r.sku || 'Auto-generated'}</code></td>
                        <td>₹{r.price}</td>
                        <td>{r.stock_quantity || '10'}</td>
                        <td>{r.product_type || 'Eyeglasses'}</td>
                        <td>{r.gender || 'Unisex'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {parsedRows.length > 10 && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.75rem' }}>
                  Showing first 10 of {parsedRows.length} staged rows.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
