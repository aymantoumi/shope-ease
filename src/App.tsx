import { Component } from 'solid-js';
import { Router, Route } from '@solidjs/router';
import LoginForm from './components/login-form';
import SignUpForm from './components/signup-form';
import Dashboard from './components/dashboard';
import LandingPage from './components/home-page';
import ProductsPage from './components/products-page'; 
import OrdersPage from './components/orders-page'; 
import { AuthProvider } from './components/authContext';
import AdminProducts from './components/AdminProducts';
import AuthHandler from './components/AuthHandler';
import OAuthCallback from './components/OAuthCallback';


const App: Component = () => {
  return (
    <AuthProvider>
      <AuthHandler />
      <Router>
        <Route path="/" component={LandingPage} />
        <Route path="/login" component={LoginForm} />
        <Route path="/signup" component={SignUpForm} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/products" component={ProductsPage} />
        <Route path="/orders" component={OrdersPage} />
        <Route path="/admin/products" component={AdminProducts} />
        <Route path="/oauth-callback" component={OAuthCallback} />
      </Router>
    </AuthProvider>
  );
};

export default App;