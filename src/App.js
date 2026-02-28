import { lazy, Suspense, useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Spinner from "./components/spinner/spinner.component";
import "./styles/index.scss";
import useAuth from "./hooks/useAuth";

/** LAYOUTS */
const UserLayout = lazy(() =>
  import("./components/layout/user-layout.component")
);

/** PAGES */
const Login = lazy(() => import("./pages/Login/Login"));

// Order Orion Pages

const Home = lazy(() => import("./pages/HomePage"));
const NotFound = lazy(() => import("./pages/NotFound/NotFound"));
const App = () => {
  const [{ data: auth }] = useAuth();

  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        {/* Login */}
        <Route path="/" element={<Login />} />

        {/* Layout */}
        <Route element={<UserLayout />}>
          
          {/* Hotel */}
          <Route path="hotel" element={<Home />}>
          </Route>

          {/* Global fallback */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
};


export default App;
