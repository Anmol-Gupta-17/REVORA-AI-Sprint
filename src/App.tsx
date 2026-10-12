/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MarketplaceProvider } from './context/MarketplaceContext';
import { Navbar } from './components/common/Navbar';
import { HomePage } from './pages/HomePage';
import { ListingDetailPage } from './pages/ListingDetailPage';
import { SellerDashboard } from './pages/seller/SellerDashboard';
import { CreateListingPage } from './pages/seller/CreateListingPage';
import { EditListingPage } from './pages/seller/EditListingPage';
import { BuyerEnquiriesPage } from './pages/buyer/BuyerEnquiriesPage';
import { BuyerDashboardPage } from './pages/buyer/BuyerDashboardPage';
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';
import { StyleguidePage } from './pages/styleguide/StyleguidePage';
import { StickyBasketBar } from './components/common/StickyBasketBar';

export default function App() {
  return (
    <MarketplaceProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased selection:bg-purple-500 selection:text-white">
          <Navbar />
          <div className="flex-1">
            <Routes>
              {/* Public Marketplace */}
              <Route path="/" element={<HomePage />} />
              <Route path="/listings/:id" element={<ListingDetailPage />} />

              {/* Component Library Styleguide */}
              <Route path="/styleguide" element={<StyleguidePage />} />

              {/* Authentication */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />

              {/* Seller Workflows */}
              <Route path="/seller/dashboard" element={<SellerDashboard />} />
              <Route path="/seller/create" element={<CreateListingPage />} />
              <Route path="/seller/edit/:id" element={<EditListingPage />} />

              {/* Buyer Workflows */}
              <Route path="/buyer/dashboard" element={<BuyerDashboardPage />} />
              <Route path="/buyer/trends" element={<BuyerDashboardPage />} />
              <Route path="/buyer/enquiries" element={<BuyerDashboardPage />} />

              {/* Catch-all fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>

          {/* Sticky Quick-Commerce Basket Bar */}
          <StickyBasketBar />
        </div>
      </BrowserRouter>
    </MarketplaceProvider>
  );
}
