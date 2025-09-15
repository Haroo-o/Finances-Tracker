"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileText, AlertCircle, CheckCircle, Plus } from "lucide-react";

interface Transaction {
  date: string;
  description: string;
  amount: number;
  category?: string;
}

interface UploadError {
  message: string;
  type: string;
  expectedFormat?: string;
}

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<UploadError | null>(null);
  const [preview, setPreview] = useState<Transaction[]>([]);
  const router = useRouter();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Validate file type
      if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
        setError({
          message: 'Please select a CSV file. Only .csv files are supported.',
          type: 'file_type',
          expectedFormat: 'CSV file (.csv extension)'
        });
        setFile(null);
        return;
      }
      
      setFile(selectedFile);
      setError(null);
      
      // Preview the CSV content
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        
        // Check if file is empty
        if (!text.trim()) {
          setError({
            message: 'The CSV file is empty. Please add some transaction data.',
            type: 'empty_file',
            expectedFormat: 'Date,Description,Amount'
          });
          return;
        }
        
        const lines = text.split('\n').slice(0, 6); // Show first 5 rows
        const previewData: Transaction[] = [];
        
        // Check header
        const headerLine = lines[0];
        if (headerLine) {
          const headers = headerLine.toLowerCase().split(',').map(h => h.trim());
          const hasDate = headers.some(h => h.includes('date'));
          const hasDescription = headers.some(h => h.includes('description') || h.includes('desc'));
          const hasAmount = headers.some(h => h.includes('amount') || h.includes('value'));
          
          if (!hasDate || !hasDescription || !hasAmount) {
            const missing = [];
            if (!hasDate) missing.push('Date');
            if (!hasDescription) missing.push('Description');
            if (!hasAmount) missing.push('Amount');
            
            setError({
              message: `Missing required columns: ${missing.join(', ')}. Your CSV should have Date, Description, and Amount columns.`,
              type: 'missing_columns',
              expectedFormat: 'Date,Description,Amount'
            });
            return;
          }
        }
        
        lines.forEach((line, index) => {
          if (index === 0) return; // Skip header
          const columns = line.split(',');
          if (columns.length >= 3) {
            previewData.push({
              date: columns[0]?.trim() || '',
              description: columns[1]?.trim() || '',
              amount: parseFloat(columns[2]?.trim() || '0'),
            });
          }
        });
        
        setPreview(previewData);
      };
      reader.readAsText(selectedFile);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to upload file');
      }

      const result = await response.json();
      
      // Store the analysis result in sessionStorage for the dashboard
      sessionStorage.setItem('analysisResult', JSON.stringify(result));
      
      // Redirect to dashboard
      router.push('/dashboard');
    } catch (err: any) {
      // Handle API error responses
      if (err.response) {
        const errorData = await err.response.json();
        setError({
          message: errorData.error || 'An error occurred',
          type: errorData.errorType || 'unknown',
          expectedFormat: errorData.expectedFormat
        });
      } else {
        setError({
          message: err instanceof Error ? err.message : 'An error occurred',
          type: 'network_error'
        });
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Upload className="h-8 w-8 text-indigo-600" />
              <h1 className="text-2xl font-bold text-gray-900">FinTrack</h1>
            </div>
            <nav className="flex space-x-4">
              <a href="/create" className="text-gray-600 hover:text-indigo-600 transition-colors">Create CSV</a>
              <a href="/" className="text-gray-600 hover:text-indigo-600 transition-colors">Home</a>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Upload Your Transaction Data
          </h1>
          <p className="text-xl text-gray-600">
            Upload a CSV file with your monthly transactions to get AI-powered insights
          </p>
          <div className="mt-6">
            <a 
              href="/create"
              className="inline-flex items-center px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus className="mr-2 h-5 w-5" />
              Or Create CSV Online Instead
            </a>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* File Upload Area */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-400 transition-colors">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer flex flex-col items-center"
            >
              <FileText className="h-12 w-12 text-gray-400 mb-4" />
              <span className="text-lg font-medium text-gray-900 mb-2">
                Choose CSV file or drag and drop
              </span>
              <span className="text-sm text-gray-500">
                CSV files only, up to 10MB
              </span>
            </label>
          </div>

          {file && (
            <div className="mt-6 p-4 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                <span className="text-green-700 font-medium">
                  File selected: {file.name}
                </span>
              </div>
            </div>
          )}

          {/* CSV Format Instructions */}
          <div className="mt-8 p-6 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Expected CSV Format
            </h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">Column 1:</span>
                <p className="text-gray-600">Date (YYYY-MM-DD)</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Column 2:</span>
                <p className="text-gray-600">Description</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Column 3:</span>
                <p className="text-gray-600">Amount (positive for income, negative for expenses)</p>
              </div>
            </div>
          </div>

          {/* Preview */}
          {preview.length > 0 && (
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Preview (First 5 transactions)
              </h3>
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {preview.map((transaction, index) => (
                      <tr key={index}>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {transaction.date}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {transaction.description}
                        </td>
                        <td className={`px-4 py-3 text-sm ${
                          transaction.amount < 0 ? 'text-red-600' : 'text-green-600'
                        }`}>
                          ${Math.abs(transaction.amount).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mt-6 p-6 bg-red-50 rounded-lg border-l-4 border-red-400">
              <div className="flex items-start">
                <AlertCircle className="h-6 w-6 text-red-500 mr-3 mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-red-800 mb-2">
                    {error.type === 'file_type' && '❌ Wrong File Type'}
                    {error.type === 'empty_file' && '📄 Empty File'}
                    {error.type === 'missing_columns' && '📋 Missing Columns'}
                    {error.type === 'parsing_error' && '🔧 Parsing Error'}
                    {error.type === 'invalid_data' && '⚠️ Invalid Data'}
                    {error.type === 'invalid_date_format' && '📅 Wrong Date Format'}
                    {error.type === 'network_error' && '🌐 Network Error'}
                    {!['file_type', 'empty_file', 'missing_columns', 'parsing_error', 'invalid_data', 'invalid_date_format', 'network_error'].includes(error.type) && '❌ Error'}
                  </h4>
                  <p className="text-red-700 mb-3">{error.message}</p>
                  
                  {error.expectedFormat && (
                    <div className="bg-white p-4 rounded-lg border border-red-200">
                      <h5 className="font-semibold text-red-800 mb-2">✅ Correct Format:</h5>
                      <div className="bg-gray-100 p-3 rounded font-mono text-sm text-gray-800">
                        {error.expectedFormat}
                      </div>
                      {error.type === 'missing_columns' && (
                        <div className="mt-3 text-sm text-red-600">
                          <strong>Example:</strong><br />
                          Date,Description,Amount<br />
                          2024-01-15,Grocery Store,-85.50<br />
                          2024-01-16,Salary Deposit,3000.00
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => setError(null)}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                    >
                      Dismiss
                    </button>
                    <a
                      href="/create"
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                    >
                      Create CSV Instead
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Upload Button */}
          <div className="mt-8 text-center">
            <button
              onClick={handleUpload}
              disabled={!file || isUploading}
              className={`inline-flex items-center px-8 py-4 rounded-lg font-semibold transition-colors ${
                file && !isUploading
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isUploading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Analyzing...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-5 w-5" />
                  Upload & Analyze
                </>
              )}
            </button>
          </div>
        </div>

        {/* Sample Data */}
        <div className="mt-12 bg-white rounded-xl shadow-lg p-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Need Sample Data?
          </h3>
          <p className="text-gray-600 mb-4">
            Download this sample CSV file to test the application:
          </p>
          <button
            onClick={() => {
              const sampleData = `Date,Description,Amount
2024-01-01,Salary Deposit,3000.00
2024-01-02,Grocery Store,-85.50
2024-01-03,Gas Station,-45.00
2024-01-04,Coffee Shop,-12.50
2024-01-05,Restaurant,-67.80
2024-01-06,Online Shopping,-125.99
2024-01-07,Gym Membership,-49.99
2024-01-08,Utilities,-150.00
2024-01-09,Pharmacy,-23.45
2024-01-10,Movie Theater,-28.00`;
              
              const blob = new Blob([sampleData], { type: 'text/csv' });
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'sample-transactions.csv';
              a.click();
              window.URL.revokeObjectURL(url);
            }}
            className="inline-flex items-center px-6 py-3 bg-gray-600 text-white font-medium rounded-lg hover:bg-gray-700 transition-colors"
          >
            <FileText className="mr-2 h-4 w-4" />
            Download Sample CSV
          </button>
        </div>
      </main>
    </div>
  );
}
