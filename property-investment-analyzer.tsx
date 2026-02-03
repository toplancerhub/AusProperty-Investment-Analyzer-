import React, { useState, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import {
  Search, Home, DollarSign, Calculator, TrendingUp, Building, FileText,
  MapPin, Users, Briefcase, Train, ShoppingBag, AlertTriangle, CheckCircle,
  Info, PiggyBank, Percent, Calendar, ArrowUpRight, ArrowDownRight, Building2
} from 'lucide-react';

// =====================================================
// TYPE DEFINITIONS
// =====================================================
interface PropertyDetails {
  address: string;
  type: string;
  bedrooms: number;
  bathrooms: number;
  carSpaces: number;
  landSize: number;
  buildingSize: number;
  yearBuilt: number;
  estimatedValue: number;
  estimatedRent: number;
  features: string[];
  saleHistory: { date: string; price: number }[];
  comparableSales: { address: string; price: number; date: string; beds: number }[];
}

interface SuburbData {
  name: string;
  state: string;
  postcode: string;
  lga: string;
  medianPrice: number;
  medianRent: number;
  vacancyRate: number;
  population: number;
  populationGrowth: number;
  medianAge: number;
  medianIncome: number;
  ownerOccupied: number;
  renters: number;
  unemploymentRate: number;
  priceHistory: { year: number; price: number; growth: number }[];
  industries: { name: string; percentage: number }[];
  infrastructure: { name: string; type: string; status: string; value: string }[];
  privateProjects: { name: string; type: string; status: string; value: string }[];
  supplyDemand: { listings: number; demand: string; daysOnMarket: number };
}

interface InvestmentParameters {
  ownershipStructure: 'individual' | 'family_trust' | 'company' | 'smsf';
  lvr: number;
  interestRate: number;
  repaymentMethod: 'interest_only' | 'principal_interest';
  expectedCapitalGrowth: number;
  projectionYears: number;
  rentalGrowth: number;
  expenseInflation: number;
  marginalTaxRate: number;
}

// =====================================================
// CALCULATION UTILITIES
// =====================================================

// Stamp Duty Calculator by State
const calculateStampDuty = (propertyValue: number, state: string, isInvestment: boolean, structure: string): number => {
  // NSW Stamp Duty (Investment Property)
  if (state === 'NSW') {
    if (propertyValue <= 16000) return propertyValue * 0.0125;
    if (propertyValue <= 35000) return 200 + (propertyValue - 16000) * 0.015;
    if (propertyValue <= 93000) return 485 + (propertyValue - 35000) * 0.0175;
    if (propertyValue <= 351000) return 1500 + (propertyValue - 93000) * 0.035;
    if (propertyValue <= 1168000) return 10530 + (propertyValue - 351000) * 0.045;
    return 47310 + (propertyValue - 1168000) * 0.055;
  }

  // VIC Stamp Duty (Investment Property)
  if (state === 'VIC') {
    if (propertyValue <= 25000) return propertyValue * 0.014;
    if (propertyValue <= 130000) return 350 + (propertyValue - 25000) * 0.024;
    if (propertyValue <= 960000) return 2870 + (propertyValue - 130000) * 0.06;
    if (propertyValue <= 2000000) return 52670 + (propertyValue - 960000) * 0.055;
    return 110000 + (propertyValue - 2000000) * 0.065;
  }

  // QLD Stamp Duty
  if (state === 'QLD') {
    if (propertyValue <= 5000) return 0;
    if (propertyValue <= 75000) return (propertyValue - 5000) * 0.015;
    if (propertyValue <= 540000) return 1050 + (propertyValue - 75000) * 0.035;
    if (propertyValue <= 1000000) return 17325 + (propertyValue - 540000) * 0.045;
    return 38025 + (propertyValue - 1000000) * 0.0575;
  }

  // SA Stamp Duty
  if (state === 'SA') {
    if (propertyValue <= 12000) return propertyValue * 0.01;
    if (propertyValue <= 30000) return 120 + (propertyValue - 12000) * 0.02;
    if (propertyValue <= 50000) return 480 + (propertyValue - 30000) * 0.03;
    if (propertyValue <= 100000) return 1080 + (propertyValue - 50000) * 0.035;
    if (propertyValue <= 200000) return 2830 + (propertyValue - 100000) * 0.04;
    if (propertyValue <= 250000) return 6830 + (propertyValue - 200000) * 0.045;
    if (propertyValue <= 300000) return 9080 + (propertyValue - 250000) * 0.05;
    if (propertyValue <= 500000) return 11580 + (propertyValue - 300000) * 0.055;
    return 22580 + (propertyValue - 500000) * 0.055;
  }

  // WA Stamp Duty
  if (state === 'WA') {
    if (propertyValue <= 120000) return propertyValue * 0.019;
    if (propertyValue <= 150000) return 2280 + (propertyValue - 120000) * 0.0285;
    if (propertyValue <= 360000) return 3135 + (propertyValue - 150000) * 0.038;
    if (propertyValue <= 725000) return 11115 + (propertyValue - 360000) * 0.0475;
    return 28453 + (propertyValue - 725000) * 0.0515;
  }

  // Default calculation
  return propertyValue * 0.055;
};

// Land Tax Calculator by State
const calculateLandTax = (landValue: number, state: string, structure: string): number => {
  const threshold = state === 'VIC' ? 300000 : state === 'NSW' ? 969000 : state === 'QLD' ? 600000 : 500000;
  const rate = state === 'VIC' ? 0.006 : state === 'NSW' ? 0.016 : 0.01;

  if (landValue <= threshold) return 0;

  // Trust surcharge
  const trustSurcharge = structure === 'family_trust' ? 0.008 : 0;

  return (landValue - threshold) * (rate + trustSurcharge);
};

// P&I Repayment Calculator
const calculatePIRepayment = (principal: number, annualRate: number, years: number): number => {
  const monthlyRate = annualRate / 12 / 100;
  const payments = years * 12;
  const monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, payments)) / (Math.pow(1 + monthlyRate, payments) - 1);
  return monthlyPayment * 12;
};

