import { NextRequest, NextResponse } from 'next/server';
import Papa from 'papaparse';

interface Transaction {
  date: string;
  description: string;
  amount: number;
}

interface CategorizedTransaction extends Transaction {
  category: string;
  isUnusual: boolean;
}

interface AnalysisResult {
  transactions: CategorizedTransaction[];
  categories: { [key: string]: number };
  totalSpent: number;
  totalIncome: number;
  unusualExpenses: CategorizedTransaction[];
  savingTips: string[];
}

// Simple categorization logic (in a real app, this would use AI)
function categorizeTransaction(description: string, amount: number): string {
  const desc = description.toLowerCase();
    
  if (amount > 0) return 'Income';
  
  if (desc.includes('grocery') || desc.includes('food') || desc.includes('restaurant') || desc.includes('coffee')) {
    return 'Food & Dining';
  }
  if (desc.includes('gas') || desc.includes('fuel') || desc.includes('uber') || desc.includes('taxi')) {
    return 'Transportation';
  }
  if (desc.includes('shopping') || desc.includes('store') || desc.includes('amazon') || desc.includes('online')) {
    return 'Shopping';
  }
  if (desc.includes('rent') || desc.includes('mortgage') || desc.includes('utilities') || desc.includes('electric')) {
    return 'Housing';
  }
  if (desc.includes('gym') || desc.includes('fitness') || desc.includes('health') || desc.includes('medical')) {
    return 'Health & Fitness';
  }
  if (desc.includes('entertainment') || desc.includes('movie') || desc.includes('netflix') || desc.includes('streaming')) {
    return 'Entertainment';
  }
  if (desc.includes('Drugs') || desc.includes('cocaine') || desc.includes('heroine') || desc.includes('coke')) {
    return 'Drugs';
  }
  
  return 'Other';
}

// Detect unusual expenses based on amount and frequency
function detectUnusualExpenses(transactions: CategorizedTransaction[]): CategorizedTransaction[] {
  const unusual: CategorizedTransaction[] = [];
  
  // Calculate average spending per category
  const categoryAverages: { [key: string]: number } = {};
  const categoryCounts: { [key: string]: number } = {};
  
  transactions.forEach(t => {
    if (t.amount < 0) { // Only consider expenses
      const category = t.category;
      categoryAverages[category] = (categoryAverages[category] || 0) + Math.abs(t.amount);
      categoryCounts[category] = (categoryCounts[category] || 0) + 1;
    }
  });
  
  // Calculate averages
  Object.keys(categoryAverages).forEach(category => {
    categoryAverages[category] = categoryAverages[category] / categoryCounts[category];
  });
  
  // Flag transactions that are significantly above average
  transactions.forEach(t => {
    if (t.amount < 0) {
      const category = t.category;
      const average = categoryAverages[category] || 0;
      const amount = Math.abs(t.amount);
      
      // Flag if amount is more than 2x the average for that category
      if (amount > average * 2 && amount > 50) {
        unusual.push(t);
      }
    }
  });
  
  return unusual;
}

