# Australian Property Investment Analyzer

A comprehensive React-based property investment analysis tool designed for Australian residential property investors and buyer's agents. This application provides professional-grade investment reports with detailed financial projections, market analysis, and investment suitability ratings.

## Features

### 1. Property & Market Overview
- **Property Details**: Type, size, bedrooms, land size, building size, year built
- **Sales History**: Historical sale prices for the property
- **Comparable Sales**: Recent sales of similar properties in the area
- **Suburb Demographics**: Population, growth rate, median age, income, owner/renter split
- **Employment Profile**: Unemployment rate, industry diversity breakdown
- **Market Indicators**: Median prices, vacancy rates, days on market, supply/demand
- **Infrastructure Pipeline**: Upcoming government projects (transport, healthcare, education)
- **Private Sector Projects**: Commercial, retail, and residential developments
- **10-Year Price History Chart**: Historical median price trends

### 2. Transaction Costs (Purchase Costs)
- State-specific stamp duty calculations (NSW, VIC, QLD, SA, WA)
- Legal/conveyancing fees
- Loan establishment fees
- Building and pest inspection costs
- Ownership structure considerations (Individual, Family Trust, Company, SMSF)

### 3. Holding Costs (Annual)
- Land tax (calculated on 50% of market value, state-specific thresholds)
- Building and landlord insurance
- Property management fees (8% of gross rental income)
- Maintenance and repairs (1% of gross rental income)
- Council rates
- Water rates

### 4. Finance Costs
- Flexible LVR settings (default 80%)
- Variable interest rate input
- Repayment method options:
  - Interest Only
  - Principal & Interest (30-year amortization)
- Monthly and weekly repayment breakdowns

### 5. Cash Flow Projection
- Base rent estimates with configurable annual growth (default 3.5%)
- Expense inflation modeling (default 3.5%)
- Year-by-year projections showing:
  - Weekly and annual rent
  - Holding costs
  - Finance costs
  - Gross cash flow
  - Tax benefits (negative gearing)
  - Net cash flow
  - Cumulative cash flow
- Interactive charts (Bar Chart for cash flow)

### 6. Capital Growth Projection
- Configurable expected capital growth rate
- Multi-year projections (5, 7, 10, 15, or 20 years)
- Metrics tracked:
  - Property value
  - Capital gain
  - Loan balance
  - Equity position
  - Total ROI
- Interactive charts (Line Chart with dual Y-axis)

### 7. Final Investment Report
- **Investment Suitability Rating**: High / Medium / Low (scored out of 10)
- Summary cards:
  - Total investment required
  - Average weekly out-of-pocket cost
  - Projected equity
  - Total ROI
- Yield analysis (Gross and Net)
- Cost breakdown pie chart
- Key strengths analysis
- Key risks analysis
- Goal assessment against typical investor objectives
- Professional disclaimer

## Input Parameters

| Parameter | Options/Range | Default |
|-----------|--------------|---------|
| Property Address | Free text | - |
| Ownership Structure | Individual, Family Trust, Company, SMSF | Individual |
| LVR | 0-100% | 80% |
| Interest Rate | 0-20% | 6.5% |
| Repayment Method | Interest Only, Principal & Interest | Interest Only |
| Expected Capital Growth | 0-20% p.a. | 6% |
| Projection Timeframe | 5, 7, 10, 15, 20 years | 10 years |
| Rental Growth | 0-10% p.a. | 3.5% |
| Marginal Tax Rate | 19%, 32.5%, 37%, 45% | 37% |

## Technical Stack

- **Framework**: React with TypeScript
- **Charts**: Recharts (LineChart, BarChart, AreaChart, PieChart)
- **Icons**: Lucide React
- **Styling**: Tailwind CSS
- **State Management**: React useState and useMemo hooks

## Installation

```bash
# Clone the repository
git clone https://github.com/toplancerhub/AusProperty-Investment-Analyzer-.git

# Navigate to the directory
cd AusProperty-Investment-Analyzer-

# Install dependencies
npm install

# Required peer dependencies
npm install react recharts lucide-react

# Start the development server
npm start
```

## Usage

1. Enter the property address in the search field
2. Configure your investment parameters:
   - Select ownership structure
   - Set LVR percentage
   - Enter current interest rate
   - Choose repayment method
   - Set expected capital growth rate
   - Select projection timeframe
   - Adjust rental growth assumptions
   - Select your marginal tax rate
3. Click "Generate Investment Report"
4. Review the comprehensive 7-section analysis

## State-Specific Calculations

### Stamp Duty
The app includes accurate stamp duty calculators for:
- **NSW**: Investment property rates with tiered thresholds
- **VIC**: Standard and premium rates
- **QLD**: Transfer duty rates
- **SA**: Standard conveyance rates
- **WA**: Standard rates with thresholds

### Land Tax
State-specific thresholds and rates:
- **VIC**: $300,000 threshold, 0.6% rate
- **NSW**: $969,000 threshold, 1.6% rate
- **QLD**: $600,000 threshold, 1% rate
- **Other**: $500,000 threshold, 1% rate

Family Trust surcharge of 0.8% applied where applicable.

## Investment Rating Criteria

The app calculates an investment suitability score based on:
- Average annual cash flow position
- Final ROI percentage
- Vacancy rate
- Population growth
- Infrastructure pipeline

**Rating Thresholds**:
- **High**: Score >= 8/10
- **Medium**: Score >= 5/10
- **Low**: Score < 5/10

## Disclaimer

This analysis tool is for informational purposes only and does not constitute financial, legal, or tax advice. All projections are estimates based on assumptions provided and may not reflect actual market conditions. Consult qualified professionals before making investment decisions.

## License

MIT License - See LICENSE file for details.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Author

Developed as a professional tool for Australian property investors and buyer's agents.
