import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useStore } from './store/useStore';
import { authAPI } from './lib/api';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import FloorPlanEditor from './pages/FloorPlanEditor';
import BookingManagement from './pages/BookingManagement';
import Settings from './pages/Settings';
import MenuManagement from './pages/MenuManagement';
import OrderingInterface from './pages/OrderingInterface';
import KitchenDisplay from './pages/KitchenDisplay';
import BarDisplay from './pages/BarDisplay';
import DessertsDisplay from './pages/DessertsDisplay';
import OrdersOverview from './pages/OrdersOverview';
import Layout from './components/Layout';
// Standalone displays (no navigation)
import BarDisplayStandalone from './pages/BarDisplayStandalone';
import KitchenDisplayStandalone from './pages/KitchenDisplayStandalone';
import DessertsDisplayStandalone from './pages/DessertsDisplayStandalone';

function App() {
  const { token, setUser, initSocket, disconnectSocket } = useStore();

  useEffect(() => {
    if (token) {
      authAPI
        .getMe()
        .then((res) => {
          setUser(res.data);
          initSocket();
        })
        .catch(() => {
          useStore.getState().logout();
        });
    }

    return () => {
      disconnectSocket();
    };
  }, [token]);

  return (
    <>
      <Toaster position="top-right" />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              token ? (
                <Layout>
                  <Dashboard />
                </Layout>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/floor-plan"
            element={
              token ? (
                <Layout>
                  <FloorPlanEditor />
                </Layout>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/bookings"
            element={
              token ? (
                <Layout>
                  <BookingManagement />
                </Layout>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/settings"
            element={
              token ? (
                <Layout>
                  <Settings />
                </Layout>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/menu"
            element={
              token ? (
                <Layout>
                  <MenuManagement />
                </Layout>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/ordering"
            element={
              token ? (
                <OrderingInterface />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/kitchen"
            element={
              token ? (
                <Layout>
                  <KitchenDisplay />
                </Layout>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/bar"
            element={
              token ? (
                <Layout>
                  <BarDisplay />
                </Layout>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/desserts"
            element={
              token ? (
                <Layout>
                  <DessertsDisplay />
                </Layout>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/orders"
            element={
              token ? (
                <Layout>
                  <OrdersOverview />
                </Layout>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/bar"
            element={
              token ? (
                <Layout>
                  <BarDisplay />
                </Layout>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          
          {/* Standalone Display Routes (No Auth Required) */}
          <Route path="/display/bar" element={<BarDisplayStandalone />} />
          <Route path="/display/kitchen" element={<KitchenDisplayStandalone />} />
          <Route path="/display/desserts" element={<DessertsDisplayStandalone />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
