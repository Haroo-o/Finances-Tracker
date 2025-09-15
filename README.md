# FinTrack - AI-Powered Financial Analysis

A modern web application that helps users track spending patterns, identify unusual expenses, and receive personalized saving tips using AI-powered analysis.

## Features

- **Smart Categorization**: AI automatically categorizes transactions into food, travel, shopping, etc.
- **Anomaly Detection**: Identifies unusual spending patterns and flags potentially problematic expenses
- **AI-Powered Tips**: Get personalized saving recommendations based on spending behavior
- **Interactive Dashboard**: Beautiful charts and visualizations using Recharts
- **Modern UI**: Built with Tailwind CSS for a clean, responsive design

## Tech Stack

- **Frontend**: Next.js 15 with TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **CSV Processing**: PapaParse
- **Icons**: Lucide React
- **AI Integration**: OpenAI API (optional)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd fintech-app
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables (optional):
```bash
cp .env.example .env.local
# Edit .env.local and add your OpenAI API key
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### 1. Upload CSV Data
- Navigate to the upload page
- Upload a CSV file with your transaction data
- Expected format: Date, Description, Amount

### 2. View Analysis
- The AI will automatically categorize your transactions
- Unusual expenses will be flagged
- Personalized saving tips will be generated

### 3. Dashboard Insights
- View spending breakdown by category (pie chart)
- Track daily spending patterns (bar chart)
- Review unusual expenses
- Get personalized saving recommendations

## CSV Format

Your CSV file should have the following columns:

| Column | Description | Example |
|--------|-------------|---------|
| Date | Transaction date | 2024-01-15 |
| Description | Transaction description | Grocery Store |
| Amount | Transaction amount (negative for expenses) | -85.50 |

## Sample Data

The application includes a sample CSV file that you can download to test the functionality.

## API Endpoints

- `POST /api/upload` - Upload and analyze CSV data
- Returns categorized transactions, spending analysis, and saving tips

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue on GitHub.