// =====================================================
// MOCK DATA GENERATORS
// =====================================================
const generateMockPropertyData = (address: string): PropertyDetails => {
  const types = ['House', 'Townhouse', 'Unit', 'Apartment', 'Villa'];
  const basePrice = Math.floor(Math.random() * 800000) + 500000;

  return {
    address: address || "45 Example Street, Melbourne VIC 3000",
    type: types[Math.floor(Math.random() * types.length)],
    bedrooms: Math.floor(Math.random() * 3) + 2,
    bathrooms: Math.floor(Math.random() * 2) + 1,
    carSpaces: Math.floor(Math.random() * 2) + 1,
    landSize: Math.floor(Math.random() * 400) + 200,
    buildingSize: Math.floor(Math.random() * 150) + 100,
    yearBuilt: Math.floor(Math.random() * 30) + 1990,
    estimatedValue: basePrice,
    estimatedRent: Math.floor(basePrice * 0.00085),
    features: ["Air Conditioning", "Built-in Wardrobes", "Dishwasher", "Secure Parking", "Study Nook"],
    saleHistory: [
      { date: "Mar 2020", price: Math.floor(basePrice * 0.75) },
      { date: "Jun 2017", price: Math.floor(basePrice * 0.62) },
      { date: "Nov 2013", price: Math.floor(basePrice * 0.48) }
    ],
    comparableSales: [
      { address: "42 Example Street", price: Math.floor(basePrice * 0.98), date: "Dec 2024", beds: 3 },
      { address: "67 Example Street", price: Math.floor(basePrice * 1.05), date: "Nov 2024", beds: 4 },
      { address: "23 Nearby Road", price: Math.floor(basePrice * 0.92), date: "Oct 2024", beds: 3 }
    ]
  };
};

const generateMockSuburbData = (suburb: string): SuburbData => {
  const basePrice = Math.floor(Math.random() * 600000) + 600000;

  // Generate 10-year price history
  const priceHistory = [];
  let price = basePrice * 0.55;
  for (let year = 2015; year <= 2025; year++) {
    const growth = (Math.random() * 8) + 2;
    price = price * (1 + growth / 100);
    priceHistory.push({ year, price: Math.floor(price), growth: parseFloat(growth.toFixed(1)) });
  }

  return {
    name: suburb || "Melbourne",
    state: "VIC",
    postcode: "3000",
    lga: "City of Melbourne",
    medianPrice: basePrice,
    medianRent: Math.floor(basePrice * 0.00085),
    vacancyRate: parseFloat((Math.random() * 2 + 1).toFixed(1)),
    population: Math.floor(Math.random() * 30000) + 15000,
    populationGrowth: parseFloat((Math.random() * 3 + 1).toFixed(1)),
    medianAge: Math.floor(Math.random() * 10) + 32,
    medianIncome: Math.floor(Math.random() * 40000) + 65000,
    ownerOccupied: Math.floor(Math.random() * 20) + 45,
    renters: Math.floor(Math.random() * 15) + 35,
    unemploymentRate: parseFloat((Math.random() * 3 + 3).toFixed(1)),
    priceHistory,
    industries: [
      { name: "Professional Services", percentage: 28 },
      { name: "Healthcare & Social", percentage: 18 },
      { name: "Education & Training", percentage: 14 },
      { name: "Retail Trade", percentage: 12 },
      { name: "Construction", percentage: 10 },
      { name: "Finance & Insurance", percentage: 9 },
      { name: "Other", percentage: 9 }
    ],
    infrastructure: [
      { name: "Metro Rail Extension", type: "Transport", status: "Under Construction", value: "$12B" },
      { name: "New Public Hospital Wing", type: "Healthcare", status: "Approved", value: "$850M" },
      { name: "Road Upgrade Project", type: "Roads", status: "Planning", value: "$220M" },
      { name: "New Primary School", type: "Education", status: "Under Construction", value: "$45M" }
    ],
    privateProjects: [
      { name: "Westfield Expansion", type: "Retail", status: "Approved", value: "$180M" },
      { name: "Business Park Development", type: "Commercial", status: "Under Construction", value: "$350M" },
      { name: "Residential Tower Complex", type: "Residential", status: "Planning", value: "$420M" }
    ],
    supplyDemand: {
      listings: Math.floor(Math.random() * 80) + 40,
      demand: "High",
      daysOnMarket: Math.floor(Math.random() * 20) + 25
    }
  };
};

