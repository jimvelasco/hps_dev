import './styles/global.css';
import React, { useEffect, useState } from "react";
import { useParams, Routes, Route, useNavigate, useLocation, Navigate } from "react-router-dom";
import axios from "./services/api";
import { HoaProvider, useHoa } from "./context/HoaContext";
import { ErrorProvider, useError } from "./context/ErrorContext";
import HoaSelector from "./pages/HoaSelector";
import LandingPage from "./pages/LandingPage";
import RentersLogin from "./pages/RentersLogin";
import RenterVehicles from "./pages/RenterVehicles";
import ErrorPage from "./pages/ErrorPage";
import OwnersDashboard from "./pages/OwnersDashboard";
import OnsiteVehicles from "./pages/OnsiteVehicles";
import Violations from "./pages/Violations";
import Users from "./pages/Users";
import UsersForUnit from "./pages/UsersForUnit";
import UserDetails from "./pages/UserDetails";
import UnitDetails from "./pages/UnitDetails";
import Notifications from "./pages/Notifications";
import OwnerVehicles from "./pages/OwnerVehicles";
import VehicleDetails from "./pages/VehicleDetails";
import OwnersLogin from "./pages/OwnersLogin";
import Administration from "./pages/administration/Administration";
import PaymentRanges from "./pages/administration/PaymentRanges";
import PaymentRefund from "./pages/administration/PaymentRefund";
import UpdateAllUsers from "./pages/administration/UpdateAllUsers";
import UpdateAllUnits from "./pages/administration/UpdateAllUnits";
import UpdatePincodesForUnits from "./pages/administration/UpdatePincodesForUnits";
import ContactInformation from "./pages/administration/ContactInformation";
import ParkingTypes from "./pages/administration/ParkingTypes";
import ConfigParams from "./pages/administration/ConfigParams";
import HoaSettings from "./pages/administration/HoaSettings";
import ImageUpload from "./pages/administration/ImageUpload";
import PDFUpload from "./pages/administration/PDFUpload";
import ImportCSV from "./pages/administration/ImportCSV";
import UserReports from "./pages/reports/UserReports";
import HPSRecordReport from "./pages/reports/HPSRecordReport";
import HPSUsageReport from "./pages/reports/HPSUsageReport";
import HPSViolationReport from "./pages/reports/HPSViolationReport";
import OwnerList from "./pages/reports/OwnerList";
import TestPage from "./pages/TestPage";
import UserProfile from "./pages/UserProfile";
import ParkingPayment from "./pages/ParkingPayment";
import TermsAndConditions from "./pages/TermsAndConditions";
import ResetPassword from "./pages/ResetPassword";
import EmailFromHoa from "./pages/EmailFromHoa";
import About from "./pages/About";
import ProtectedRoute from "./components/ProtectedRoute";
import { getAWSResource } from "./utils/awsHelper";
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);


