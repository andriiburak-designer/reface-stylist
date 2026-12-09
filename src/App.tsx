import { Navigate, Route, Routes } from 'react-router-dom';
import { PrototypeApp } from './prototype/PrototypeApp';
import { DesignSystemPage } from './design-system/DesignSystemPage';
import { screens } from './prototype/screens';
import { useTokenOverrides } from './design-system/tokenOverrides';

export default function App() {
  // Applies any token edits made in the Design System page (stored in localStorage)
  useTokenOverrides();
  return (
    <Routes>
      <Route path="/" element={<Navigate to={`/s/${screens[0].id}`} replace />} />
      <Route path="/s/:screenId" element={<PrototypeApp />} />
      <Route path="/design-system" element={<DesignSystemPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
