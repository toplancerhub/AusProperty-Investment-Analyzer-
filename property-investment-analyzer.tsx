import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Search, Home, DollarSign, Calculator, TrendingUp, Building, FileText } from 'lucide-react';

const PropertyInvestmentAnalyzer = () => {
  const [propertyData, setPropertyData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [ownershipStructure, setOwnershipStructure] = useState('individual');
  const [projectionYears, setProjectionYears] = useState(10);
  const [parameters, setParameters] = useState({
    inflationRate: 2.5,
    mortgageRate: 6.5,
    loanLVR: 80,
    capitalGrowthRate: 6,
    ownerIncome: 80000,
    negativeGearingTax: true
  });

  // Mock property search function (in real implementation, this would call property APIs)
  const searchProperty = async (address) => {
    setLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock property data based on common Australian property patterns
    const mockProperty = {
      address: address || "123 Smith Street, Melbourne VIC 3000",
      isListed: Math.random() > 0.3, // 70% chance property is listed
      bedrooms: Math.floor(Math.random() * 4) + 1,
      bathrooms: Math.floor(Math.random() * 3) + 1,
      carSpaces: Math.floor(Math.random() * 3),
      landSize: Math.floor(Math.random() * 800) + 200,
      askingPrice: Math.floor(Math.random() * 1000000) + 500000,
      estimatedValue: Math.floor(Math.random() * 1000000) + 480000,
      isTenanted: Math.random() > 0.5,
      features: ["Air conditioning", "Built-in wardrobes", "Dishwasher", "Garden", "Study"],
      image: "https://via.placeholder.com/400x300/4a90e2/ffffff?text=Property+Image",
      suburb: address ? address.split(',')[1]?.trim() || "Melbourne VIC" : "Melbourne VIC",
      postcode: "3000"
    };

    setPropertyData(mockProperty);
    setLoading(false);
  };

  // Calculate stamp duty based on state and property value
  const calculateStampDuty = (propertyValue, state = 'VIC') => {
    // Victoria stamp duty calculation (simplified)
    if (propertyValue <= 25000) return propertyValue * 0.014;
    if (propertyValue <= 130000) return 350 + (propertyValue - 25000) * 0.024;
    if (propertyValue <= 960000) return 2870 + (propertyValue - 130000) * 0.06;
    return 52670 + (propertyValue - 960000) * 0.065;
  };

  // Calculate land tax
  const calculateLandTax = (landValue, state = 'VIC') => {
    // Victoria land tax calculation (simplified)
    const threshold = 300000;
    if (landValue <= threshold) return 0;
    return (landValue - threshold) * 0.01; // 1% above threshold
  };

  // Generate cash flow projections
  const generateProjections = () => {
    if (!propertyData) return [];
    
    const projections = [];
    const purchasePrice = propertyData.estimatedValue;
    const loanAmount = purchasePrice * (parameters.loanLVR / 100);
    const weeklyRent = Math.floor((purchasePrice * 0.04) / 52); // 4% gross yield estimate
    const annualRent = weeklyRent * 52;
    
    let propertyValue = purchasePrice;
    let landValue = propertyData.landSize * 1000; // $1000 per sqm estimate
    let remainingLoan = loanAmount;
    
    for (let year = 1; year <= projectionYears; year++) {
      // Property value growth
      propertyValue *= (1 + parameters.capitalGrowthRate / 100);
      
      // Land value growth
      landValue *= 1.1; // 10% annual increase as specified
      
      // Rental income (with inflation)
      const currentRent = annualRent * Math.pow(1 + parameters.inflationRate / 100, year);
      
      // Mortgage payments
      const annualMortgagePayment = (loanAmount * parameters.mortgageRate / 100) * 1.1; // Simplified calculation
      
      // Operating expenses
      const propertyManagement = currentRent * 0.08; // 8% of rent
      const buildingInsurance = purchasePrice * 0.002 * Math.pow(1 + parameters.inflationRate / 100, year); // 0.2% of property value
      const landTax = calculateLandTax(landValue);
      const repairs = purchasePrice * 0.01 * Math.pow(1 + parameters.inflationRate / 100, year); // 1% of property value
      
      const totalExpenses = propertyManagement + buildingInsurance + landTax + repairs + annualMortgagePayment;
      const netCashFlow = currentRent - totalExpenses;
      
      // Tax benefits (simplified negative gearing)
      const taxBenefit = parameters.negativeGearingTax && netCashFlow < 0 ? 
        Math.abs(netCashFlow) * 0.32 : 0; // 32% tax rate
      
      const cashFlowAfterTax = netCashFlow + taxBenefit;
      
      // Loan balance reduction (simplified)
      remainingLoan *= 0.95;
      
      const equity = propertyValue - remainingLoan;
      const totalReturn = cashFlowAfterTax + (propertyValue - purchasePrice);
      
      projections.push({
        year,
        propertyValue: Math.round(propertyValue),
        cashFlow: Math.round(netCashFlow),
        cashFlowAfterTax: Math.round(cashFlowAfterTax),
        equity: Math.round(equity),
        totalReturn: Math.round(totalReturn),
        weeklyRent: Math.round(currentRent / 52),
        expenses: Math.round(totalExpenses)
      });
    }
    
    return projections;
  };

  const projections = generateProjections();

  const transactionCosts = propertyData ? {
    stampDuty: Math.round(calculateStampDuty(propertyData.estimatedValue)),
    incidentalCosts: 2000,
    total: Math.round(calculateStampDuty(propertyData.estimatedValue) + 2000)
  } : null;

  const weeklyRent = propertyData ? Math.floor((propertyData.estimatedValue * 0.04) / 52) : 0;
  const annualRent = weeklyRent * 52;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Australian Property Investment Analyzer
          </h1>
          <p className="text-gray-600">Comprehensive cash flow analysis for residential property investments</p>
        </div>

        {/* Search Section */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Property Address
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Enter property address (e.g., 123 Smith St, Melbourne VIC 3000)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="md:w-48">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ownership Structure
              </label>
              <select
                value={ownershipStructure}
                onChange={(e) => setOwnershipStructure(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="individual">Individual</option>
                <option value="family-trust">Family Trust</option>
                <option value="smsf">SMSF</option>
                <option value="company">Company</option>
              </select>
            </div>
          </div>
          <button
            onClick={() => searchProperty(searchTerm)}
            disabled={loading}
            className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Searching...
              </>
            ) : (
              <>
                <Search size={16} />
                Search Property
              </>
            )}
          </button>
        </div>

        {propertyData && (
          <>
            {/* Property Details */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Home size={24} />
                Property Information
              </h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <img
                    src={propertyData.image}
                    alt="Property"
                    className="w-full h-64 object-cover rounded-lg mb-4"
                  />
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-800">{propertyData.address}</h3>
                    <div className="flex items-center gap-4 text-gray-600 mt-2">
                      <span>{propertyData.bedrooms} bed</span>
                      <span>{propertyData.bathrooms} bath</span>
                      <span>{propertyData.carSpaces} car</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Land Size:</span>
                      <span className="ml-2 font-medium">{propertyData.landSize}m²</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Asking Price:</span>
                      <span className="ml-2 font-medium">${propertyData.askingPrice.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Estimated Value:</span>
                      <span className="ml-2 font-medium">${propertyData.estimatedValue.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Status:</span>
                      <span className="ml-2 font-medium">
                        {propertyData.isListed ? 'Listed for Sale' : 'Not Listed'}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Tenanted:</span>
                      <span className="ml-2 font-medium">
                        {propertyData.isTenanted ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>
                  
                  <div>
                    <span className="text-gray-600 text-sm">Key Features:</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {propertyData.features.map((feature, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Financial Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center gap-3 mb-3">
                  <DollarSign className="text-green-600" size={24} />
                  <h3 className="font-semibold text-gray-800">Transaction Costs</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Stamp Duty:</span>
                    <span>${transactionCosts?.stampDuty.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Incidental Costs:</span>
                    <span>${transactionCosts?.incidentalCosts.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-semibold border-t pt-2">
                    <span>Total:</span>
                    <span>${transactionCosts?.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center gap-3 mb-3">
                  <Home className="text-blue-600" size={24} />
                  <h3 className="font-semibold text-gray-800">Land Value</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Current:</span>
                    <span>${(propertyData.landSize * 1000).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Year 1 (+10%):</span>
                    <span>${(propertyData.landSize * 1100).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Land Tax:</span>
                    <span>${Math.round(calculateLandTax(propertyData.landSize * 1100)).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center gap-3 mb-3">
                  <Building className="text-orange-600" size={24} />
                  <h3 className="font-semibold text-gray-800">Insurance</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Building Insurance:</span>
                    <span>${Math.round(propertyData.estimatedValue * 0.002).toLocaleString()}/year</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Property Management:</span>
                    <span>${Math.round(annualRent * 0.08).toLocaleString()}/year</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center gap-3 mb-3">
                  <TrendingUp className="text-purple-600" size={24} />
                  <h3 className="font-semibold text-gray-800">Rental Income</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Weekly:</span>
                    <span>${weeklyRent}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Annual:</span>
                    <span>${annualRent.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Gross Yield:</span>
                    <span>{((annualRent / propertyData.estimatedValue) * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Parameters Control */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Calculator size={24} />
                Projection Parameters
              </h2>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Timeline (years)
                  </label>
                  <select
                    value={projectionYears}
                    onChange={(e) => setProjectionYears(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={5}>5 Years</option>
                    <option value={10}>10 Years</option>
                    <option value={15}>15 Years</option>
                    <option value={20}>20 Years</option>
                  </select>
                </div>
                
                {Object.entries({
                  inflationRate: 'Inflation Rate (%)',
                  mortgageRate: 'Mortgage Rate (%)',
                  loanLVR: 'Loan LVR (%)',
                  capitalGrowthRate: 'Capital Growth (%)',
                  ownerIncome: 'Owner Income ($)'
                }).map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {label}
                    </label>
                    <input
                      type="number"
                      step={key === 'ownerIncome' ? '1000' : '0.1'}
                      value={parameters[key]}
                      onChange={(e) => setParameters(prev => ({
                        ...prev,
                        [key]: Number(e.target.value)
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                ))}
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="negativeGearing"
                    checked={parameters.negativeGearingTax}
                    onChange={(e) => setParameters(prev => ({
                      ...prev,
                      negativeGearingTax: e.target.checked
                    }))}
                    className="mr-2"
                  />
                  <label htmlFor="negativeGearing" className="text-sm font-medium text-gray-700">
                    Negative Gearing
                  </label>
                </div>
              </div>
            </div>

            {/* Charts */}
            {projections.length > 0 && (
              <div className="space-y-8">
                {/* Property Value and Cash Flow Chart */}
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">
                    Property Value & Cash Flow Projection
                  </h2>
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={projections}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="year" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, '']} />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="propertyValue"
                        stroke="#8884d8"
                        strokeWidth={3}
                        name="Property Value"
                      />
                      <Line
                        type="monotone"
                        dataKey="cashFlowAfterTax"
                        stroke="#82ca9d"
                        strokeWidth={2}
                        name="Cash Flow (After Tax)"
                      />
                      <Line
                        type="monotone"
                        dataKey="equity"
                        stroke="#ff7300"
                        strokeWidth={2}
                        name="Equity"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Annual Cash Flow Bar Chart */}
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">
                    Annual Cash Flow Analysis
                  </h2>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={projections}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="year" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, '']} />
                      <Legend />
                      <Bar dataKey="cashFlow" fill="#ff6b6b" name="Cash Flow (Before Tax)" />
                      <Bar dataKey="cashFlowAfterTax" fill="#4ecdc4" name="Cash Flow (After Tax)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Projection Table */}
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <FileText size={24} />
                    Detailed Projections
                  </h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="px-4 py-2 text-left">Year</th>
                          <th className="px-4 py-2 text-right">Property Value</th>
                          <th className="px-4 py-2 text-right">Weekly Rent</th>
                          <th className="px-4 py-2 text-right">Cash Flow</th>
                          <th className="px-4 py-2 text-right">After Tax</th>
                          <th className="px-4 py-2 text-right">Equity</th>
                          <th className="px-4 py-2 text-right">Total Return</th>
                        </tr>
                      </thead>
                      <tbody>
                        {projections.map((proj, index) => (
                          <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                            <td className="px-4 py-2">{proj.year}</td>
                            <td className="px-4 py-2 text-right">${proj.propertyValue.toLocaleString()}</td>
                            <td className="px-4 py-2 text-right">${proj.weeklyRent}</td>
                            <td className="px-4 py-2 text-right text-red-600">
                              ${Math.abs(proj.cashFlow).toLocaleString()}
                              {proj.cashFlow < 0 ? ' loss' : ' profit'}
                            </td>
                            <td className="px-4 py-2 text-right">
                              <span className={proj.cashFlowAfterTax >= 0 ? 'text-green-600' : 'text-red-600'}>
                                ${Math.abs(proj.cashFlowAfterTax).toLocaleString()}
                                {proj.cashFlowAfterTax < 0 ? ' loss' : ' profit'}
                              </span>
                            </td>
                            <td className="px-4 py-2 text-right text-blue-600">
                              ${proj.equity.toLocaleString()}
                            </td>
                            <td className="px-4 py-2 text-right text-green-600">
                              ${proj.totalReturn.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PropertyInvestmentAnalyzer;