import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import Dashboard from './pages/Dashboard';
import Jamaats from './pages/Jamaats';
import Masjids from './pages/Masjids';
import Finances from './pages/Finances';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="jamaats" element={<Jamaats />} />
          <Route path="masjids" element={<Masjids />} />
          <Route path="finances" element={<Finances />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
