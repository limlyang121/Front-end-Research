import React from 'react';
import './App.css';
import Home from './Home';
import ErrorBoundary from './ErrorBoundary';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Login from './General/Login';
import LandingPage from './LandingPageComponent/LandingPage';
import ProfileUpdate from './General/ProfileUpdate';
import PageNotFound from './General/Component/PageNotFound/PageNotFound';
import AccessDenied from './General/Component/AccessDenied/AccessDenied';
import AdminRoute from './Route/AdminRoute';
import ReviewerRoute from './Route/ReviewerRoute';
import AuthorRoute from './Route/AuthorRoute';
import ConferenceRoute from './Route/ConferenceRoute';
import { AppLayout } from './components/AppLayout';

const App = () => (
  <ErrorBoundary>
    <Router>
      <Routes>
        {/* Public pages: no app shell */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />

        {/* Everything else renders inside the header + sidebar shell */}
        <Route element={<AppLayout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/profile" element={<ProfileUpdate />} />
          <Route path="/admin/*" element={<AdminRoute />} />
          <Route path="/author/*" element={<AuthorRoute />} />
          <Route path="/reviewer/*" element={<ReviewerRoute />} />
          <Route path="/conference/*" element={<ConferenceRoute />} />
          <Route path="/denied" element={<AccessDenied />} />
          <Route path="*" element={<PageNotFound />} />
        </Route>
      </Routes>
    </Router>
  </ErrorBoundary>
);

export default App;