// Generate saving tips based on spending patterns
function generateSavingTips(transactions: CategorizedTransaction[], categories: { [key: string]: number }): string[] {
  const tips: string[] = [];
  
  // Find highest spending category
  const sortedCategories = Object.entries(categories)
    .filter(([cat, amount]) => cat !== 'Income' && amount > 0)
    .sort(([,a], [,b]) => b - a);
  
  if (sortedCategories.length > 0) {
    const [topCategory, amount] = sortedCategories[0];
    tips.push(`🎯 **Budget Control**: Your ${topCategory.toLowerCase()} spending is $${amount.toFixed(2)} this month. Set a monthly budget limit of $${(amount * 0.8).toFixed(0)} to save $${(amount * 0.2).toFixed(2)}.`);
  } else {
    tips.push(`💰 **Emergency Fund**: Start building an emergency fund by setting aside 10% of your income each month. This creates a financial safety net for unexpected expenses.`);
  }
  
  // Check for frequent small purchases
  const smallPurchases = transactions.filter(t => t.amount < 0 && Math.abs(t.amount) < 20).length;
  if (smallPurchases > 10) {
    tips.push(`☕ **Small Purchase Awareness**: You made ${smallPurchases} purchases under $20. These "latte factor" expenses add up to $${(smallPurchases * 15).toFixed(2)} monthly. Track them with a spending app!`);
  } else {
    tips.push(`📱 **Automated Savings**: Set up automatic transfers to a savings account on payday. Even $50/month grows to $600+ annually with compound interest.`);
  }
  
  // Check for dining out vs grocery spending
  const diningSpending = categories['Food & Dining'] || 0;
  const grocerySpending = transactions.filter(t => 
    t.category === 'Food & Dining' && 
    (t.description.toLowerCase().includes('grocery') || t.description.toLowerCase().includes('supermarket'))
  ).reduce((sum, t) => sum + Math.abs(t.amount), 0);
  
  if (diningSpending > 300) {
    const potentialSavings = diningSpending * 0.4;
    tips.push(`🍽️ **Dining Smart**: You spent $${diningSpending.toFixed(2)} on food & dining. Cooking at home 3x more could save $${potentialSavings.toFixed(2)} monthly. Try meal prepping!`);
  } else {
    tips.push(`🛒 **Smart Shopping**: Use grocery store apps for coupons and compare prices. Shopping sales and buying generic brands can reduce food costs by 20-30%.`);
  }
  
  // Always return exactly 3 tips
  return tips.slice(0, 3);
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }
    
    // Check file type
    if (!file.name.toLowerCase().endsWith('.csv')) {
      return NextResponse.json({ 
        error: 'Invalid file type. Please upload a CSV file.',
        errorType: 'file_type'
      }, { status: 400 });
    }
    
    const text = await file.text();
    
    // Check if file is empty
    if (!text.trim()) {
      return NextResponse.json({ 
        error: 'The CSV file is empty. Please add some transaction data.',
        errorType: 'empty_file'
      }, { status: 400 });
    }
    
    // Parse CSV
    const parseResult = Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
    });
    
    // Check for parsing errors
    if (parseResult.errors.length > 0) {
      const errorMessages = parseResult.errors.map(err => err.message).join(', ');
      return NextResponse.json({ 
        error: `CSV parsing error: ${errorMessages}`,
        errorType: 'parsing_error'
      }, { status: 400 });
    }
    
    // Check if we have data
    if (!parseResult.data || parseResult.data.length === 0) {
      return NextResponse.json({ 
        error: 'No data found in CSV file. Please ensure your file has transaction data.',
        errorType: 'no_data'
      }, { status: 400 });
    }
    
    // Check for required columns
    const firstRow = parseResult.data[0];
    const hasDate = firstRow.Date || firstRow.date || firstRow.DATE;
    const hasDescription = firstRow.Description || firstRow.description || firstRow.DESCRIPTION;
    const hasAmount = firstRow.Amount || firstRow.amount || firstRow.AMOUNT;
    
    if (!hasDate || !hasDescription || !hasAmount) {
      const missingColumns = [];
      if (!hasDate) missingColumns.push('Date');
      if (!hasDescription) missingColumns.push('Description');
      if (!hasAmount) missingColumns.push('Amount');
      
      return NextResponse.json({ 
        error: `Missing required columns: ${missingColumns.join(', ')}. Please ensure your CSV has Date, Description, and Amount columns.`,
        errorType: 'missing_columns',
        expectedFormat: 'Date,Description,Amount'
      }, { status: 400 });
    }
    
    // Process transactions
    const transactions: Transaction[] = parseResult.data.map((row: any, index: number) => {
      const date = row.Date || row.date || row.DATE || '';
      const description = row.Description || row.description || row.DESCRIPTION || '';
      const amountStr = row.Amount || row.amount || row.AMOUNT || '';
      const amount = parseFloat(amountStr);
      
      return {
        date,
        description,
        amount,
        rowIndex: index + 2 // +2 because we skip header and arrays are 0-indexed
      };
    }).filter(t => t.date && t.description && !isNaN(t.amount));
    
    if (transactions.length === 0) {
      return NextResponse.json({ 
        error: 'No valid transactions found. Please check that your Date, Description, and Amount columns contain valid data.',
        errorType: 'invalid_data',
        expectedFormat: 'Date should be YYYY-MM-DD, Description should be text, Amount should be numbers (negative for expenses)'
      }, { status: 400 });
    }
    
    // Check for invalid dates
    const invalidDates = transactions.filter(t => {
      const date = new Date(t.date);
      return isNaN(date.getTime());
    });
    
    if (invalidDates.length > 0) {
      return NextResponse.json({ 
        error: `Invalid date format found in ${invalidDates.length} row(s). Please use YYYY-MM-DD format (e.g., 2024-01-15).`,
        errorType: 'invalid_date_format',
        expectedFormat: 'YYYY-MM-DD'
      }, { status: 400 });
    }
    
    // Categorize transactions
    const categorizedTransactions: CategorizedTransaction[] = transactions.map(t => ({
      ...t,
      category: categorizeTransaction(t.description, t.amount),
      isUnusual: false,
    }));
    
    // Detect unusual expenses
    const unusualExpenses = detectUnusualExpenses(categorizedTransactions);
    unusualExpenses.forEach(expense => {
      expense.isUnusual = true;
    });
    
    // Calculate category totals
    const categories: { [key: string]: number } = {};
    categorizedTransactions.forEach(t => {
      categories[t.category] = (categories[t.category] || 0) + Math.abs(t.amount);
    });
    
    // Calculate totals
    const totalSpent = categorizedTransactions
      .filter(t => t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    const totalIncome = categorizedTransactions
      .filter(t => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);
    
    // Generate saving tips
    const savingTips = generateSavingTips(categorizedTransactions, categories);
    
    const result: AnalysisResult = {
      transactions: categorizedTransactions,
      categories,
      totalSpent,
      totalIncome,
      unusualExpenses,
      savingTips,
    };
    
    return NextResponse.json(result);
    
  } catch (error) {
    console.error('Error processing file:', error);
    return NextResponse.json({ error: 'Failed to process file' }, { status: 500 });
  }
}