function AppContent() {
  let { hoaId } = useParams();
  const navigate = useNavigate();
  const { hoa, loading, error, fetchHoaById } = useHoa();
  const { setAppError } = useError();
  const bimage = 'http://hoaparking.s3.amazonaws.com/steamboat-ski-resort.jpg';
  useEffect(() => {
    if (hoaId) {
      fetchHoaById(hoaId).catch((err) => {
        setAppError(err.message || "Failed to load HOA data");
        navigate(`/${hoaId}/error`);
      });
    }
  }, [hoaId, fetchHoaById, setAppError, navigate])

  if (loading) {
    return (
      <div style={{ marginTop: "0px", minHeight: "100vh", backgroundColor: "white", backgroundImage: `url('${bimage}')`, backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed" }}>
        <div className="hoa-loading-screen">
          <div className="standardtitlebar800" style={{ marginTop: "0px" }}>
            <h2>Loading HOA data...</h2>
          </div>
        </div>
      </div>)
  }


  // let backgroundImage = hoa && hoa.background_image_url ? 
  // `url('${hoa.background_image_url}')` :
  //  "http://hoaparking.s3.amazonaws.com/xyampa_103022.jpg";

  // src={`${getAWSResource(hoa, 'RTC')}`}

  let xbackgroundImage = hoa && hoa.background_image_url ?
    `url(${getAWSResource(hoa, 'BI')})` : "http://hoaparking.s3.amazonaws.com/xyampa_103022.jpg"

  let backgroundImage = '';
  //  hoa && hoa.background_image_url ? 
  // `url(${getAWSResource(hoa, 'BI')})` : "http://hoaparking.s3.amazonaws.com/xyampa_103022.jpg"

  if (hoa) {
    // console.log('background image is',hoa.background_image_url);
    backgroundImage = getAWSResource(hoa, 'BI');
    //  console.log('aws background image is',backgroundImage);
  }
  return <LandingPage backgroundImage={backgroundImage} hoaId={hoaId} hoaError={error} />;
}



// <Route path="/:hoaId/vehicledetails/:vehicleId" element={<VehicleDetails />} />

// the first part ensures that the hoaid passed in will always be upper case.

function App() {
  const location = useLocation();
  const hoaId = location.pathname.split("/")[1];
  const standalonePaths = ["about", "error", "email-from-hoa", "reset-password", "reset-password-error"];

  if (hoaId && !standalonePaths.includes(hoaId.toLowerCase()) && hoaId !== hoaId.toUpperCase()) {
    return <Navigate to={{
      pathname: location.pathname.replace(/^\/[^/]+/, `/${hoaId.toUpperCase()}`),
      search: location.search,
      hash: location.hash
    }} state={location.state} replace />;
  }

  return (
    <ErrorProvider>
      <HoaProvider>
        <Elements stripe={stripePromise}>
          <Routes>
            <Route path="/" element={<HoaSelector />} />
            <Route path="/about" element={<About />} />
            <Route path="/:hoaId/about" element={<About />} />
            <Route path="/:hoaId" element={<AppContent />} />

            <Route path="/:hoaId/ownerslogin" element={
              <OwnersLogin loginType="owner"/>
            } />
            <Route path="/:hoaId/tenantslogin" element={
              <OwnersLogin loginType="tenant"/>
            } />

            <Route path="/:hoaId/dashboard" element={
              <ProtectedRoute>
                <OwnersDashboard />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/profile" element={
              <ProtectedRoute>
                <UserProfile />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/onsite" element={
              <ProtectedRoute>
                <OnsiteVehicles />
              </ProtectedRoute>} />

            {/* <Route path="/:hoaId/renters" element={<Renters />} /> */}

            <Route path="/:hoaId/violations" element={
              <ProtectedRoute>
                <Violations />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/users" element={
              <ProtectedRoute>
                <Users />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/users-for-unit/:unitNumber" element={
              <ProtectedRoute>
                <UsersForUnit />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/user" element={
              <ProtectedRoute>
                < UserDetails />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/user/:userId" element={
              <ProtectedRoute>
                <UserDetails />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/unitdetailsnav" element={
              <ProtectedRoute>
                <UnitDetails />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/unitdetailsnav/:unitnumber" element={
              <ProtectedRoute>
                <UnitDetails />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/renterslogin" element={
              <RentersLogin />
            } />
            <Route path="/:hoaId/rentervehicles/:unitNumber" element={
              <RenterVehicles />
            } />
             <Route path="/:hoaId/allvehicles/:unitNumber" element={
              <RenterVehicles />
            } />
            <Route path="/:hoaId/notifications" element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            } />
            {/* <Route path="/:hoaId/vehicles" element={<OwnerVehicles />} /> */}
            <Route path="/:hoaId/ownervehicles" element={
              <ProtectedRoute>
                <OwnerVehicles />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/ownervehicles/:role" element={
              <ProtectedRoute>
                <OwnerVehicles />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/vehicledetails/:which/:vehicleId" element={
              <ProtectedRoute>
                <VehicleDetails />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/terms-and-conditions" element={
              <ProtectedRoute>
                <TermsAndConditions />
              </ProtectedRoute>
            } />

            <Route path="/:hoaId/admin" element={
              <Administration />
            } />
            <Route path="/:hoaId/image-upload" element={
              <ProtectedRoute>
                <ImageUpload />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/pdf-upload" element={
              <ProtectedRoute>
                <PDFUpload />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/import-csv" element={
              <ProtectedRoute>
                <ImportCSV />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/hoa-settings" element={
              <ProtectedRoute>
                <HoaSettings />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/payment-ranges" element={
              <ProtectedRoute>
                <PaymentRanges />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/payment-refund" element={
              <ProtectedRoute>
                <PaymentRefund />
              </ProtectedRoute>
            } />
            {/* <Route path="/:hoaId/update-all-users" element={
              <ProtectedRoute>
                <UpdateAllUsers />
              </ProtectedRoute>
            } /> */}

             <Route path="/:hoaId/update-all-units" element={
              <ProtectedRoute>
                <UpdateAllUnits />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/update-pincodes-for-units" element={
              <ProtectedRoute>
                <UpdatePincodesForUnits />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/reports" element={
              <ProtectedRoute>
                <UserReports />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/owner-list" element={
              <ProtectedRoute>
                <OwnerList />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/hps-record-report" element={
              <ProtectedRoute>
                <HPSRecordReport />
              </ProtectedRoute>
            } />
             <Route path="/:hoaId/hps-usage-report" element={
              <ProtectedRoute>
                <HPSUsageReport />
              </ProtectedRoute>
            } />
             <Route path="/:hoaId/hps-violation-report" element={
              <ProtectedRoute>
                <HPSViolationReport />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/parking-types" element={
              <ProtectedRoute>
                <ParkingTypes />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/config-params" element={
              <ProtectedRoute>
                <ConfigParams />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/contact-information" element={
              <ProtectedRoute>
                <ContactInformation />
              </ProtectedRoute>
            } />
            <Route path="/:hoaId/email-from-hoa" element={
              <EmailFromHoa />
            } />
            <Route path="/email-from-hoa" element={
              <EmailFromHoa />
            } />

            <Route path="/:hoaId/payment" element={
              <ParkingPayment />
            } />

            <Route path="/:hoaId/test" element={<TestPage />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/reset-password-error" element={<ErrorPage />} />
            <Route path="/:hoaId/error" element={

              <ErrorPage />
            } />
            <Route path="/error" element={<ErrorPage />} />


          </Routes>
        </Elements>
      </HoaProvider>
    </ErrorProvider>
  );
}

export default App;

/*
rsync -avr  .  /Users/jamesvelasco/Documents/react_apps_ai/archives/hps_dev_100826  --exclude node_modules --exclude client/node_modules --exclude .git
timberrun@retreatia.com
*/
