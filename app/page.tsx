"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload, TrendingUp, PieChart, Lightbulb, Plus } from "lucide-react";

export default function Home() {
  const router = useRouter();

  const handleDemo = async () => {
    // Create sample data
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
2024-01-10,Movie Theater,-28.00
2024-01-11,Amazon Purchase,-89.99
2024-01-12,Uber Ride,-15.75
2024-01-13,Starbucks,-8.50
2024-01-14,Grocery Store,-92.30
2024-01-15,Netflix Subscription,-15.99
2024-01-16,Restaurant,-45.60
2024-01-17,Gas Station,-52.00
2024-01-18,Target Shopping,-78.45
2024-01-19,Coffee Shop,-6.75
2024-01-20,Online Shopping,-156.80
2024-01-21,Grocery Store,-67.25
2024-01-22,Uber Eats,-34.50
2024-01-23,Gym Membership,-49.99
2024-01-24,Pharmacy,-18.90
2024-01-25,Entertainment,-42.00
2024-01-26,Gas Station,-48.75
2024-01-27,Restaurant,-89.45
2024-01-28,Online Shopping,-234.99
2024-01-29,Coffee Shop,-9.25
2024-01-30,Grocery Store,-73.80`;

    try {
      // Create a FormData object and send it to the API
      const formData = new FormData();
      const blob = new Blob([sampleData], { type: 'text/csv' });
      formData.append('file', blob, 'demo-transactions.csv');

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to process demo data');
      }

      const result = await response.json();
      
      // Store the analysis result in sessionStorage for the dashboard
      sessionStorage.setItem('analysisResult', JSON.stringify(result));
      
      // Redirect to dashboard
      router.push('/dashboard');
    } catch (error) {
      console.error('Demo error:', error);
      alert('Demo failed to load. Please try uploading a CSV file instead.');
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-8 w-8 text-indigo-600" />
              <h1 className="text-2xl font-bold text-gray-900">FinTrack</h1>
            </div>
            <nav className="hidden md:flex space-x-8">
              <a href="#features" className="text-gray-600 hover:text-indigo-600 transition-colors">Features</a>
              <a href="#how-it-works" className="text-gray-600 hover:text-indigo-600 transition-colors">How it Works</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Track Your Spending
            <span className="block text-indigo-600">Save Smarter</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Upload your transaction data and get AI-powered insights to identify spending patterns, 
            detect unusual expenses, and receive personalized saving tips.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/upload"
              className="inline-flex items-center px-8 py-4 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors shadow-lg"
            >
              <Upload className="mr-2 h-5 w-5" />
              Upload CSV & Analyze
            </Link>
            <Link 
              href="/create"
              className="inline-flex items-center px-8 py-4 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-lg"
            >
              <Plus className="mr-2 h-5 w-5" />
              Create CSV Online
            </Link>
            <button 
              onClick={handleDemo}
              className="inline-flex items-center px-8 py-4 bg-white text-indigo-600 font-semibold rounded-lg border-2 border-indigo-600 hover:bg-indigo-50 transition-colors"
            >
              View Demo
            </button>
          </div>
        </div>

        {/* Features Section */}
        <section id="features" className="mt-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Powerful Features</h2>
            <p className="text-lg text-gray-600">Everything you need to take control of your finances</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-6">
                <PieChart className="h-6 w-6 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Smart Categorization</h3>
              <p className="text-gray-600">
                AI automatically categorizes your transactions into food, travel, shopping, and more.
              </p>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-6">
                <TrendingUp className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Anomaly Detection</h3>
              <p className="text-gray-600">
                Identifies unusual spending patterns and flags potentially problematic expenses.
              </p>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-6">
                <Lightbulb className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">AI-Powered Tips</h3>
              <p className="text-gray-600">
                Get personalized saving recommendations based on your spending behavior.
              </p>
            </div>
          </div>
        </section>

        {/* How it Works Section */}
        <section id="how-it-works" className="mt-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-lg text-gray-600">Simple steps to financial insights</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">1</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Upload Your Data</h3>
              <p className="text-gray-600">
                Upload a CSV file with your monthly transaction data. We support all major bank formats.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">2</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">AI Analysis</h3>
              <p className="text-gray-600">
                Our AI categorizes transactions, detects anomalies, and analyzes your spending patterns.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">3</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Get Insights</h3>
              <p className="text-gray-600">
                View detailed charts, unusual expenses, and receive personalized saving recommendations.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <TrendingUp className="h-6 w-6" />
            <span className="text-xl font-bold">FinTrack</span>
          </div>
          <p className="text-gray-400">
            Take control of your finances with AI-powered insights
          </p>
        </div>
      </footer>
    </div>
  );
}