// =====================================================
// MAIN COMPONENT
// =====================================================
const PropertyInvestmentAnalyzer: React.FC = () => {
  // Form State
  const [address, setAddress] = useState('');
  const [params, setParams] = useState<InvestmentParameters>({
    ownershipStructure: 'individual',
    lvr: 80,
    interestRate: 6.5,
    repaymentMethod: 'interest_only',
    expectedCapitalGrowth: 6,
    projectionYears: 10,
    rentalGrowth: 3.5,
    expenseInflation: 3.5,
    marginalTaxRate: 37
  });

  // Data State
  const [propertyData, setPropertyData] = useState<PropertyDetails | null>(null);
  const [suburbData, setSuburbData] = useState<SuburbData | null>(null);
  const [loading, setLoading] = useState(false);
  const [showReport, setShowReport] = useState(false);

  // Handle Search
  const handleSearch = async () => {
    if (!address.trim()) return;

    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    const suburb = address.split(',')[1]?.trim().split(' ')[0] || 'Melbourne';
    setPropertyData(generateMockPropertyData(address));
    setSuburbData(generateMockSuburbData(suburb));
    setLoading(false);
    setShowReport(true);
  };

  // Calculate all financial projections
  const calculations = useMemo(() => {
    if (!propertyData || !suburbData) return null;

    const purchasePrice = propertyData.estimatedValue;
    const weeklyRent = propertyData.estimatedRent;
    const annualRent = weeklyRent * 52;
    const loanAmount = purchasePrice * (params.lvr / 100);
    const deposit = purchasePrice - loanAmount;
    const landValue = purchasePrice * 0.5; // 50% of market value as specified

    // Transaction Costs
    const stampDuty = calculateStampDuty(purchasePrice, suburbData.state, true, params.ownershipStructure);
    const legalFees = 2500;
    const loanFees = loanAmount * 0.005;
    const buildingInspection = 600;
    const pestInspection = 350;
    const totalTransactionCosts = stampDuty + legalFees + loanFees + buildingInspection + pestInspection;

    // Year 1 Holding Costs
    const year1LandTax = calculateLandTax(landValue, suburbData.state, params.ownershipStructure);
    const year1Insurance = Math.max(1500, purchasePrice * 0.002);
    const year1PropertyMgmt = annualRent * 0.08;
    const year1Maintenance = annualRent * 0.01;
    const year1CouncilRates = 2200;
    const year1WaterRates = 1200;
    const year1TotalHolding = year1LandTax + year1Insurance + year1PropertyMgmt + year1Maintenance + year1CouncilRates + year1WaterRates;

    // Finance Costs Year 1
    const year1InterestCost = loanAmount * (params.interestRate / 100);
    const year1PrincipalRepayment = params.repaymentMethod === 'principal_interest'
      ? calculatePIRepayment(loanAmount, params.interestRate, 30) - year1InterestCost
      : 0;
    const year1TotalFinance = year1InterestCost + year1PrincipalRepayment;

    // Generate yearly projections
    const projections = [];
    let cumulativeCashFlow = 0;
    let remainingLoan = loanAmount;
    let currentPropertyValue = purchasePrice;

    for (let year = 1; year <= params.projectionYears; year++) {
      // Property Value Growth
      currentPropertyValue = purchasePrice * Math.pow(1 + params.expectedCapitalGrowth / 100, year);
      const capitalGain = currentPropertyValue - purchasePrice;

      // Rental Income (with growth)
      const currentRent = annualRent * Math.pow(1 + params.rentalGrowth / 100, year - 1);

      // Expenses (with inflation)
      const inflationMultiplier = Math.pow(1 + params.expenseInflation / 100, year - 1);
      const currentLandTax = calculateLandTax(landValue * Math.pow(1.05, year), suburbData.state, params.ownershipStructure);
      const currentInsurance = year1Insurance * inflationMultiplier;
      const currentPropertyMgmt = currentRent * 0.08;
      const currentMaintenance = currentRent * 0.01;
      const currentCouncilRates = year1CouncilRates * inflationMultiplier;
      const currentWaterRates = year1WaterRates * inflationMultiplier;

      const totalHoldingCosts = currentLandTax + currentInsurance + currentPropertyMgmt +
        currentMaintenance + currentCouncilRates + currentWaterRates;

      // Finance
      const interestCost = remainingLoan * (params.interestRate / 100);
      let principalRepayment = 0;
      if (params.repaymentMethod === 'principal_interest') {
        const annualPIPayment = calculatePIRepayment(loanAmount, params.interestRate, 30);
        principalRepayment = annualPIPayment - interestCost;
        remainingLoan = Math.max(0, remainingLoan - principalRepayment);
      }

      const totalFinanceCost = interestCost + principalRepayment;
      const totalExpenses = totalHoldingCosts + totalFinanceCost;

      // Cash Flow
      const grossCashFlow = currentRent - totalExpenses;

      // Tax Benefits (Negative Gearing)
      const deductibleExpenses = totalHoldingCosts + interestCost;
      const taxableIncome = currentRent - deductibleExpenses;
      const taxBenefit = taxableIncome < 0 ? Math.abs(taxableIncome) * (params.marginalTaxRate / 100) : 0;
      const taxPayable = taxableIncome > 0 ? taxableIncome * (params.marginalTaxRate / 100) : 0;

      const netCashFlow = grossCashFlow + taxBenefit - taxPayable;
      cumulativeCashFlow += netCashFlow;

      // Equity & ROI
      const equity = currentPropertyValue - remainingLoan;
      const totalInvested = deposit + totalTransactionCosts;
      const roi = ((equity - totalInvested + cumulativeCashFlow) / totalInvested) * 100;

      projections.push({
        year,
        propertyValue: Math.round(currentPropertyValue),
        capitalGain: Math.round(capitalGain),
        rentalIncome: Math.round(currentRent),
        weeklyRent: Math.round(currentRent / 52),
        holdingCosts: Math.round(totalHoldingCosts),
        financeCosts: Math.round(totalFinanceCost),
        totalExpenses: Math.round(totalExpenses),
        grossCashFlow: Math.round(grossCashFlow),
        taxBenefit: Math.round(taxBenefit),
        netCashFlow: Math.round(netCashFlow),
        cumulativeCashFlow: Math.round(cumulativeCashFlow),
        loanBalance: Math.round(remainingLoan),
        equity: Math.round(equity),
        roi: parseFloat(roi.toFixed(1)),
        outOfPocket: Math.round(Math.abs(netCashFlow) / 52)
      });
    }

    // Calculate Investment Rating
    const avgAnnualCashFlow = cumulativeCashFlow / params.projectionYears;
    const finalEquity = projections[projections.length - 1]?.equity || 0;
    const finalROI = projections[projections.length - 1]?.roi || 0;

    let rating: 'High' | 'Medium' | 'Low' = 'Medium';
    let ratingScore = 0;

    // Scoring criteria
    if (avgAnnualCashFlow > -5000) ratingScore += 2;
    else if (avgAnnualCashFlow > -10000) ratingScore += 1;

    if (finalROI > 100) ratingScore += 3;
    else if (finalROI > 50) ratingScore += 2;
    else if (finalROI > 25) ratingScore += 1;

    if (suburbData.vacancyRate < 2) ratingScore += 2;
    else if (suburbData.vacancyRate < 3) ratingScore += 1;

    if (suburbData.populationGrowth > 2) ratingScore += 1;
    if (suburbData.infrastructure.length >= 3) ratingScore += 1;

    if (ratingScore >= 8) rating = 'High';
    else if (ratingScore >= 5) rating = 'Medium';
    else rating = 'Low';

    return {
      purchasePrice,
      loanAmount,
      deposit,
      annualRent,
      weeklyRent,
      transactionCosts: {
        stampDuty: Math.round(stampDuty),
        legalFees,
        loanFees: Math.round(loanFees),
        buildingInspection,
        pestInspection,
        total: Math.round(totalTransactionCosts)
      },
      holdingCostsYear1: {
        landTax: Math.round(year1LandTax),
        insurance: Math.round(year1Insurance),
        propertyManagement: Math.round(year1PropertyMgmt),
        maintenance: Math.round(year1Maintenance),
        councilRates: year1CouncilRates,
        waterRates: year1WaterRates,
        total: Math.round(year1TotalHolding)
      },
      financeCostsYear1: {
        interestCost: Math.round(year1InterestCost),
        principalRepayment: Math.round(year1PrincipalRepayment),
        total: Math.round(year1TotalFinance)
      },
      projections,
      rating,
      ratingScore,
      grossYield: ((annualRent / purchasePrice) * 100).toFixed(2),
      netYield: (((annualRent - year1TotalHolding) / purchasePrice) * 100).toFixed(2)
    };
  }, [propertyData, suburbData, params]);

  // Chart Colors
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <div className="max-w-7xl mx-auto p-6">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Building2 className="text-blue-400 w-12 h-12" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Australian Property Investment Analyzer
            </h1>
          </div>
          <p className="text-gray-400 text-lg">
            Professional Buyer's Agent Investment Analysis Tool
          </p>
        </div>

        {/* Input Form */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-8 mb-8">
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-400" />
            Investment Parameters
          </h2>

          {/* Property Address */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Property Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter full property address (e.g., 45 Smith Street, Richmond VIC 3121)"
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Parameter Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Ownership Structure
              </label>
              <select
                value={params.ownershipStructure}
                onChange={(e) => setParams({...params, ownershipStructure: e.target.value as any})}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="individual">Individual</option>
                <option value="family_trust">Family Trust</option>
                <option value="company">Company</option>
                <option value="smsf">SMSF</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                LVR (%)
              </label>
              <input
                type="number"
                value={params.lvr}
                onChange={(e) => setParams({...params, lvr: Number(e.target.value)})}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Interest Rate (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={params.interestRate}
                onChange={(e) => setParams({...params, interestRate: Number(e.target.value)})}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Repayment Method
              </label>
              <select
                value={params.repaymentMethod}
                onChange={(e) => setParams({...params, repaymentMethod: e.target.value as any})}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="interest_only">Interest Only</option>
                <option value="principal_interest">Principal & Interest</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Expected Capital Growth (% p.a.)
              </label>
              <input
                type="number"
                step="0.5"
                value={params.expectedCapitalGrowth}
                onChange={(e) => setParams({...params, expectedCapitalGrowth: Number(e.target.value)})}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Projection Timeframe (Years)
              </label>
              <select
                value={params.projectionYears}
                onChange={(e) => setParams({...params, projectionYears: Number(e.target.value)})}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
              >
                <option value={5}>5 Years</option>
                <option value={7}>7 Years</option>
                <option value={10}>10 Years</option>
                <option value={15}>15 Years</option>
                <option value={20}>20 Years</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Rental Growth (% p.a.)
              </label>
              <input
                type="number"
                step="0.5"
                value={params.rentalGrowth}
                onChange={(e) => setParams({...params, rentalGrowth: Number(e.target.value)})}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Marginal Tax Rate (%)
              </label>
              <select
                value={params.marginalTaxRate}
                onChange={(e) => setParams({...params, marginalTaxRate: Number(e.target.value)})}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
              >
                <option value={19}>19% ($18,201 - $45,000)</option>
                <option value={32.5}>32.5% ($45,001 - $120,000)</option>
                <option value={37}>37% ($120,001 - $180,000)</option>
                <option value={45}>45% ($180,001+)</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleSearch}
            disabled={loading || !address.trim()}
            className="w-full md:w-auto px-8 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Analyzing Property...
              </>
            ) : (
              <>
                <Calculator className="w-5 h-5" />
                Generate Investment Report
              </>
            )}
          </button>
        </div>

        {/* Report Sections */}
        {showReport && propertyData && suburbData && calculations && (
          <div className="space-y-8">

            {/* ============================================= */}
            {/* SECTION 1: PROPERTY & MARKET OVERVIEW */}
            {/* ============================================= */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-8">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <Home className="w-7 h-7 text-blue-400" />
                1. Property & Market Overview
              </h2>

              {/* Property Details */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <div className="bg-slate-700/50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Building className="w-5 h-5 text-cyan-400" />
                    Property Details
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Address:</span>
                      <span className="text-white font-medium">{propertyData.address}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Property Type:</span>
                      <span className="text-white">{propertyData.type}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Configuration:</span>
                      <span className="text-white">{propertyData.bedrooms} bed | {propertyData.bathrooms} bath | {propertyData.carSpaces} car</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Land Size:</span>
                      <span className="text-white">{propertyData.landSize}m²</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Building Size:</span>
                      <span className="text-white">{propertyData.buildingSize}m²</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Year Built:</span>
                      <span className="text-white">{propertyData.yearBuilt}</span>
                    </div>
                    <div className="flex justify-between text-sm border-t border-slate-600 pt-3 mt-3">
                      <span className="text-gray-400">Estimated Value:</span>
                      <span className="text-green-400 font-bold text-lg">${propertyData.estimatedValue.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Estimated Rent:</span>
                      <span className="text-cyan-400 font-semibold">${propertyData.estimatedRent}/week</span>
                    </div>
                  </div>
                </div>

                {/* Sales History & Comparables */}
                <div className="bg-slate-700/50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Sales History</h3>
                  <div className="space-y-2 mb-6">
                    {propertyData.saleHistory.map((sale, i) => (
                      <div key={i} className="flex justify-between text-sm bg-slate-600/50 p-2 rounded">
                        <span className="text-gray-300">{sale.date}</span>
                        <span className="text-white font-medium">${sale.price.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  <h3 className="text-lg font-semibold text-white mb-4">Comparable Sales</h3>
                  <div className="space-y-2">
                    {propertyData.comparableSales.map((comp, i) => (
                      <div key={i} className="flex justify-between text-sm bg-slate-600/50 p-2 rounded">
                        <span className="text-gray-300">{comp.address} ({comp.beds}br)</span>
                        <span className="text-white font-medium">${comp.price.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Suburb Demographics */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <div className="bg-slate-700/50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-purple-400" />
                    Demographics
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Population:</span>
                      <span className="text-white">{suburbData.population.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Population Growth:</span>
                      <span className="text-green-400">+{suburbData.populationGrowth}% p.a.</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Median Age:</span>
                      <span className="text-white">{suburbData.medianAge} years</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Median Income:</span>
                      <span className="text-white">${suburbData.medianIncome.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Owner Occupied:</span>
                      <span className="text-white">{suburbData.ownerOccupied}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Renters:</span>
                      <span className="text-white">{suburbData.renters}%</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-700/50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-orange-400" />
                    Employment Profile
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm mb-3">
                      <span className="text-gray-400">Unemployment Rate:</span>
                      <span className={suburbData.unemploymentRate < 5 ? "text-green-400" : "text-yellow-400"}>
                        {suburbData.unemploymentRate}%
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mb-2">Industry Diversity:</p>
                    {suburbData.industries.slice(0, 5).map((ind, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className="flex-1 bg-slate-600 rounded-full h-2">
                          <div
                            className="bg-blue-500 h-2 rounded-full"
                            style={{width: `${ind.percentage}%`}}
                          ></div>
                        </div>
                        <span className="text-xs text-gray-300 w-32">{ind.name}</span>
                        <span className="text-xs text-white w-8">{ind.percentage}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-700/50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-400" />
                    Market Indicators
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Median Price:</span>
                      <span className="text-white">${suburbData.medianPrice.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Median Rent:</span>
                      <span className="text-white">${suburbData.medianRent}/week</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Vacancy Rate:</span>
                      <span className={suburbData.vacancyRate < 2 ? "text-green-400" : "text-yellow-400"}>
                        {suburbData.vacancyRate}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Days on Market:</span>
                      <span className="text-white">{suburbData.supplyDemand.daysOnMarket} days</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Current Listings:</span>
                      <span className="text-white">{suburbData.supplyDemand.listings}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Demand:</span>
                      <span className="text-green-400 font-semibold">{suburbData.supplyDemand.demand}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Infrastructure & Private Projects */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-slate-700/50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Train className="w-5 h-5 text-yellow-400" />
                    Future Infrastructure Pipeline
                  </h3>
                  <div className="space-y-3">
                    {suburbData.infrastructure.map((proj, i) => (
                      <div key={i} className="bg-slate-600/50 p-3 rounded-lg">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-white font-medium">{proj.name}</p>
                            <p className="text-xs text-gray-400">{proj.type}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-cyan-400 font-semibold">{proj.value}</p>
                            <span className={`text-xs px-2 py-1 rounded ${
                              proj.status === 'Under Construction' ? 'bg-green-500/20 text-green-400' :
                              proj.status === 'Approved' ? 'bg-blue-500/20 text-blue-400' :
                              'bg-yellow-500/20 text-yellow-400'
                            }`}>
                              {proj.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-700/50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-pink-400" />
                    Private Sector Projects
                  </h3>
                  <div className="space-y-3">
                    {suburbData.privateProjects.map((proj, i) => (
                      <div key={i} className="bg-slate-600/50 p-3 rounded-lg">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-white font-medium">{proj.name}</p>
                            <p className="text-xs text-gray-400">{proj.type}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-cyan-400 font-semibold">{proj.value}</p>
                            <span className={`text-xs px-2 py-1 rounded ${
                              proj.status === 'Under Construction' ? 'bg-green-500/20 text-green-400' :
                              proj.status === 'Approved' ? 'bg-blue-500/20 text-blue-400' :
                              'bg-yellow-500/20 text-yellow-400'
                            }`}>
                              {proj.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 10-Year Price History Chart */}
              <div className="bg-slate-700/50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">10-Year Median Price History</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={suburbData.priceHistory}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="year" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" tickFormatter={(val) => `$${(val/1000).toFixed(0)}K`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                      formatter={(value: number) => [`$${value.toLocaleString()}`, 'Median Price']}
                    />
                    <Area type="monotone" dataKey="price" stroke="#3B82F6" fillOpacity={1} fill="url(#colorPrice)" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* ============================================= */}
            {/* SECTION 2: TRANSACTION COSTS */}
            {/* ============================================= */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-8">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <DollarSign className="w-7 h-7 text-green-400" />
                2. Transaction Costs (Purchase Costs)
              </h2>

              <div className="bg-slate-700/50 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Info className="w-4 h-4 text-blue-400" />
                  <span className="text-sm text-gray-400">
                    Calculated for: <span className="text-white font-medium">
                      {params.ownershipStructure === 'individual' ? 'Individual' :
                       params.ownershipStructure === 'family_trust' ? 'Family Trust' :
                       params.ownershipStructure === 'company' ? 'Company' : 'SMSF'}
                    </span> | State: <span className="text-white font-medium">{suburbData.state}</span>
                  </span>
                </div>

                <table className="w-full">
                  <tbody className="divide-y divide-slate-600">
                    <tr>
                      <td className="py-3 text-gray-400">Stamp Duty ({suburbData.state})</td>
                      <td className="py-3 text-right text-white font-medium">${calculations.transactionCosts.stampDuty.toLocaleString()}</td>
                    </tr>
                    <tr>
                      <td className="py-3 text-gray-400">Legal / Conveyancing Fees</td>
                      <td className="py-3 text-right text-white font-medium">${calculations.transactionCosts.legalFees.toLocaleString()}</td>
                    </tr>
                    <tr>
                      <td className="py-3 text-gray-400">Loan Establishment Fees (0.5% of loan)</td>
                      <td className="py-3 text-right text-white font-medium">${calculations.transactionCosts.loanFees.toLocaleString()}</td>
                    </tr>
                    <tr>
                      <td className="py-3 text-gray-400">Building & Pest Inspection</td>
                      <td className="py-3 text-right text-white font-medium">${(calculations.transactionCosts.buildingInspection + calculations.transactionCosts.pestInspection).toLocaleString()}</td>
                    </tr>
                    <tr className="bg-slate-600/30">
                      <td className="py-4 text-white font-bold text-lg">TOTAL TRANSACTION COSTS</td>
                      <td className="py-4 text-right text-green-400 font-bold text-xl">${calculations.transactionCosts.total.toLocaleString()}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* ============================================= */}
            {/* SECTION 3: HOLDING COSTS */}
            {/* ============================================= */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-8">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <Building className="w-7 h-7 text-orange-400" />
                3. Holding Costs (Annual - Year 1)
              </h2>

              <div className="bg-slate-700/50 rounded-xl p-6">
                <table className="w-full">
                  <tbody className="divide-y divide-slate-600">
                    <tr>
                      <td className="py-3 text-gray-400">
                        Land Tax (50% of market value = ${(calculations.purchasePrice * 0.5).toLocaleString()})
                      </td>
                      <td className="py-3 text-right text-white font-medium">${calculations.holdingCostsYear1.landTax.toLocaleString()}</td>
                    </tr>
                    <tr>
                      <td className="py-3 text-gray-400">Building & Landlord Insurance</td>
                      <td className="py-3 text-right text-white font-medium">${calculations.holdingCostsYear1.insurance.toLocaleString()}</td>
                    </tr>
                    <tr>
                      <td className="py-3 text-gray-400">Property Management (8% of gross rent)</td>
                      <td className="py-3 text-right text-white font-medium">${calculations.holdingCostsYear1.propertyManagement.toLocaleString()}</td>
                    </tr>
                    <tr>
                      <td className="py-3 text-gray-400">Maintenance & Repairs (1% of gross rent)</td>
                      <td className="py-3 text-right text-white font-medium">${calculations.holdingCostsYear1.maintenance.toLocaleString()}</td>
                    </tr>
                    <tr>
                      <td className="py-3 text-gray-400">Council Rates</td>
                      <td className="py-3 text-right text-white font-medium">${calculations.holdingCostsYear1.councilRates.toLocaleString()}</td>
                    </tr>
                    <tr>
                      <td className="py-3 text-gray-400">Water Rates</td>
                      <td className="py-3 text-right text-white font-medium">${calculations.holdingCostsYear1.waterRates.toLocaleString()}</td>
                    </tr>
                    <tr className="bg-slate-600/30">
                      <td className="py-4 text-white font-bold text-lg">TOTAL ANNUAL HOLDING COSTS</td>
                      <td className="py-4 text-right text-orange-400 font-bold text-xl">${calculations.holdingCostsYear1.total.toLocaleString()}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* ============================================= */}
            {/* SECTION 4: FINANCE COSTS */}
            {/* ============================================= */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-8">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <PiggyBank className="w-7 h-7 text-purple-400" />
                4. Finance Costs (Annual - Year 1)
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-700/50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Loan Structure</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Purchase Price:</span>
                      <span className="text-white">${calculations.purchasePrice.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">LVR:</span>
                      <span className="text-white">{params.lvr}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Loan Amount:</span>
                      <span className="text-cyan-400 font-semibold">${calculations.loanAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Deposit Required:</span>
                      <span className="text-white">${calculations.deposit.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Interest Rate:</span>
                      <span className="text-white">{params.interestRate}% p.a.</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Repayment Method:</span>
                      <span className="text-white">
                        {params.repaymentMethod === 'interest_only' ? 'Interest Only' : 'Principal & Interest'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-700/50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Annual Finance Costs</h3>
                  <table className="w-full">
                    <tbody className="divide-y divide-slate-600">
                      <tr>
                        <td className="py-3 text-gray-400">Annual Interest</td>
                        <td className="py-3 text-right text-white font-medium">${calculations.financeCostsYear1.interestCost.toLocaleString()}</td>
                      </tr>
                      {params.repaymentMethod === 'principal_interest' && (
                        <tr>
                          <td className="py-3 text-gray-400">Principal Repayment</td>
                          <td className="py-3 text-right text-white font-medium">${calculations.financeCostsYear1.principalRepayment.toLocaleString()}</td>
                        </tr>
                      )}
                      <tr className="bg-slate-600/30">
                        <td className="py-4 text-white font-bold">TOTAL ANNUAL FINANCE</td>
                        <td className="py-4 text-right text-purple-400 font-bold text-xl">${calculations.financeCostsYear1.total.toLocaleString()}</td>
                      </tr>
                    </tbody>
                  </table>
                  <p className="text-xs text-gray-400 mt-4">
                    Monthly: ${Math.round(calculations.financeCostsYear1.total / 12).toLocaleString()} |
                    Weekly: ${Math.round(calculations.financeCostsYear1.total / 52).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* ============================================= */}
            {/* SECTION 5: CASH FLOW PROJECTION */}
            {/* ============================================= */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-8">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <TrendingUp className="w-7 h-7 text-cyan-400" />
                5. Cash Flow Projection ({params.projectionYears} Years)
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                <div className="bg-slate-700/50 rounded-xl p-4 text-center">
                  <p className="text-gray-400 text-sm">Base Weekly Rent</p>
                  <p className="text-2xl font-bold text-white">${calculations.weeklyRent}</p>
                </div>
                <div className="bg-slate-700/50 rounded-xl p-4 text-center">
                  <p className="text-gray-400 text-sm">Annual Rental Growth</p>
                  <p className="text-2xl font-bold text-green-400">{params.rentalGrowth}%</p>
                </div>
                <div className="bg-slate-700/50 rounded-xl p-4 text-center">
                  <p className="text-gray-400 text-sm">Expense Inflation</p>
                  <p className="text-2xl font-bold text-orange-400">{params.expenseInflation}%</p>
                </div>
              </div>

              {/* Cash Flow Chart */}
              <div className="bg-slate-700/50 rounded-xl p-6 mb-6">
                <h3 className="text-lg font-semibold text-white mb-4">Annual & Cumulative Cash Flow</h3>
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={calculations.projections}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="year" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" tickFormatter={(val) => `$${(val/1000).toFixed(0)}K`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                      formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                    />
                    <Legend />
                    <Bar dataKey="netCashFlow" name="Net Cash Flow" fill="#06B6D4" />
                    <Bar dataKey="cumulativeCashFlow" name="Cumulative Cash Flow" fill="#8B5CF6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Cash Flow Table */}
              <div className="bg-slate-700/50 rounded-xl p-6 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-600">
                      <th className="py-3 px-2 text-left text-gray-400">Year</th>
                      <th className="py-3 px-2 text-right text-gray-400">Weekly Rent</th>
                      <th className="py-3 px-2 text-right text-gray-400">Annual Rent</th>
                      <th className="py-3 px-2 text-right text-gray-400">Holding Costs</th>
                      <th className="py-3 px-2 text-right text-gray-400">Finance Costs</th>
                      <th className="py-3 px-2 text-right text-gray-400">Gross Cash Flow</th>
                      <th className="py-3 px-2 text-right text-gray-400">Tax Benefit</th>
                      <th className="py-3 px-2 text-right text-gray-400">Net Cash Flow</th>
                      <th className="py-3 px-2 text-right text-gray-400">Cumulative</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-600/50">
                    {calculations.projections.map((row) => (
                      <tr key={row.year} className="hover:bg-slate-600/30">
                        <td className="py-3 px-2 text-white font-medium">{row.year}</td>
                        <td className="py-3 px-2 text-right text-white">${row.weeklyRent}</td>
                        <td className="py-3 px-2 text-right text-green-400">${row.rentalIncome.toLocaleString()}</td>
                        <td className="py-3 px-2 text-right text-red-400">-${row.holdingCosts.toLocaleString()}</td>
                        <td className="py-3 px-2 text-right text-red-400">-${row.financeCosts.toLocaleString()}</td>
                        <td className={`py-3 px-2 text-right ${row.grossCashFlow >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          ${row.grossCashFlow.toLocaleString()}
                        </td>
                        <td className="py-3 px-2 text-right text-cyan-400">+${row.taxBenefit.toLocaleString()}</td>
                        <td className={`py-3 px-2 text-right font-semibold ${row.netCashFlow >= 0 ? 'text-green-400' : 'text-orange-400'}`}>
                          ${row.netCashFlow.toLocaleString()}
                        </td>
                        <td className={`py-3 px-2 text-right ${row.cumulativeCashFlow >= 0 ? 'text-green-400' : 'text-purple-400'}`}>
                          ${row.cumulativeCashFlow.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ============================================= */}
            {/* SECTION 6: CAPITAL GROWTH PROJECTION */}
            {/* ============================================= */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-8">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <ArrowUpRight className="w-7 h-7 text-green-400" />
                6. Capital Growth Projection
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                <div className="bg-slate-700/50 rounded-xl p-4 text-center">
                  <p className="text-gray-400 text-sm">Starting Value</p>
                  <p className="text-2xl font-bold text-white">${calculations.purchasePrice.toLocaleString()}</p>
                </div>
                <div className="bg-slate-700/50 rounded-xl p-4 text-center">
                  <p className="text-gray-400 text-sm">Expected Growth Rate</p>
                  <p className="text-2xl font-bold text-green-400">{params.expectedCapitalGrowth}% p.a.</p>
                </div>
                <div className="bg-slate-700/50 rounded-xl p-4 text-center">
                  <p className="text-gray-400 text-sm">Projected Value (Year {params.projectionYears})</p>
                  <p className="text-2xl font-bold text-cyan-400">
                    ${calculations.projections[calculations.projections.length - 1]?.propertyValue.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Growth Chart */}
              <div className="bg-slate-700/50 rounded-xl p-6 mb-6">
                <h3 className="text-lg font-semibold text-white mb-4">Property Value, Equity & ROI</h3>
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={calculations.projections}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="year" stroke="#9CA3AF" />
                    <YAxis yAxisId="left" stroke="#9CA3AF" tickFormatter={(val) => `$${(val/1000).toFixed(0)}K`} />
                    <YAxis yAxisId="right" orientation="right" stroke="#9CA3AF" tickFormatter={(val) => `${val}%`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                      formatter={(value: number, name: string) => [
                        name === 'ROI' ? `${value}%` : `$${value.toLocaleString()}`,
                        name
                      ]}
                    />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="propertyValue" name="Property Value" stroke="#10B981" strokeWidth={3} />
                    <Line yAxisId="left" type="monotone" dataKey="equity" name="Equity" stroke="#06B6D4" strokeWidth={3} />
                    <Line yAxisId="left" type="monotone" dataKey="loanBalance" name="Loan Balance" stroke="#EF4444" strokeWidth={2} strokeDasharray="5 5" />
                    <Line yAxisId="right" type="monotone" dataKey="roi" name="ROI" stroke="#F59E0B" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Capital Growth Table */}
              <div className="bg-slate-700/50 rounded-xl p-6 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-600">
                      <th className="py-3 px-2 text-left text-gray-400">Year</th>
                      <th className="py-3 px-2 text-right text-gray-400">Property Value</th>
                      <th className="py-3 px-2 text-right text-gray-400">Capital Gain</th>
                      <th className="py-3 px-2 text-right text-gray-400">Loan Balance</th>
                      <th className="py-3 px-2 text-right text-gray-400">Equity</th>
                      <th className="py-3 px-2 text-right text-gray-400">Total ROI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-600/50">
                    {calculations.projections.map((row) => (
                      <tr key={row.year} className="hover:bg-slate-600/30">
                        <td className="py-3 px-2 text-white font-medium">{row.year}</td>
                        <td className="py-3 px-2 text-right text-green-400">${row.propertyValue.toLocaleString()}</td>
                        <td className="py-3 px-2 text-right text-cyan-400">+${row.capitalGain.toLocaleString()}</td>
                        <td className="py-3 px-2 text-right text-red-400">${row.loanBalance.toLocaleString()}</td>
                        <td className="py-3 px-2 text-right text-white font-semibold">${row.equity.toLocaleString()}</td>
                        <td className="py-3 px-2 text-right text-yellow-400 font-bold">{row.roi}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ============================================= */}
            {/* SECTION 7: FINAL INVESTMENT REPORT */}
            {/* ============================================= */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-8">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <FileText className="w-7 h-7 text-yellow-400" />
                7. Final Investment Report
              </h2>

              {/* Investment Rating */}
              <div className={`rounded-xl p-6 mb-8 text-center ${
                calculations.rating === 'High' ? 'bg-green-900/30 border border-green-500/50' :
                calculations.rating === 'Medium' ? 'bg-yellow-900/30 border border-yellow-500/50' :
                'bg-red-900/30 border border-red-500/50'
              }`}>
                <p className="text-gray-400 text-sm mb-2">Investment Suitability Rating</p>
                <div className="flex items-center justify-center gap-3">
                  {calculations.rating === 'High' ? (
                    <CheckCircle className="w-12 h-12 text-green-400" />
                  ) : calculations.rating === 'Medium' ? (
                    <Info className="w-12 h-12 text-yellow-400" />
                  ) : (
                    <AlertTriangle className="w-12 h-12 text-red-400" />
                  )}
                  <span className={`text-5xl font-bold ${
                    calculations.rating === 'High' ? 'text-green-400' :
                    calculations.rating === 'Medium' ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {calculations.rating}
                  </span>
                </div>
                <p className="text-gray-400 text-sm mt-2">Score: {calculations.ratingScore}/10</p>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-slate-700/50 rounded-xl p-4">
                  <p className="text-gray-400 text-sm">Total Investment Required</p>
                  <p className="text-2xl font-bold text-white">
                    ${(calculations.deposit + calculations.transactionCosts.total).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Deposit + Transaction Costs</p>
                </div>
                <div className="bg-slate-700/50 rounded-xl p-4">
                  <p className="text-gray-400 text-sm">Avg Weekly Out-of-Pocket</p>
                  <p className="text-2xl font-bold text-orange-400">
                    ${Math.round(Math.abs(calculations.projections.reduce((sum, p) => sum + p.netCashFlow, 0) / params.projectionYears / 52)).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">After tax benefits</p>
                </div>
                <div className="bg-slate-700/50 rounded-xl p-4">
                  <p className="text-gray-400 text-sm">Projected Equity (Year {params.projectionYears})</p>
                  <p className="text-2xl font-bold text-cyan-400">
                    ${calculations.projections[calculations.projections.length - 1]?.equity.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Property value minus loan</p>
                </div>
                <div className="bg-slate-700/50 rounded-xl p-4">
                  <p className="text-gray-400 text-sm">Total ROI (Year {params.projectionYears})</p>
                  <p className="text-2xl font-bold text-green-400">
                    {calculations.projections[calculations.projections.length - 1]?.roi}%
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Return on investment</p>
                </div>
              </div>

              {/* Yield Metrics */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-slate-700/50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Yield Analysis</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-400">Gross Yield</span>
                        <span className="text-white font-semibold">{calculations.grossYield}%</span>
                      </div>
                      <div className="bg-slate-600 rounded-full h-3">
                        <div
                          className="bg-green-500 h-3 rounded-full"
                          style={{width: `${Math.min(parseFloat(calculations.grossYield) * 10, 100)}%`}}
                        ></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-400">Net Yield</span>
                        <span className="text-white font-semibold">{calculations.netYield}%</span>
                      </div>
                      <div className="bg-slate-600 rounded-full h-3">
                        <div
                          className="bg-cyan-500 h-3 rounded-full"
                          style={{width: `${Math.min(parseFloat(calculations.netYield) * 15, 100)}%`}}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-700/50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Cost Breakdown (Year 1)</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Holding Costs', value: calculations.holdingCostsYear1.total },
                          { name: 'Finance Costs', value: calculations.financeCostsYear1.total }
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        <Cell fill="#F97316" />
                        <Cell fill="#8B5CF6" />
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                        formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Strengths & Risks */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-green-900/20 border border-green-500/30 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-green-400 mb-4 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Key Strengths
                  </h3>
                  <ul className="space-y-3">
                    {suburbData.populationGrowth > 1.5 && (
                      <li className="flex items-start gap-2 text-sm text-gray-300">
                        <ArrowUpRight className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        Strong population growth of {suburbData.populationGrowth}% supports future demand
                      </li>
                    )}
                    {suburbData.vacancyRate < 2.5 && (
                      <li className="flex items-start gap-2 text-sm text-gray-300">
                        <ArrowUpRight className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        Low vacancy rate of {suburbData.vacancyRate}% indicates strong rental demand
                      </li>
                    )}
                    {suburbData.infrastructure.length >= 2 && (
                      <li className="flex items-start gap-2 text-sm text-gray-300">
                        <ArrowUpRight className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        {suburbData.infrastructure.length} major infrastructure projects in pipeline worth billions
                      </li>
                    )}
                    {suburbData.industries.length >= 5 && (
                      <li className="flex items-start gap-2 text-sm text-gray-300">
                        <ArrowUpRight className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        Diversified employment base across {suburbData.industries.length} major industries
                      </li>
                    )}
                    {calculations.projections[calculations.projections.length - 1]?.roi > 50 && (
                      <li className="flex items-start gap-2 text-sm text-gray-300">
                        <ArrowUpRight className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        Projected {calculations.projections[calculations.projections.length - 1]?.roi}% ROI over {params.projectionYears} years
                      </li>
                    )}
                  </ul>
                </div>

                <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-red-400 mb-4 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    Key Risks
                  </h3>
                  <ul className="space-y-3">
                    {suburbData.vacancyRate > 2 && (
                      <li className="flex items-start gap-2 text-sm text-gray-300">
                        <ArrowDownRight className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                        Vacancy rate of {suburbData.vacancyRate}% may impact rental income stability
                      </li>
                    )}
                    {params.interestRate > 6 && (
                      <li className="flex items-start gap-2 text-sm text-gray-300">
                        <ArrowDownRight className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                        Interest rate of {params.interestRate}% increases holding costs significantly
                      </li>
                    )}
                    <li className="flex items-start gap-2 text-sm text-gray-300">
                      <ArrowDownRight className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                      Capital growth assumptions of {params.expectedCapitalGrowth}% may not be achieved in all market conditions
                    </li>
                    {calculations.projections[0]?.netCashFlow < -10000 && (
                      <li className="flex items-start gap-2 text-sm text-gray-300">
                        <ArrowDownRight className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                        Negative cash flow of ${Math.abs(calculations.projections[0]?.netCashFlow).toLocaleString()}/year in early years
                      </li>
                    )}
                    <li className="flex items-start gap-2 text-sm text-gray-300">
                      <ArrowDownRight className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                      Rising land tax assessments may increase holding costs over time
                    </li>
                  </ul>
                </div>
              </div>

              {/* Investment Goal Assessment */}
              <div className="bg-slate-700/50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Info className="w-5 h-5 text-blue-400" />
                  Goal Assessment: "Only a few thousand dollars out-of-pocket per year while benefiting from strong capital growth in 5-10 years"
                </h3>

                {(() => {
                  const avgAnnualOutOfPocket = Math.abs(
                    calculations.projections.reduce((sum, p) => sum + p.netCashFlow, 0) / params.projectionYears
                  );
                  const meetsGoal = avgAnnualOutOfPocket < 10000 &&
                    calculations.projections[calculations.projections.length - 1]?.roi > 40;

                  return (
                    <div className={`p-4 rounded-lg ${meetsGoal ? 'bg-green-900/30' : 'bg-yellow-900/30'}`}>
                      <div className="flex items-center gap-3 mb-3">
                        {meetsGoal ? (
                          <CheckCircle className="w-6 h-6 text-green-400" />
                        ) : (
                          <AlertTriangle className="w-6 h-6 text-yellow-400" />
                        )}
                        <span className={`font-semibold ${meetsGoal ? 'text-green-400' : 'text-yellow-400'}`}>
                          {meetsGoal ? 'This property MEETS the investment goal' : 'This property PARTIALLY meets the investment goal'}
                        </span>
                      </div>
                      <ul className="space-y-2 text-sm text-gray-300">
                        <li>
                          • Average annual out-of-pocket cost: <span className={avgAnnualOutOfPocket < 10000 ? 'text-green-400' : 'text-yellow-400'}>
                            ${Math.round(avgAnnualOutOfPocket).toLocaleString()}/year
                          </span> (${Math.round(avgAnnualOutOfPocket / 52).toLocaleString()}/week)
                        </li>
                        <li>
                          • Projected capital gain over {params.projectionYears} years: <span className="text-green-400">
                            ${calculations.projections[calculations.projections.length - 1]?.capitalGain.toLocaleString()}
                          </span>
                        </li>
                        <li>
                          • Total ROI: <span className="text-green-400">
                            {calculations.projections[calculations.projections.length - 1]?.roi}%
                          </span>
                        </li>
                        <li>
                          • Equity built: <span className="text-cyan-400">
                            ${calculations.projections[calculations.projections.length - 1]?.equity.toLocaleString()}
                          </span>
                        </li>
                      </ul>
                    </div>
                  );
                })()}
              </div>

              {/* Disclaimer */}
              <div className="mt-8 p-4 bg-slate-700/30 rounded-lg border border-slate-600">
                <p className="text-xs text-gray-400">
                  <strong>Disclaimer:</strong> This analysis is for informational purposes only and does not constitute financial, legal, or tax advice.
                  All projections are estimates based on the assumptions provided and may not reflect actual market conditions.
                  Property values, rental income, interest rates, and other factors can fluctuate.
                  We recommend consulting with qualified professionals including a licensed financial advisor, accountant, and solicitor before making any investment decisions.
                  Past performance is not indicative of future results.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyInvestmentAnalyzer;
