"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Upload, ArrowLeft, Save } from "lucide-react";

interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: string;
}

export default function CreateCSVPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: "1", date: "", description: "", amount: "" }
  ]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const router = useRouter();

  const addTransaction = () => {
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      date: "",
      description: "",
      amount: ""
    };
    setTransactions([...transactions, newTransaction]);
  };

  const removeTransaction = (id: string) => {
    if (transactions.length > 1) {
      setTransactions(transactions.filter(t => t.id !== id));
    }
  };

  const updateTransaction = (id: string, field: keyof Transaction, value: string) => {
    setTransactions(transactions.map(t => 
      t.id === id ? { ...t, [field]: value } : t
    ));
  };

  const generateCSV = () => {
    const csvContent = [
      "Date,Description,Amount",
      ...transactions
        .filter(t => t.date && t.description && t.amount)
        .map(t => `${t.date},${t.description},${t.amount}`)
    ].join("\n");
    
    return csvContent;
  };

  const downloadCSV = () => {
    const csvContent = generateCSV();
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'my-transactions.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const analyzeTransactions = async () => {
    const validTransactions = transactions.filter(t => t.date && t.description && t.amount);
    
    if (validTransactions.length === 0) {
      alert('Please add at least one transaction with all fields filled.');
      return;
    }
    
    // Validate date formats
    const invalidDates = validTransactions.filter(t => {
      const date = new Date(t.date);
      return isNaN(date.getTime());
    });
    
    if (invalidDates.length > 0) {
      alert(`Invalid date format found. Please use YYYY-MM-DD format (e.g., 2024-01-15).`);
      return;
    }
    
    // Validate amounts
    const invalidAmounts = validTransactions.filter(t => {
      const amount = parseFloat(t.amount);
      return isNaN(amount);
    });
    
    if (invalidAmounts.length > 0) {
      alert('Invalid amount format found. Please enter valid numbers (e.g., -50.00 for expenses, 1000.00 for income).');
      return;
    }

    setIsAnalyzing(true);

    try {
      const csvContent = generateCSV();
      const formData = new FormData();
      const blob = new Blob([csvContent], { type: 'text/csv' });
      formData.append('file', blob, 'transactions.csv');

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to analyze transactions');
      }

      const result = await response.json();
      
      // Store the analysis result in sessionStorage for the dashboard
      sessionStorage.setItem('analysisResult', JSON.stringify(result));
      
      // Redirect to dashboard
      router.push('/dashboard');
    } catch (error) {
      console.error('Analysis error:', error);
      alert('Failed to analyze transactions. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Plus className="h-8 w-8 text-indigo-600" />
              <h1 className="text-2xl font-bold text-gray-900">FinTrack</h1>
            </div>
            <nav className="flex space-x-4">
              <button
                onClick={() => router.push('/upload')}
                className="inline-flex items-center px-4 py-2 text-gray-600 hover:text-indigo-600 transition-colors"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Upload
              </button>
              <a href="/" className="text-gray-600 hover:text-indigo-600 transition-colors">Home</a>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Create Your Transaction Data
          </h1>
          <p className="text-xl text-gray-600">
            Add your transactions manually and get instant AI-powered analysis
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Instructions */}
          <div className="mb-8 p-6 bg-blue-50 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">How to use:</h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium text-blue-700">1. Add Transactions:</span>
                <p className="text-gray-600">Fill in date, description, and amount for each transaction.</p>
              </div>
              <div>
                <span className="font-medium text-blue-700">2. Amount Format:</span>
                <p className="text-gray-600">Use positive numbers for income, negative for expenses (e.g., -50.00).</p>
              </div>
              <div>
                <span className="font-medium text-blue-700">3. Analyze:</span>
                <p className="text-gray-600">Click "Analyze Transactions" to get AI insights and charts.</p>
              </div>
            </div>
          </div>

          {/* Transaction Form */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Your Transactions</h3>
              <button
                onClick={addTransaction}
                className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Transaction
              </button>
            </div>

            {transactions.map((transaction, index) => (
              <div key={transaction.id} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={transaction.date}
                    onChange={(e) => updateTransaction(transaction.id, 'date', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="YYYY-MM-DD"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <input
                    type="text"
                    value={transaction.description}
                    onChange={(e) => updateTransaction(transaction.id, 'description', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="e.g., Grocery Store"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={transaction.amount}
                    onChange={(e) => updateTransaction(transaction.id, 'amount', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="-50.00"
                  />
                </div>
                
                <div className="flex items-end">
                  <button
                    onClick={() => removeTransaction(transaction.id)}
                    disabled={transactions.length === 1}
                    className={`w-full px-3 py-2 rounded-lg transition-colors ${
                      transactions.length === 1 
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                        : 'bg-red-100 text-red-600 hover:bg-red-200'
                    }`}
                  >
                    <Trash2 className="h-4 w-4 mx-auto" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Add Templates */}
          <div className="mt-8">
            <h4 className="text-md font-semibold text-gray-900 mb-4">Quick Add Templates:</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {[
                { desc: "Salary", amount: "3000" },
                { desc: "Grocery Store", amount: "-85.50" },
                { desc: "Gas Station", amount: "-45.00" },
                { desc: "Coffee Shop", amount: "-12.50" },
                { desc: "Restaurant", amount: "-67.80" },
                { desc: "Online Shopping", amount: "-125.99" },
                { desc: "Utilities", amount: "-150.00" },
                { desc: "Entertainment", amount: "-28.00" }
              ].map((template, index) => (
                <button
                  key={index}
                  onClick={() => {
                    const newTransaction: Transaction = {
                      id: Date.now().toString() + index,
                      date: getTodayDate(),
                      description: template.desc,
                      amount: template.amount
                    };
                    setTransactions([...transactions, newTransaction]);
                  }}
                  className="p-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  {template.desc} ({template.amount})
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={downloadCSV}
              className="inline-flex items-center px-6 py-3 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition-colors"
            >
              <Save className="mr-2 h-5 w-5" />
              Download CSV
            </button>
            
            <button
              onClick={analyzeTransactions}
              disabled={isAnalyzing}
              className={`inline-flex items-center px-8 py-3 font-semibold rounded-lg transition-colors ${
                isAnalyzing
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Analyzing...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-5 w-5" />
                  Analyze Transactions
                </>
              )}
            </button>
          </div>

          {/* Preview */}
          {transactions.some(t => t.date && t.description && t.amount) && (
            <div className="mt-8 p-4 bg-green-50 rounded-lg">
              <h4 className="font-medium text-green-800 mb-2">Preview ({transactions.filter(t => t.date && t.description && t.amount).length} transactions):</h4>
              <div className="text-sm text-green-700 font-mono bg-white p-2 rounded border overflow-x-auto">
                {generateCSV().split('\n').slice(0, 6).join('\n')}
                {transactions.filter(t => t.date && t.description && t.amount).length > 5 && '\n...'}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
